import * as THREE from "three";
import effectFiles from "../sounds/effects/*.{mp3,m4a,wav}";
import voiceFiles from "../sounds/voice/*.{mp3,m4a,wav}";
import { renderer } from "./stage.js";
import { sleep } from "./tweens.js";
import { sounds, narration, recording } from "../data/film.js";
import { organs } from "../data/organs.js";

const { fileName, preferredType } = recording;
const voices = [narration.intro, ...Object.values(organs).flatMap(organ => organ.voices)].map(voiceKey);

const listener = new THREE.AudioListener();
const buffers = {};
let recorder, audioDestination, chunks = [];

export function loadSounds(camera) {
  camera.add(listener);
  const files = { ...urlsByName(effectFiles, "effects/"), ...urlsByName(voiceFiles, "voice/") };
  warnMissing([...sounds.map(effectKey), ...voices].filter(name => !files[name]));
  return Promise.all(Object.entries(files).map(loadSound));
}

export function playVoice(name) {
  const key = voiceKey(name);
  if (!buffers[key]) return Promise.resolve();
  createSound(key, narration.volume).play();
  return sleep(buffers[key].duration * 1000 + narration.pause);
}

export function playSound(name, volume = 1, loop = false) {
  const key = effectKey(name);
  if (!buffers[key]) return () => {};
  const sound = createSound(key, volume).setLoop(loop);
  sound.play();
  return () => sound.stop();
}

export const resumeAudio = () => listener.context.resume();

export function startRecording() {
  if (isRecording()) return;
  recorder = new MediaRecorder(captureStream(), { mimeType: supportedType(), videoBitsPerSecond: 12e6 });
  chunks = [];
  recorder.ondataavailable = event => chunks.push(event.data);
  recorder.onstop = downloadVideo;
  recorder.start();
  console.log("Recording...");
}

export function stopRecording() {
  if (!isRecording()) return;
  recorder.stop();
  listener.getInput().disconnect(audioDestination);
  console.log("Recording stopped, downloading.");
}

const createSound = (name, volume) => new THREE.Audio(listener).setBuffer(buffers[name]).setVolume(volume);

function voiceKey(name) {
  return `voice/${name}`;
}

function effectKey(name) {
  return `effects/${name}`;
}

function urlsByName(matches, folder = "") {
  return Object.fromEntries(Object.entries(matches).map(([name, byExtension]) => [folder + name, Object.values(byExtension)[0]]));
}

const warnMissing = names => names.forEach(name => console.warn(`Sound missing: src/sounds/${name} (.mp3, .m4a or .wav)`));

function loadSound([name, url]) {
  const keep = buffer => (buffers[name] = buffer);
  return new THREE.AudioLoader().loadAsync(url).then(keep).catch(() => console.warn(`Could not read the sound ${name}`));
}

const isRecording = () => recorder && recorder.state === "recording";

function captureStream() {
  const video = renderer.domElement.captureStream(30);
  audioDestination = listener.context.createMediaStreamDestination();
  listener.getInput().connect(audioDestination);
  playSilenceInto(audioDestination);
  return new MediaStream([...video.getVideoTracks(), ...audioDestination.stream.getAudioTracks()]);
}

function playSilenceInto(destination) {
  const silence = new ConstantSourceNode(listener.context, { offset: 0 });
  silence.connect(destination);
  silence.start();
}

const supportedType = () => (MediaRecorder.isTypeSupported(preferredType) ? preferredType : "video/webm");

function downloadVideo() {
  const link = document.createElement("a");
  Object.assign(link, { href: URL.createObjectURL(new Blob(chunks, { type: "video/webm" })), download: fileName });
  link.click();
}
