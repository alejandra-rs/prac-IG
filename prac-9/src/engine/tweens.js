import * as TWEEN from "@tweenjs/tween.js";

export const Easing = TWEEN.Easing;
const slots = {};

export function tween(target, to, ms, easing = Easing.Cubic.InOut, onUpdate = () => {}) {
  return new Promise(resolve => createTween(target, to, ms, easing).onUpdate(onUpdate).onComplete(resolve).start());
}

export function tweenInSlot(slot, target, to, ms, easing = Easing.Quadratic.InOut) {
  if (slots[slot]) slots[slot].stop();
  return new Promise(resolve => (slots[slot] = createTween(target, to, ms, easing).onComplete(resolve).start()));
}

export function cycle(target, to, ms) {
  return createTween(target, to, ms, Easing.Linear.None).repeat(Infinity).start();
}

export const sleep = ms => tween({ t: 0 }, { t: 1 }, ms, Easing.Linear.None);

export const xyz = ({ x, y, z }) => ({ x, y, z });

export const scaleTo = (object, size, ms, easing) => tween(object.scale, { x: size, y: size, z: size }, ms, easing);

export const updateTweens = () => TWEEN.update();

function createTween(target, to, ms, easing) {
  return new TWEEN.Tween(target).to(to, ms).easing(easing);
}
