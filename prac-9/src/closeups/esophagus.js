import * as THREE from "three";
import { cycle } from "../engine/tweens.js";
import { liquidMaterial, createMetaballs, shapeMetaballs } from "./liquid.js";
import { esophagusCloseup } from "../data/closeups.js";

const { tube, wave, skin, ringCount, bolus: { region, finish, blob } } = esophagusCloseup;
const muscle = new THREE.MeshStandardMaterial(esophagusCloseup.muscle);
const spread = new THREE.Vector3(...blob.spread);

const tubeGeometry = new THREE.CylinderGeometry(tube.radius, tube.radius, tube.top - tube.bottom, 64, 90, true);
const rest = tubeGeometry.attributes.position.clone();
const group = new THREE.Group();
const rings = Array.from({ length: ringCount }, (_, i) => createRing(THREE.MathUtils.lerp(tube.top - 0.2, tube.bottom + 0.2, i / (ringCount - 1))));
const bolus = createMetaballs(region, finish);
const blobs = Array.from({ length: blob.count }, createBlob);
const swallow = { progress: 0 };

export function buildEsophagus(scene) {
  group.visible = false;
  group.rotation.z = 0.12;
  group.add(bolus, ...rings, new THREE.Mesh(tubeGeometry, liquidMaterial({ ...skin, side: THREE.DoubleSide })));
  cycle(swallow, { progress: 1 }, 2600);
  scene.add(group);
  return group;
}

export function updateEsophagus(dt, time) {
  if (!group.visible) return;
  bolus.position.y = THREE.MathUtils.lerp(tube.top + 0.4, tube.bottom - 0.4, swallow.progress);
  shapeMetaballs(bolus, blobs.map(drop => wobbling(drop, time)));
  shapeTube();
  rings.forEach(ring => ring.scale.set(...ringScale(widthAt(ring.position.y))));
}

function shapeTube() {
  for (let i = 0; i < rest.count; i++) shapeVertex(i);
  tubeGeometry.attributes.position.needsUpdate = true;
  tubeGeometry.computeVertexNormals();
}

function shapeVertex(index) {
  const x = rest.getX(index), y = rest.getY(index), z = rest.getZ(index);
  const fold = 1 - tube.foldDepth * Math.max(0, Math.sin(tube.folds * Math.atan2(z, x)));
  const width = widthAt(y) * fold;
  tubeGeometry.attributes.position.setXYZ(index, x * width, y, z * width);
}

function widthAt(y) {
  const height = y - bolus.position.y;
  return 1 + wave.bulge * bump(height, wave.bulgeWidth) - wave.squeeze * bump(height - wave.squeezeOffset, wave.squeezeWidth);
}

const ringScale = width => [width, width, 1 + 2 * (1 - Math.min(width, 1))];

const bump = (distance, width) => Math.exp(-(distance * distance) / width);

function createRing(y) {
  const ring = new THREE.Mesh(new THREE.TorusGeometry(tube.radius * 1.02, 0.035, 10, 48), muscle);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = y;
  return ring;
}

function createBlob(_, index) {
  return { offset: new THREE.Vector3().randomDirection().multiply(spread), phase: index * 1.7 };
}

function wobbling({ offset, phase }, time) {
  const position = bolus.position.clone().add(offset);
  position.y += blob.wobble * Math.sin(time * blob.speed + phase);
  return { position, radius: blob.radius };
}
