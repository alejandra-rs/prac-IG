import * as THREE from "three";
import { cycle } from "../../engine/tweens.js";
import { addBody, stepPhysics, moveKinematicBody, createKinematicBody, createBoxWalls } from "../../engine/physics.js";
import { chymeMesh, fillChyme, shapeChyme, surgeChyme } from "./chyme.js";
import { pourFood, stirFood, splashFood } from "./digestingFood.js";
import { stomachCloseup } from "../../data/closeups.js";

const { basin, rocking, contractionPeriod, physicsStep, sac: { radii: sacRadii, rugae, ripple } } = stomachCloseup;

const sacGeometry = new THREE.SphereGeometry(1, 96, 64);
const restShape = sacGeometry.attributes.position.clone();
const folds = Array.from({ length: restShape.count }, (_, i) => foldAt(restShape.getX(i), restShape.getY(i), restShape.getZ(i)));
const group = new THREE.Group();
const pivot = new THREE.Object3D();
const contraction = { phase: 1, side: 1 };
const rock = { phase: 0 };
const origin = new THREE.Vector3();
let basinBody, churning = [], previousTilt = new THREE.Quaternion();

export function buildStomach(scene) {
  group.visible = false;
  pivot.add(createSac());
  group.add(pivot, chymeMesh);
  basinBody = createKinematicBody(createBoxWalls(basinWalls()));
  addBody(basinBody);
  fillChyme(basin);
  scene.add(group);
  return group;
}

export function startChurning() {
  pourFood(group);
  contraction.phase = 0;
  churning = [cycle(rock, { phase: 1 }, rocking.ms), cycle(contraction, { phase: 1 }, contractionPeriod).onRepeat(contract)];
}

export function stopChurning() {
  churning.forEach(motion => motion.stop());
}

export function updateStomach(dt, time) {
  if (!group.visible) return;
  morphSac(time, Math.exp(-6 * contraction.phase));
  rockPivot();
  flowLiquid(dt);
  splashFood();
  shapeChyme();
}

function contract() {
  contraction.side = -contraction.side;
  surgeChyme(contraction.side);
  stirFood(contraction.side);
}

function rockPivot() {
  const angle = 2 * Math.PI * rock.phase;
  pivot.rotation.set(rocking.sway * Math.sin(angle + 1), 0, rocking.tilt * Math.sin(angle));
}

function flowLiquid(dt) {
  const tilt = pivot.quaternion.clone();
  const steps = Math.max(1, Math.ceil(dt / physicsStep));
  for (let i = 1; i <= steps; i++) stepBasin(previousTilt.clone().slerp(tilt, i / steps), dt / steps);
  previousTilt = tilt;
}

function stepBasin(tilt, dt) {
  moveKinematicBody(basinBody, origin, tilt);
  stepPhysics(dt);
}

function basinWalls() {
  const { radiusX, radiusY, centerY, back, front, wall, segments } = basin;
  const ring = Array.from({ length: segments }, (_, i) => ringSlab((2 * Math.PI * i) / segments, (back + front) / 2, (front - back) / 2 + wall));
  return [...ring, [0, centerY, back - wall, radiusX + wall, radiusY + wall, wall], [0, centerY, front + wall, radiusX + wall, radiusY + wall, wall]];
}

function ringSlab(angle, z, halfDepth) {
  const { radiusX, radiusY, centerY, wall, segments } = basin;
  const normal = new THREE.Vector2(radiusY * Math.cos(angle), radiusX * Math.sin(angle)).normalize();
  const center = new THREE.Vector2(radiusX * Math.cos(angle), centerY + radiusY * Math.sin(angle)).addScaledVector(normal, wall);
  return [center.x, center.y, z, (1.2 * Math.PI * radiusX) / segments, wall, halfDepth, Math.atan2(normal.y, normal.x) - Math.PI / 2];
}

function createSac() {
  const sac = new THREE.Mesh(sacGeometry, new THREE.MeshStandardMaterial({ color: 0xd0606e, roughness: 0.6, side: THREE.BackSide }));
  sac.scale.set(...sacRadii);
  return sac;
}

function morphSac(time, squeeze) {
  for (let i = 0; i < restShape.count; i++) swell(i, time, squeeze);
  sacGeometry.attributes.position.needsUpdate = true;
  sacGeometry.computeVertexNormals();
}

function swell(index, time, squeeze) {
  const x = restShape.getX(index), y = restShape.getY(index), z = restShape.getZ(index);
  const wave = ripple.wobble * Math.sin(x * ripple.frequency - time * ripple.speed) * Math.cos(y * ripple.frequency * 0.8 + time * ripple.speed * 0.6);
  const scale = folds[index] * (1 + wave - ripple.squeeze * squeeze * (1 - Math.abs(y)));
  sacGeometry.attributes.position.setXYZ(index, x * scale, y * scale, z * scale);
}

function foldAt(x, y, z) {
  return 1 - rugae.depth * (0.5 + 0.5 * Math.sin(rugae.count * Math.atan2(z, y) + rugae.wobble * Math.sin(x * 3))) ** 2;
}
