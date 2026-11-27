import * as THREE from "three";
import { MarchingCubes } from "three/examples/jsm/objects/MarchingCubes.js";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { renderer } from "../engine/stage.js";

const falloff = 12;
let environment;

export function liquidMaterial(finish) {
  return new THREE.MeshPhysicalMaterial({ clearcoat: 1, envMap: reflections(), ...finish });
}

export function createMetaballs({ center, halfSize, resolution, maxPolygons }, finish) {
  const liquid = new MarchingCubes(resolution, liquidMaterial(finish), false, false, maxPolygons);
  liquid.position.set(...center);
  liquid.scale.setScalar(halfSize);
  return liquid;
}

export function shapeMetaballs(liquid, drops) {
  liquid.reset();
  drops.forEach(drop => addDrop(liquid, drop));
  liquid.update();
}

function reflections() {
  environment = environment || new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment()).texture;
  return environment;
}

function addDrop(liquid, { position, radius }) {
  const size = 2 * liquid.scale.x;
  const local = position.clone().sub(liquid.position).divideScalar(size).addScalar(0.5);
  const strength = (radius / size) ** 2 * (liquid.isolation + falloff);
  liquid.addBall(local.x, local.y, local.z, strength, falloff);
}
