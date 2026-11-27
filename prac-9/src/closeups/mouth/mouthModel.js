import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import mouthUrl from "../../models/mouth.glb";
import { tween, Easing } from "../../engine/tweens.js";
import { mouthCloseup } from "../../data/closeups.js";

const { placement, visibleParts, clips, jawBoneName, upperJawBoneName, biteClosure, grindAngle, tongueReach, palate } = mouthCloseup;
const { archHalf, ridges } = palate;
const gumLine = { gaps: 2 * archHalf.length - 1, dip: palate.gumDip };
const palateApex = new THREE.Vector3(...palate.apex);

const jaw = { closure: 0, side: 1 };
const arch = new THREE.CatmullRomCurve3([...archHalf.slice().reverse().map(([x, z]) => new THREE.Vector3(-x, 0, z)), ...archHalf.map(([x, z]) => new THREE.Vector3(x, 0, z))]);
let mouth, mixer, jawAction, jawBone, grindAxis, tongueMesh, tongueSurface = [];

export function addMouthModel(parent) {
  new GLTFLoader().loadAsync(mouthUrl).then(gltf => parent.add(placeMouth(gltf.scene, gltf.animations)));
}

export function closeJaw(ms) {
  jaw.side = -jaw.side;
  return moveJaw(biteClosure, ms, Easing.Quadratic.In);
}

export const openJaw = ms => moveJaw(0, ms, Easing.Quadratic.Out);

export const jawClosure = () => jaw.closure / biteClosure;

export function animateMouthModel(dt) {
  if (!mixer) return;
  mixer.update(dt);
  jawBone.rotateOnAxis(grindAxis, jaw.side * grindAngle * Math.sin(Math.PI * jawClosure()));
  mouth.updateMatrixWorld(true);
  sampleTongue();
}

const moveJaw = (closure, ms, easing) => tween(jaw, { closure }, ms, easing, poseJaw);

function poseJaw() {
  if (jawAction) jawAction.time = jaw.closure * jawAction.getClip().duration;
}

function placeMouth(model, animations) {
  model.scale.setScalar(placement.scale);
  model.position.set(...placement.position);
  model.traverse(part => part.isMesh && showFrontOnly(part));
  jawBone = model.getObjectByName(jawBoneName);
  grindAxis = upInside(jawBone, model);
  startClips(model, animations);
  hangPalate(model);
  mouth = model;
  return model;
}

function showFrontOnly(part) {
  part.visible = visibleParts.includes(part.material.name);
  part.material.side = THREE.FrontSide;
  if (part.visible && part.material.name === "Tongue") trackTongue(part);
}

function hangPalate(model) {
  poseClip(model, jawAction.getClip().duration);
  model.getObjectByName(upperJawBoneName).attach(createPalate());
  poseClip(model, 0);
}

function poseClip(model, time) {
  jawAction.time = time;
  mixer.update(0);
  model.updateMatrixWorld(true);
}

function upInside(bone, model) {
  model.updateMatrixWorld(true);
  return new THREE.Vector3(0, 1, 0).applyQuaternion(bone.getWorldQuaternion(new THREE.Quaternion()).invert());
}

function startClips(model, animations) {
  mixer = new THREE.AnimationMixer(model);
  jawAction = playClip(animations, clips.jaw);
  jawAction.paused = true;
  playClip(animations, clips.tongue);
}

const playClip = (animations, name) => mixer.clipAction(THREE.AnimationClip.findByName(animations, name)).play();

function trackTongue(tongue) {
  tongueMesh = tongue;
  tongueSurface = Array.from({ length: tongue.geometry.attributes.position.count }, () => new THREE.Vector3());
}

function sampleTongue() {
  tongueSurface.forEach((point, i) => tongueMesh.getVertexPosition(i, point).applyMatrix4(tongueMesh.matrixWorld));
}

export function tongueHeight(x, z) {
  const near = tongueSurface.filter(point => Math.hypot(point.x - x, point.z - z) < tongueReach);
  if (near.length) return Math.max(...near.map(point => point.y));
  return tongueSurface.length ? closestTo(x, z).y : 0;
}

function closestTo(x, z) {
  const gap = point => Math.hypot(point.x - x, point.z - z);
  return tongueSurface.reduce((best, point) => (gap(point) < gap(best) ? point : best));
}

function createPalate() {
  const geometry = new THREE.PlaneGeometry(1, 1, palate.resolution.along, palate.resolution.up);
  const uv = geometry.attributes.uv;
  for (let i = 0; i < uv.count; i++) geometry.attributes.position.setXYZ(i, ...palatePoint(uv.getX(i), uv.getY(i)).toArray());
  geometry.computeVertexNormals();
  return new THREE.Mesh(geometry, new THREE.MeshStandardMaterial({ color: 0xe0788a, roughness: 0.4, side: THREE.DoubleSide }));
}

function palatePoint(u, v) {
  const point = arch.getPoint(u).lerp(palateApex, v);
  point.y = THREE.MathUtils.lerp(palate.height.rim, palate.height.apex, v ** palate.height.curve) + ridge(u, v) - papilla(u, v);
  return point;
}

const papilla = (u, v) => gumLine.dip * Math.sin(Math.PI * gumLine.gaps * u) ** 4 * (1 - v) ** 6;

const ridge = (u, v) => ridges.depth * Math.sin(Math.PI * v) * Math.sin(ridges.count * Math.PI * 2 * v + 3 * Math.abs(u - 0.5));
