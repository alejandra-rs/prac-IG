import * as THREE from "three";
import { villiCloseup } from "../data/closeups.js";

const { rows, villiPerRow, villus, sway, floorY, nutrientCount } = villiCloseup;

const boneLength = villus.length / villus.bones;
const group = new THREE.Group();
const villusGeometry = createSkinnedTube();
const villusMaterial = new THREE.MeshStandardMaterial({ color: 0xf29bb5, roughness: 0.5 });
const villi = [];
const nutrients = [];
const tipPosition = new THREE.Vector3();

export function buildVilli(scene) {
  group.visible = false;
  group.add(createFloor(), createBackWall());
  rows.forEach((z, row) => addRow(z, row));
  group.add(...Array.from({ length: nutrientCount }, createNutrient));
  scene.add(group);
  return group;
}

export function updateVilli(dt, time) {
  if (!group.visible) return;
  villi.forEach(villus => swayVillus(villus, dt, time));
  nutrients.forEach(nutrient => driftNutrient(nutrient, dt));
}

function swayVillus(villus, dt, time) {
  villus.bones.forEach((bone, i) => bendBone(bone, i, time + villus.phase));
  villus.tip.material.emissiveIntensity = villus.glow * 2;
  villus.glow *= Math.pow(0.3, dt);
}

function bendBone(bone, index, time) {
  const twist = sway.twist * index * Math.cos(sway.twistSpeed * time + index * index);
  bone.rotation.set(THREE.MathUtils.degToRad(twist), 0, THREE.MathUtils.degToRad(sway.bend * index * Math.sin(sway.speed * time - index)));
}

function driftNutrient(nutrient, dt) {
  nutrient.progress += dt * 0.45;
  const eased = nutrient.progress * nutrient.progress * (3 - 2 * nutrient.progress);
  nutrient.mesh.position.lerpVectors(nutrient.from, nutrient.villus.tip.getWorldPosition(tipPosition), Math.min(eased, 1));
  if (nutrient.progress >= 1) absorbNutrient(nutrient);
}

function absorbNutrient(nutrient) {
  nutrient.villus.glow = 1;
  respawnNutrient(nutrient);
}

function respawnNutrient(nutrient) {
  nutrient.from.set((Math.random() - 0.5) * 3.6, 1.1, (Math.random() - 0.5) * 1.2);
  nutrient.villus = villi[Math.floor(Math.random() * villi.length)];
  nutrient.progress = 0;
}

function createNutrient() {
  const nutrient = { mesh: new THREE.Mesh(new THREE.SphereGeometry(0.03, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffd36b, toneMapped: false })), from: new THREE.Vector3() };
  respawnNutrient(nutrient);
  nutrient.progress = Math.random();
  nutrients.push(nutrient);
  return nutrient.mesh;
}

function addRow(z, row) {
  for (let i = 0; i < villiPerRow; i++) villi.push(createVillus(new THREE.Vector3(-1.9 + i * 0.25 + (row % 2) * 0.125, floorY, z)));
}

function createVillus(position) {
  const bones = Array.from({ length: villus.bones + 1 }, createBone);
  bones.reduce(attachChild);
  const mesh = new THREE.SkinnedMesh(villusGeometry, villusMaterial);
  mesh.position.copy(position);
  mesh.add(bones[0]);
  mesh.bind(new THREE.Skeleton(bones));
  group.add(mesh);
  return { bones, tip: addTip(bones[villus.bones]), glow: 0, phase: Math.random() * 6 };
}

function createBone(_, index) {
  const bone = new THREE.Bone();
  bone.position.y = index > 0 ? boneLength : 0;
  return bone;
}

function attachChild(parent, child) {
  parent.add(child);
  return child;
}

function createSkinnedTube() {
  const geometry = new THREE.CylinderGeometry(villus.tipRadius, villus.baseRadius, villus.length, 12, villus.bones * 3, true).translate(0, villus.length / 2, 0);
  const heights = Array.from({ length: geometry.attributes.position.count }, (_, i) => geometry.attributes.position.getY(i) / boneLength);
  geometry.setAttribute("skinIndex", new THREE.Uint16BufferAttribute(heights.flatMap(skinIndices), 4));
  geometry.setAttribute("skinWeight", new THREE.Float32BufferAttribute(heights.flatMap(skinWeights), 4));
  return geometry;
}

function skinIndices(height) {
  const bone = boneBelow(height);
  return [bone, Math.min(bone + 1, villus.bones), 0, 0];
}

function skinWeights(height) {
  const blend = THREE.MathUtils.clamp(height - boneBelow(height), 0, 1);
  return [1 - blend, blend, 0, 0];
}

function boneBelow(height) {
  return THREE.MathUtils.clamp(Math.floor(height), 0, villus.bones);
}

function addTip(lastBone) {
  const tip = new THREE.Mesh(new THREE.SphereGeometry(villus.tipSize, 12, 10), new THREE.MeshStandardMaterial({ color: 0xf6b3c8, emissive: 0xffc04d, emissiveIntensity: 0 }));
  lastBone.add(tip);
  return tip;
}

function createFloor() {
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(6, 3), new THREE.MeshStandardMaterial({ color: 0xc2557a }));
  floor.rotation.x = -Math.PI / 2;
  floor.position.y = floorY;
  return floor;
}

function createBackWall() {
  const wall = new THREE.Mesh(new THREE.PlaneGeometry(8, 5), new THREE.MeshStandardMaterial({ color: 0x5a1a2e }));
  wall.position.set(0, 0, -1.4);
  return wall;
}
