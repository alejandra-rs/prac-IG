import * as THREE from "three";
import { sleep } from "../../engine/tweens.js";
import { addMouthModel, closeJaw, openJaw, jawClosure, animateMouthModel } from "./mouthModel.js";
import { createBread, crumble, restBread } from "./bread.js";
import { salivaMesh, updateSaliva } from "./saliva.js";
import { chewing } from "../../data/scene.js";
import { mouthCloseup } from "../../data/closeups.js";

const { eye } = mouthCloseup;
const openEye = new THREE.Vector3(...eye.open);
const closedEye = new THREE.Vector3(...eye.closed);

const group = new THREE.Group();

export function buildMouth(scene) {
  group.visible = false;
  addMouthModel(group);
  group.add(createBread(), salivaMesh, createInnerLight());
  scene.add(group);
  return group;
}

export const mouthView = { fov: eye.fov, follow: () => ({ position: eyePosition().toArray(), target: eye.target }) };

export async function chewCloseup(times) {
  for (let i = 0; i < times; i++) await chomp();
}

export function updateMouth(dt, time) {
  if (!group.visible) return;
  animateMouthModel(dt);
  restBread();
  updateSaliva(time);
}

async function chomp() {
  await closeJaw(chewing.close);
  crumble();
  await openJaw(chewing.open);
  await sleep(chewing.rest);
}

const eyePosition = () => new THREE.Vector3().lerpVectors(openEye, closedEye, jawClosure());

function createInnerLight() {
  const light = new THREE.PointLight(0xfff0e8, 0.7, 0, 0);
  light.position.set(0, 0.48, -0.3);
  return light;
}
