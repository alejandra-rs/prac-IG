import * as THREE from "three";
import { attachBody, createDynamicBody, createSphereShape, vector } from "../../engine/physics.js";
import { createMetaballs, shapeMetaballs } from "../liquid.js";
import { stomachCloseup } from "../../data/closeups.js";

const { particle, region, finish, surge, splash } = stomachCloseup.chyme;

const spacing = particle.radius * 2.05;
const drops = [];
export const chymeMesh = createMetaballs(region, finish);
chymeMesh.renderOrder = 1;

export function fillChyme(basin) {
  gridInside(basin).slice(0, particle.count).forEach(addDrop);
  shapeChyme();
}

export function shapeChyme() {
  shapeMetaballs(chymeMesh, drops.map(drop => ({ position: drop.position, radius: particle.look })));
}

export function surgeChyme(side) {
  drops.forEach(drop => throwDrop(drop, side * random(surge.side), random(surge.up), THREE.MathUtils.randFloatSpread(0.6)));
}

export function liquidLevelNear(point) {
  return drops.filter(drop => isNear(drop.position, point)).reduce((top, drop) => Math.max(top, drop.position.y), -Infinity);
}

export function splashAt(point) {
  const surface = liquidLevelNear(point) - splash.depth;
  drops.filter(drop => isNear(drop.position, point) && drop.position.y > surface).forEach(drop => splashDrop(drop, point));
}

function splashDrop(drop, point) {
  const outward = new THREE.Vector2(drop.position.x - point.x, drop.position.z - point.z).normalize().multiplyScalar(random(splash.out));
  throwDrop(drop, outward.x, random(splash.up), outward.y);
}

const throwDrop = (drop, x, y, z) => drop.userData.physicsBody.setLinearVelocity(vector(x, y, z));

const isNear = (a, b) => Math.hypot(a.x - b.x, a.z - b.z) < splash.radius;

const random = range => THREE.MathUtils.randFloat(...range);

function addDrop(position) {
  const drop = new THREE.Object3D();
  drop.position.copy(position);
  attachBody(drop, createDynamicBody(createSphereShape(particle.radius), particle.mass, position, new THREE.Vector3()));
  drops.push(drop);
}

function gridInside({ radiusX, radiusY, centerY, back, front }) {
  const points = steps(centerY - radiusY, centerY + radiusY).flatMap(y => steps(-radiusX, radiusX).flatMap(x => steps(back, front).map(z => new THREE.Vector3(x, y, z))));
  return points.filter(point => (point.x / (radiusX - spacing)) ** 2 + ((point.y - centerY) / (radiusY - spacing)) ** 2 < 1);
}

const steps = (from, to) => Array.from({ length: Math.floor((to - from) / spacing) }, (_, i) => from + (i + 0.5) * spacing);
