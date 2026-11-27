import Ammo from "ammojs-typed";

const gravity = -9.8;
const disableDeactivation = 4;
const kinematicFlag = 2;
const rigidObjects = [];
let physicsWorld, transformAux;

export const loadAmmo = () => Ammo(Ammo);

export function initPhysics() {
  const config = new Ammo.btDefaultCollisionConfiguration();
  physicsWorld = new Ammo.btDiscreteDynamicsWorld(new Ammo.btCollisionDispatcher(config), new Ammo.btDbvtBroadphase(), new Ammo.btSequentialImpulseConstraintSolver(), config);
  physicsWorld.setGravity(vector(0, gravity, 0));
  transformAux = new Ammo.btTransform();
}

export function stepPhysics(dt) {
  physicsWorld.stepSimulation(dt, 10);
  rigidObjects.forEach(syncObjectWithBody);
}

export function addBody(body) {
  body.setActivationState(disableDeactivation);
  physicsWorld.addRigidBody(body);
}

export function attachBody(object, body) {
  object.userData.physicsBody = body;
  rigidObjects.push(object);
  addBody(body);
}

export function detachBody(object) {
  physicsWorld.removeRigidBody(object.userData.physicsBody);
  rigidObjects.splice(rigidObjects.indexOf(object), 1);
}

export function moveKinematicBody(body, position, quaternion) {
  transformAux.setIdentity();
  transformAux.setOrigin(vector(position.x, position.y, position.z));
  transformAux.setRotation(new Ammo.btQuaternion(quaternion.x, quaternion.y, quaternion.z, quaternion.w));
  body.getMotionState().setWorldTransform(transformAux);
}

export function vector(x = 0, y = 0, z = 0) {
  return new Ammo.btVector3(x, y, z);
}

export function createDynamicBody(shape, mass, position, velocity) {
  const body = createBody(shape, mass, transformAt(position.x, position.y, position.z), inertiaOf(shape, mass));
  setLiquidSurface(body);
  body.setLinearVelocity(vector(velocity.x, velocity.y, velocity.z));
  return body;
}

export function createKinematicBody(shape) {
  const body = createBody(shape, 0, transformAt(), vector());
  body.setCollisionFlags(body.getCollisionFlags() | kinematicFlag);
  return body;
}

export function createBoxWalls(walls) {
  const shape = new Ammo.btCompoundShape();
  walls.forEach(([x, y, z, hx, hy, hz, angle = 0]) => shape.addChildShape(turnedTransformAt(x, y, z, angle), new Ammo.btBoxShape(vector(hx, hy, hz))));
  return shape;
}

export const createSphereShape = radius => new Ammo.btSphereShape(radius);

function createBody(shape, mass, transform, inertia) {
  return new Ammo.btRigidBody(new Ammo.btRigidBodyConstructionInfo(mass, new Ammo.btDefaultMotionState(transform), shape, inertia));
}

function transformAt(x = 0, y = 0, z = 0) {
  const transform = new Ammo.btTransform();
  transform.setIdentity();
  transform.setOrigin(vector(x, y, z));
  return transform;
}

function turnedTransformAt(x, y, z, angle) {
  const transform = transformAt(x, y, z);
  transform.setRotation(new Ammo.btQuaternion(0, 0, Math.sin(angle / 2), Math.cos(angle / 2)));
  return transform;
}

function inertiaOf(shape, mass) {
  const inertia = vector();
  shape.calculateLocalInertia(mass, inertia);
  return inertia;
}

function setLiquidSurface(body) {
  body.setFriction(0.05);
  body.setRestitution(0.3);
}

function syncObjectWithBody(object) {
  object.userData.physicsBody.getMotionState().getWorldTransform(transformAux);
  copyTransform(object, transformAux.getOrigin(), transformAux.getRotation());
}

function copyTransform(object, origin, rotation) {
  object.position.set(origin.x(), origin.y(), origin.z());
  object.quaternion.set(rotation.x(), rotation.y(), rotation.z(), rotation.w());
}
