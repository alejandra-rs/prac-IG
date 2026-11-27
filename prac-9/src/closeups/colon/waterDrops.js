import * as THREE from "three";
import { liquidMaterial } from "../liquid.js";
import { wallPoint } from "./colonTunnel.js";
import { colonCloseup } from "../../data/closeups.js";

const { drops: water, angles } = colonCloseup.water;

const dropGeometry = new THREE.SphereGeometry(water.size, 16, 12);
const rippleGeometry = new THREE.RingGeometry(0.06, 0.09, 24);
const drops = [];

export function createWater() {
  const group = new THREE.Group();
  drops.push(...Array.from({ length: water.count }, createDrop));
  drops.forEach(drop => group.add(drop.mesh, drop.ripple));
  return group;
}

export function updateWater(dt, speed, { dryness, travel }) {
  drops.forEach((drop, i) => {
    advance(drop, dt, speed);
    if (drop.progress >= 1) respawn(drop, i < water.count * (1 - dryness));
    showDrop(drop, travel);
  });
}

function advance(drop, dt, speed) {
  drop.progress += dt / drop.duration;
  drop.z += speed * dt;
}

function showDrop(drop, travel) {
  const landing = wallPoint(drop.angle, drop.z, travel).multiply(new THREE.Vector3(water.inward, water.inward, 1));
  moveDrop(drop, landing);
  spreadRipple(drop, landing);
}

function moveDrop({ mesh, from, progress, active }, landing) {
  const flight = THREE.MathUtils.smoothstep(progress, 0, water.landing);
  mesh.visible = active;
  mesh.position.lerpVectors(from, landing, flight).y += water.arc * Math.sin(Math.PI * flight);
  mesh.scale.setScalar(1 - THREE.MathUtils.smoothstep(progress, water.landing, 1));
}

function spreadRipple({ ripple, progress, active, z }, landing) {
  const spread = THREE.MathUtils.clamp((progress - water.landing) / (1 - water.landing), 0, 1);
  ripple.visible = active && spread > 0;
  ripple.position.copy(landing);
  ripple.lookAt(0, 0, z);
  ripple.scale.setScalar(1 + 2.5 * spread);
  ripple.material.opacity = 0.9 * (1 - spread);
}

function createDrop() {
  const mesh = new THREE.Mesh(dropGeometry, liquidMaterial({ color: 0x1e8fff, emissive: 0x0a4fb0, roughness: 0.15, clearcoat: 0.4, envMapIntensity: 0.25, transparent: true, opacity: 0.9 }));
  const ripple = new THREE.Mesh(rippleGeometry, new THREE.MeshBasicMaterial({ color: 0x6ec4ff, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
  mesh.renderOrder = 2;
  const drop = { mesh, ripple, from: new THREE.Vector3() };
  respawn(drop, true);
  return Object.assign(drop, { progress: Math.random() });
}

function respawn(drop, active) {
  drop.from.set(THREE.MathUtils.randFloatSpread(0.8), -0.75, THREE.MathUtils.randFloat(-2.2, 0.4));
  Object.assign(drop, { active, progress: 0, z: drop.from.z, angle: THREE.MathUtils.randFloat(...angles), duration: THREE.MathUtils.randFloat(...water.duration) });
}
