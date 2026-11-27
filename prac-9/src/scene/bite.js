import * as THREE from "three";
import { modelPoint } from "./body.js";
import { haloTexture } from "../engine/stage.js";
import { tween, scaleTo, sleep, Easing } from "../engine/tweens.js";
import { playSound } from "../engine/audio.js";
import { bitePath } from "../data/organs.js";
import { chewing } from "../data/scene.js";

const pathSamples = 400;
const organProgress = {};
const journey = { progress: 0 };
const bite = createBite();
let curve;

export function addBite(scene) {
  curve = new THREE.CatmullRomCurve3(bitePath.map(step => modelPoint(step.point)));
  bitePath.filter(step => step.organ).forEach(step => (organProgress[step.organ] = closestProgress(modelPoint(step.point))));
  scene.add(bite);
}

export async function showBiteIn(organ) {
  journey.progress = organProgress[organ];
  placeBite();
  bite.visible = true;
  await scaleTo(bite, 1, 400, Easing.Back.Out);
}

export const moveBiteTo = (organ, ms, easing = Easing.Cubic.InOut) => tween(journey, { progress: organProgress[organ] }, ms, easing, placeBite);

export const hideBite = () => scaleTo(bite, 0.001, 600, Easing.Back.In);

export const bitePosition = () => bite.position;

export async function chew(times) {
  for (let i = 0; i < times; i++) await crunch();
}

async function crunch() {
  const stopCrunch = playSound("crunch");
  await sleep(chewing.close + chewing.open + chewing.rest);
  stopCrunch();
}

function placeBite() {
  bite.position.copy(curve.getPointAt(Math.min(journey.progress, 1)));
}

function closestProgress(point) {
  const progresses = Array.from({ length: pathSamples + 1 }, (_, i) => i / pathSamples);
  return progresses.reduce((best, progress) => (distanceAt(progress, point) < distanceAt(best, point) ? progress : best), 0);
}

const distanceAt = (progress, point) => curve.getPointAt(progress).distanceTo(point);

function createBite() {
  const bite = new THREE.Mesh(new THREE.SphereGeometry(0.1, 24, 16), new THREE.MeshBasicMaterial({ color: 0xffe0a0, depthTest: false, transparent: true, toneMapped: false }));
  Object.assign(bite, { renderOrder: 6, visible: false });
  bite.scale.setScalar(0.001);
  bite.add(createHalo());
  return bite;
}

function createHalo() {
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({ map: haloTexture(), color: 0xffa040, blending: THREE.AdditiveBlending, depthTest: false, transparent: true, toneMapped: false }));
  halo.scale.setScalar(0.75);
  halo.renderOrder = 5;
  return halo;
}
