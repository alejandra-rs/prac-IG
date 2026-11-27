import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import toastUrl from "../../models/toast.glb";
import { tween, Easing } from "../../engine/tweens.js";
import { tongueHeight } from "./mouthModel.js";
import { mouthCloseup } from "../../data/closeups.js";

const { toastSize, firstCrumbSize, maxCrumbs, crumbColors } = mouthCloseup.bread;
const spot = new THREE.Vector3(...mouthCloseup.bread.spot);
const area = { min: new THREE.Vector2(...mouthCloseup.bread.area.min), max: new THREE.Vector2(...mouthCloseup.bread.area.max) };

const crumbMaterials = crumbColors.map(color => new THREE.MeshStandardMaterial({ color, roughness: 0.9 }));
const crumbGeometry = new THREE.IcosahedronGeometry(1, 0);
const crumbs = [];
const group = new THREE.Group();
const toast = new THREE.Group();

export function createBread() {
  new GLTFLoader().loadAsync(toastUrl).then(gltf => toast.add(fitToast(gltf.scene)));
  toast.position.copy(spot);
  toast.rotation.y = 0.35;
  group.add(toast);
  return group;
}

export function crumble() {
  if (toast.visible) return breakToast();
  if (crumbs.length < maxCrumbs) crumbs.slice().forEach(splitCrumb);
}

export function restBread() {
  if (toast.visible) restToast();
  crumbs.forEach(restCrumb);
}

function restToast() {
  const back = ridgeHeight(spot.z - toastSize.halfDepth), front = ridgeHeight(spot.z + toastSize.halfDepth);
  toast.position.y = (back + front) / 2 + toastSize.halfHeight;
  toast.rotation.x = Math.atan2(back - front, 2 * toastSize.halfDepth);
}

const ridgeHeight = z => Math.max(...[-0.04, 0, 0.04].map(x => tongueHeight(x, z)));

function restCrumb(crumb) {
  crumb.position.y = tongueHeight(crumb.position.x, crumb.position.z) + 0.8 * crumb.scale.y;
}

function fitToast(model) {
  const bounds = new THREE.Box3().setFromObject(model);
  model.scale.setScalar(toastSize.width / bounds.getSize(new THREE.Vector3()).x);
  model.position.copy(bounds.getCenter(new THREE.Vector3()).multiplyScalar(-model.scale.x));
  return model;
}

function breakToast() {
  toast.visible = false;
  [-0.06, -0.02, 0.02, 0.06].forEach(x => addCrumb(spot.clone().setX(x), firstCrumbSize));
}

function splitCrumb(crumb) {
  crumb.scale.multiplyScalar(0.75);
  addCrumb(crumb.position, crumb.scale.x);
  scatter(crumb);
}

function addCrumb(position, size) {
  const crumb = new THREE.Mesh(crumbGeometry, crumbMaterials[crumbs.length % crumbMaterials.length]);
  crumb.position.copy(position);
  crumb.scale.setScalar(size);
  crumb.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
  crumbs.push(crumb);
  group.add(crumb);
  scatter(crumb);
}

const scatter = crumb => tween(crumb.position, spreadAround(crumb.position), 220, Easing.Quadratic.Out);

function spreadAround({ x, z }) {
  const target = new THREE.Vector2(x + spread(0.04), z + spread(0.03)).clamp(area.min, area.max);
  return { x: target.x, z: target.y };
}

const spread = range => THREE.MathUtils.randFloatSpread(2 * range);
