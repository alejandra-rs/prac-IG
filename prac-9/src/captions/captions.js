import * as THREE from "three";
import { camera, createCanvas, colorTexture } from "../engine/stage.js";
import { tweenInSlot } from "../engine/tweens.js";
import { organPoint } from "../scene/body.js";
import { closeupDisc, isCloseupOpen, closeupCircle } from "../closeups/closeupCircle.js";
import { withAlpha, drawVignette, drawCloseup, drawCaption, drawCornerTitle, drawTitleCard } from "./captionPainter.js";
import { frame } from "../data/film.js";
import { organs } from "../data/organs.js";

const visible = 0.01;
const ui = { caption: "", captionAlpha: 0, cover: 1, ending: 0, vignette: 0.55 };
const canvas = createCanvas(frame.width, frame.height);
const context = canvas.getContext("2d");
const texture = colorTexture(canvas);
const captionScene = new THREE.Scene();
const captionCamera = new THREE.OrthographicCamera(-frame.width / 2, frame.width / 2, frame.height / 2, -frame.height / 2, 0, 10);
let nextCaption = "";

export function initCaptions() {
  captionScene.add(createCaptionPlane(), closeupDisc);
}

export function renderCaptions(renderer) {
  paintFrame();
  renderer.clearDepth();
  renderer.render(captionScene, captionCamera);
}

export function say(text) {
  nextCaption = text;
  fadeUi("captionAlpha", 0, ui.captionAlpha > visible ? 220 : 1).then(revealCaption);
}

export const hideCover = ms => fadeUi("cover", 0, ms);

export const showEnding = ms => fadeUi("ending", 1, ms);

export const setVignette = (strength, ms) => fadeUi("vignette", strength, ms);

const fadeUi = (key, to, ms) => tweenInSlot(key, ui, { [key]: to }, ms);

function createCaptionPlane() {
  const plane = new THREE.Mesh(new THREE.PlaneGeometry(frame.width, frame.height), new THREE.MeshBasicMaterial({ map: texture, transparent: true, depthTest: false, toneMapped: false }));
  plane.renderOrder = 2;
  return plane;
}

function revealCaption() {
  ui.caption = nextCaption;
  if (ui.caption) fadeUi("captionAlpha", 1, 350);
}

function paintFrame() {
  context.clearRect(0, 0, frame.width, frame.height);
  drawVignette(context, ui.vignette);
  if (isCloseupOpen()) paintCloseup(closeupCircle());
  if (ui.caption && ui.captionAlpha > visible) withAlpha(context, ui.captionAlpha, () => drawCaption(context, ui.caption));
  paintTitles();
  texture.needsUpdate = true;
}

function paintTitles() {
  withAlpha(context, 1 - ui.cover, () => drawCornerTitle(context));
  if (ui.cover > visible) withAlpha(context, ui.cover, () => drawTitleCard(context, "rgba(0,0,0,0.6)"));
  if (ui.ending > visible) withAlpha(context, ui.ending, () => drawTitleCard(context, "#000000"));
}

const paintCloseup = circle => drawCloseup(context, circle, organs[circle.organ].title, onFrame(organPoint(circle.organ)));

function onFrame(point) {
  const { x, y } = point.project(camera);
  return { x: (x * 0.5 + 0.5) * frame.width, y: (0.5 - y * 0.5) * frame.height };
}
