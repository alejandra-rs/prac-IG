import { resumeAudio } from "./engine/audio.js";
import { runFilm } from "./story.js";

const startButton = document.getElementById("startButton");
const recordButton = document.getElementById("recordButton");
const buttons = [startButton, recordButton];

export function bindControls() {
  startButton.addEventListener("click", startFilm);
  recordButton.addEventListener("click", toggleRecord);
  buttons.forEach(button => button.classList.remove("hidden"));
}

const wantsRecording = () => recordButton.classList.contains("on");

const toggleRecord = () => recordButton.classList.toggle("on");

function startFilm() {
  buttons.forEach(button => button.remove());
  resumeAudio();
  runFilm(wantsRecording());
}
