import * as THREE from "three";
import { scaleTo, Easing } from "../engine/tweens.js";
import { shiftView } from "../scene/camera.js";
import { buildMouth, updateMouth, mouthView } from "./mouth/mouth.js";
import { buildEsophagus, updateEsophagus } from "./esophagus.js";
import { buildStomach, updateStomach } from "./stomach/stomach.js";
import { buildVilli, updateVilli } from "./villi.js";
import { buildColon, updateColon } from "./colon/colon.js";
import { frame } from "../data/film.js";
import { circle, bodyShift, fixedViews } from "../data/closeups.js";

const cameraViews = { ...fixedViews, mouth: mouthView };
const closedScale = 0.001;
const titleY = frame.margin + circle.titleHeight;
const discPosition = { x: circle.x, y: frame.height / 2 - titleY - circle.titleGap - circle.radius };
const renderTarget = new THREE.WebGLRenderTarget(1024, 1024);
const closeupScene = new THREE.Scene();
const closeupCamera = new THREE.PerspectiveCamera(35, 1, 0.02, 50);
const views = {};
let activeView = fixedViews.front;
let activeOrgan;
const updaters = [updateMouth, updateEsophagus, updateStomach, updateVilli, updateColon];
export const closeupDisc = createDisc();

export function initCloseups() {
  closeupScene.background = new THREE.Color(0x2a0d18);
  addCloseupLights();
  Object.assign(views, { mouth: buildMouth(closeupScene), esophagus: buildEsophagus(closeupScene), stomach: buildStomach(closeupScene), small: buildVilli(closeupScene), large: buildColon(closeupScene) });
}

export function showCloseup(organ) {
  Object.entries(views).forEach(([name, group]) => (group.visible = name === organ));
  activeOrgan = organ;
  activeView = cameraViews[organ] || fixedViews.front;
  frameView(activeView);
  return Promise.all([scaleTo(closeupDisc, 1, 700, Easing.Back.Out), shiftView(bodyShift, 700)]);
}

export const hideCloseup = () => Promise.all([scaleTo(closeupDisc, closedScale, 400, Easing.Back.In), shiftView(0, 600)]);

export const isCloseupOpen = () => closeupDisc.scale.x > 0.01;

export function closeupCircle() {
  const x = frame.width / 2 + discPosition.x, y = frame.height / 2 - discPosition.y;
  return { organ: activeOrgan, openness: closeupDisc.scale.x, x, y, radius: circle.radius * closeupDisc.scale.x, titleY };
}

export function updateCloseups(dt, time) {
  updaters.forEach(update => update(dt, time));
  if (activeView.follow) frameView(activeView);
}

export function renderCloseups(renderer) {
  if (!isCloseupOpen()) return;
  renderer.setRenderTarget(renderTarget);
  renderer.clear();
  renderer.render(closeupScene, closeupCamera);
  renderer.setRenderTarget(null);
}

const currentPose = view => (view.follow ? { ...view, ...view.follow() } : view);

function frameView(view) {
  const { position, target, fov } = currentPose(view);
  closeupCamera.position.set(...position);
  closeupCamera.lookAt(...target);
  closeupCamera.fov = fov;
  closeupCamera.updateProjectionMatrix();
}

function addCloseupLights() {
  const light = new THREE.DirectionalLight(0xffffff, 1.3);
  light.position.set(2, 3, 4);
  closeupScene.add(new THREE.HemisphereLight(0xffe0ea, 0x301018, 1.1), light);
}

function createDisc() {
  const disc = new THREE.Mesh(new THREE.CircleGeometry(circle.radius, 96), new THREE.MeshBasicMaterial({ map: renderTarget.texture, depthTest: false, toneMapped: false }));
  disc.position.set(discPosition.x, discPosition.y, 0);
  disc.scale.setScalar(closedScale);
  disc.renderOrder = 1;
  return disc;
}
