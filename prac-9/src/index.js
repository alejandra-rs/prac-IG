import * as THREE from "three";
import { scene, camera, renderer, initStage, aimSpot } from "./engine/stage.js";
import { loadBody } from "./scene/body.js";
import { addBite } from "./scene/bite.js";
import { loadAmmo, initPhysics } from "./engine/physics.js";
import { initCloseups, updateCloseups, renderCloseups } from "./closeups/closeupCircle.js";
import { initCaptions, renderCaptions } from "./captions/captions.js";
import { loadSounds } from "./engine/audio.js";
import { lookTarget, placeCamera, updateCamera, getShot } from "./scene/camera.js";
import { updateTweens } from "./engine/tweens.js";
import { bindControls } from "./input.js";

const clock = new THREE.Clock();
const maxStep = 0.05;

function init() {
  initStage();
  initPhysics();
  initCloseups();
  initCaptions();
  Promise.all([loadBody(scene), loadSounds(camera)]).then(prepareFilm).catch(error => console.error("Could not load the digestive system model.", error));
  animationLoop();
}

function prepareFilm() {
  addBite(scene);
  placeCamera(getShot("wide"));
  bindControls();
}

function animationLoop() {
  requestAnimationFrame(animationLoop);
  const dt = Math.min(clock.getDelta(), maxStep);
  update(dt, clock.elapsedTime);
  render();
}

function update(dt, time) {
  updateTweens();
  updateCloseups(dt, time);
  updateCamera(dt);
  aimSpot(camera.position, lookTarget);
}

function render() {
  renderCloseups(renderer);
  renderer.clear();
  renderer.render(scene, camera);
  renderCaptions(renderer);
}

loadAmmo().then(init);
