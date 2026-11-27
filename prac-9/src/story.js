import * as THREE from "three";
import { Easing, sleep } from "./engine/tweens.js";
import { playSound, playVoice, startRecording, stopRecording } from "./engine/audio.js";
import { moveCamera, placeCamera, followBite, getShot } from "./scene/camera.js";
import { setMood } from "./engine/stage.js";
import { glowOrgan, fadeGlow } from "./scene/body.js";
import { showBiteIn, moveBiteTo, hideBite, chew } from "./scene/bite.js";
import { say, setVignette, hideCover, showEnding } from "./captions/captions.js";
import { showCloseup, hideCloseup } from "./closeups/closeupCircle.js";
import { chewCloseup } from "./closeups/mouth/mouth.js";
import { startChurning, stopChurning } from "./closeups/stomach/stomach.js";
import { startDrying } from "./closeups/colon/colon.js";
import { intro, narration } from "./data/film.js";
import { organs } from "./data/organs.js";
import { chewing, shots } from "./data/scene.js";

const establishingDrift = new THREE.Vector3(...shots.establishingDrift);
const esophagusFollowOffset = new THREE.Vector3(...shots.esophagusFollowOffset);
const chapters = [establishingShot, mouth, esophagus, stomach, smallIntestine, largeIntestine, ending];

export async function runFilm(record) {
  if (record) startRecording();
  hideCover(800);
  for (const chapter of chapters) await chapter();
  stopRecording();
}

async function establishingShot() {
  const wide = getShot("wide");
  placeCamera({ position: wide.position.clone().add(establishingDrift), target: wide.target });
  await Promise.all([speak(narration.intro, intro), moveCamera(wide, 4500, Easing.Sinusoidal.InOut)]);
}

async function mouth() {
  focus(true);
  await cutTo("mouth", 2000);
  glowOrgan("mouth");
  const secondCaption = sleep(organs.mouth.secondCaptionAt * 1000).then(() => hold("mouth", 1, 3000));
  const speech = Promise.all([narrate("mouth", 0), secondCaption]);
  await showBiteIn("mouth");
  await showCloseup("mouth");
  await sleep(600);
  await Promise.all([chew(chewing.bites), chewCloseup(chewing.bites), speech]);
  await hideCloseup();
  fadeGlow();
}

async function esophagus() {
  const firstLine = narrate("esophagus", 0);
  playSound("gulp");
  glowOrgan("esophagus");
  followBite(esophagusFollowOffset);
  const descent = moveBiteTo("stomach", 7000, Easing.Sinusoidal.InOut);
  await showCloseup("esophagus");
  await Promise.all([firstLine, sleep(2300)]);
  await Promise.all([narrate("esophagus", 1), descent]);
  await hideCloseup();
  fadeGlow();
}

async function stomach() {
  await cutTo("stomach", 1800);
  glowOrgan("stomach");
  const firstLine = narrate("stomach", 0);
  await showCloseup("stomach");
  startChurning();
  const stopGurgle = playSound("gurgle", 0.8, true);
  await Promise.all([firstLine, sleep(3200)]);
  await Promise.all([narrate("stomach", 1), sleep(3500)]);
  await hideCloseup();
  stopGurgle();
  stopChurning();
  fadeGlow();
}

async function smallIntestine() {
  await Promise.all([cutTo("small", 2200), moveBiteTo("small", 2200)]);
  glowOrgan("small");
  const firstLine = narrate("small", 0);
  await showCloseup("small");
  await Promise.all([firstLine, sleep(3200)]);
  await Promise.all([narrate("small", 1), sleep(3500)]);
  await hideCloseup();
  fadeGlow();
}

async function largeIntestine() {
  await Promise.all([cutTo("large", 2200), moveBiteTo("large", 2200)]);
  glowOrgan("large");
  const firstLine = narrate("large", 0);
  startDrying();
  await showCloseup("large");
  await Promise.all([firstLine, sleep(3000)]);
  await Promise.all([narrate("large", 1), sleep(3300)]);
  await hideCloseup();
  fadeGlow();
}

async function ending() {
  focus(false);
  say("");
  hideBite();
  await moveCamera(getShot("wide"), 3000);
  await showEnding(1500);
  await sleep(3000);
}

const narrate = (organ, line) => speak(organs[organ].voices[line], organs[organ].captions[line]);

const hold = (organ, line, ms) => Promise.all([narrate(organ, line), sleep(ms)]);

function speak(voice, text) {
  say(text);
  return playVoice(voice);
}

function focus(on, ms = 1200) {
  setMood(on ? "focused" : "studio", ms);
  setVignette(on ? 0.8 : 0.55, ms);
}

const cutTo = (name, ms) => moveCamera(getShot(name), ms);
