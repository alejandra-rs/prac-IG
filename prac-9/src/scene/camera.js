import * as THREE from "three";
import { camera } from "../engine/stage.js";
import { bitePosition } from "./bite.js";
import { organPoint } from "./body.js";
import { tween, xyz, Easing } from "../engine/tweens.js";
import { frame } from "../data/film.js";
import { shots } from "../data/scene.js";

export const lookTarget = new THREE.Vector3();
const chasePoint = new THREE.Vector3();
const view = { shift: 0 };
let followOffset = null;

export const getShot = name => (name === "wide" ? toVectors(shots.wide) : zoomedOn(organPoint(name)));

export function moveCamera(shot, ms, easing = Easing.Cubic.InOut) {
  followOffset = null;
  return Promise.all([tween(camera.position, xyz(shot.position), ms, easing), tween(lookTarget, xyz(shot.target), ms, easing)]);
}

export function placeCamera(shot) {
  camera.position.copy(shot.position);
  lookTarget.copy(shot.target);
}

export function followBite(offset) {
  followOffset = offset;
}

export function updateCamera(dt) {
  if (followOffset) chaseBite(dt);
  camera.lookAt(lookTarget);
}

export const shiftView = (pixels, ms) => tween(view, { shift: pixels }, ms, Easing.Cubic.InOut, applyShift);

function applyShift() {
  camera.setViewOffset(frame.width, frame.height, view.shift, 0, frame.width, frame.height);
}

function chaseBite(dt) {
  camera.position.lerp(chasePoint.copy(bitePosition()).add(followOffset), 1 - Math.exp(-dt * 2.5));
  lookTarget.lerp(bitePosition(), 1 - Math.exp(-dt * 6));
}

const toVectors = shot => ({ position: new THREE.Vector3(...shot.position), target: new THREE.Vector3(...shot.target) });

const zoomedOn = target => ({ position: target.clone().add(new THREE.Vector3(...shots.zoomOffset)), target });
