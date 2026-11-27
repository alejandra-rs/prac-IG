import * as THREE from "three";
import { tween } from "./tweens.js";
import { frame } from "../data/film.js";
import { moods } from "../data/scene.js";

const hemisphere = new THREE.HemisphereLight(0xfff0f5, 0x221018, 1.0);
const key = new THREE.DirectionalLight(0xffffff, 1.6);
const rim = new THREE.DirectionalLight(0xff9fc0, 1.2);
const spot = new THREE.SpotLight(0xffffff, 0, 0, 0.32, 0.7, 0);
const spotLift = new THREE.Vector3(0, 1.5, 0);

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(35, frame.width / frame.height, 0.05, 500);
export const renderer = createRenderer();

export function initStage() {
  scene.background = radialTexture("#3b1527", "#07030a");
  scene.add(camera);
  addLights();
  document.body.appendChild(renderer.domElement);
}

export function setMood(name, ms) {
  const mood = moods[name];
  [[spot, mood.spot], [hemisphere, mood.hemisphere], [key, mood.key]].forEach(([light, intensity]) => tween(light, { intensity }, ms));
}

export function aimSpot(from, to) {
  spot.position.copy(from).add(spotLift);
  spot.target.position.copy(to);
}

export function haloTexture(size = 128) {
  const stops = [[0, "rgba(255,255,255,1)"], [0.35, "rgba(255,255,255,0.35)"], [1, "rgba(255,255,255,0)"]];
  return gradientTexture(size, context => context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2), stops);
}

export function createCanvas(width, height) {
  return Object.assign(document.createElement("canvas"), { width, height });
}

export function colorTexture(canvas) {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

function createRenderer() {
  const renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(1);
  renderer.setSize(frame.width, frame.height, false);
  return Object.assign(renderer, { autoClear: false, outputColorSpace: THREE.SRGBColorSpace, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.1 });
}

function addLights() {
  key.position.set(5, 8, 10);
  rim.position.set(-6, 4, -8);
  scene.add(hemisphere, key, rim, spot, spot.target);
}

function radialTexture(inner, outer, size = 512) {
  return gradientTexture(size, context => context.createRadialGradient(size / 2, size * 0.45, size * 0.04, size / 2, size / 2, size * 0.7), [[0, inner], [1, outer]]);
}

function gradientTexture(size, createGradient, stops) {
  const canvas = createCanvas(size, size);
  paintGradient(canvas.getContext("2d"), createGradient, stops, size);
  return colorTexture(canvas);
}

function paintGradient(context, createGradient, stops, size) {
  const gradient = createGradient(context);
  stops.forEach(([offset, color]) => gradient.addColorStop(offset, color));
  context.fillStyle = gradient;
  context.fillRect(0, 0, size, size);
}
