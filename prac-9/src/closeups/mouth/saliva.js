import * as THREE from "three";
import { createMetaballs, shapeMetaballs } from "../liquid.js";
import { tongueHeight } from "./mouthModel.js";
import { mouthCloseup } from "../../data/closeups.js";

const { region, water, stream, pool, sources } = mouthCloseup.saliva;

export const salivaMesh = createMetaballs(region, water);
const streams = sources.map(createStream);
const puddle = Array.from({ length: pool.balls }, createPoolBall);

export function updateSaliva(time) {
  const flowing = streams.flatMap(flow => streamDrops(flow, time));
  shapeMetaballs(salivaMesh, [...flowing, ...puddle.map(ball => poolDrop(ball, time))].map(keepOnTongue));
}

function keepOnTongue(drop) {
  const { position, radius } = drop;
  position.y = Math.max(position.y, tongueHeight(position.x, position.z) + 0.6 * radius);
  return drop;
}

const streamDrops = (flow, time) => Array.from({ length: stream.balls }, (_, i) => streamDrop(flow, i / stream.balls, time));

function streamDrop({ curve, phase }, progress, time) {
  const swell = 1 + 0.45 * Math.sin((progress - time * stream.speed) * 14 + phase);
  return { position: curve.getPoint(progress), radius: stream.radius * swell };
}

function poolDrop({ position, phase }, time) {
  const wobble = new THREE.Vector3(0.012 * Math.sin(time * 1.7 + phase), 0.006 * Math.sin(time * 2.3 + phase), 0);
  return { position: wobble.add(position), radius: pool.radius * (1 + 0.15 * Math.sin(time * 2 + phase)) };
}

function createStream(source, index) {
  const from = new THREE.Vector3(...source);
  const to = new THREE.Vector3(from.x * 0.3, pool.height, pool.z[1] - 0.06);
  const bend = new THREE.Vector3(from.x * 0.9, stream.bendHeight, (from.z + to.z) / 2);
  return { curve: new THREE.QuadraticBezierCurve3(from, bend, to), phase: index * 1.7 };
}

function createPoolBall() {
  const position = new THREE.Vector3(THREE.MathUtils.randFloatSpread(2 * pool.halfWidth), pool.height, THREE.MathUtils.randFloat(...pool.z));
  return { position, phase: Math.random() * 6 };
}
