import * as THREE from "three";
import { tween, Easing } from "../../engine/tweens.js";
import { createTunnel, slideTunnel } from "./colonTunnel.js";
import { contentMesh, shapeContent } from "./colonContent.js";
import { createWater, updateWater } from "./waterDrops.js";
import { colonCloseup } from "../../data/closeups.js";

const { dryingTime, crawl } = colonCloseup;

const group = new THREE.Group();
const journey = { dryness: 0, travel: 0 };

export function buildColon(scene) {
  group.visible = false;
  group.add(createTunnel(), contentMesh, createWater(), createInnerLight());
  scene.add(group);
  return group;
}

export function startDrying() {
  journey.dryness = 0;
  return tween(journey, { dryness: 1 }, dryingTime, Easing.Sinusoidal.InOut);
}

export function updateColon(dt, time) {
  if (!group.visible) return;
  const speed = THREE.MathUtils.lerp(crawl.wet, crawl.dry, journey.dryness);
  journey.travel += speed * dt;
  slideTunnel(journey.travel);
  shapeContent(time, journey.dryness);
  updateWater(dt, speed, journey);
}

function createInnerLight() {
  const light = new THREE.PointLight(0xfff0e8, 0.5, 6);
  light.position.set(0, 0.5, 0.6);
  return light;
}
