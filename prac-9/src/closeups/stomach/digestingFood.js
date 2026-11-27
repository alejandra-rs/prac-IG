import * as THREE from "three";
import { attachBody, detachBody, createDynamicBody, createSphereShape, vector } from "../../engine/physics.js";
import { tween, sleep, Easing } from "../../engine/tweens.js";
import { liquidLevelNear, splashAt } from "./chyme.js";
import { stomachCloseup } from "../../data/closeups.js";

const { pieces: food, start, push } = stomachCloseup.food;
const breadColor = new THREE.Color(stomachCloseup.food.breadColor);
const chymeColor = new THREE.Color(stomachCloseup.food.chymeColor);

const pieceGeometry = new THREE.IcosahedronGeometry(1, 1);
const pieces = [];

export function pourFood(parent) {
  for (let i = 0; i < food.count; i++) sleep(i * food.dropInterval).then(() => parent.add(createPiece()));
}

export function stirFood(side) {
  pieces.forEach(piece => setVelocity(piece, new THREE.Vector3(side * random(push.x), random(push.y), 0)));
}

export function splashFood() {
  pieces.filter(piece => !piece.userData.splashed && piece.position.y < liquidLevelNear(piece.position)).forEach(enterLiquid);
}

function enterLiquid(piece) {
  piece.userData.splashed = true;
  splashAt(piece.position);
  setVelocity(piece, velocityOf(piece).multiplyScalar(food.entrySpeed));
}

function createPiece() {
  const size = random(food.size);
  const piece = new THREE.Mesh(pieceGeometry, new THREE.MeshStandardMaterial({ color: breadColor.clone(), roughness: 0.8, transparent: true }));
  piece.scale.setScalar(size);
  piece.position.copy(randomStartPosition());
  attachBody(piece, createDynamicBody(createSphereShape(size), food.mass, piece.position, new THREE.Vector3()));
  pieces.push(piece);
  digest(piece, size);
  return piece;
}

function digest(piece, size) {
  const digestion = { amount: 0 };
  tween(digestion, { amount: 1 }, random(food.lifetime), Easing.Sinusoidal.InOut, () => dissolve(piece, size, digestion.amount)).then(() => removePiece(piece));
}

function dissolve(piece, size, amount) {
  piece.scale.setScalar(size * THREE.MathUtils.lerp(1, food.smallest, amount));
  piece.material.color.lerpColors(breadColor, chymeColor, amount);
  piece.material.opacity = 1 - amount;
}

function removePiece(piece) {
  pieces.splice(pieces.indexOf(piece), 1);
  detachBody(piece);
  piece.removeFromParent();
}

function velocityOf(piece) {
  const velocity = piece.userData.physicsBody.getLinearVelocity();
  return new THREE.Vector3(velocity.x(), velocity.y(), velocity.z());
}

const setVelocity = (piece, velocity) => piece.userData.physicsBody.setLinearVelocity(vector(velocity.x, velocity.y, velocity.z));

const random = range => THREE.MathUtils.randFloat(...range);

const randomStartPosition = () => new THREE.Vector3(random(start.x), random(start.y), random(start.z));
