import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import modelUrl from "../models/digestive-system.glb";
import { tween } from "../engine/tweens.js";
import { organs } from "../data/organs.js";
import { bodyModel, glowStrength } from "../data/scene.js";

const uniforms = {
  glowCenter: { value: new THREE.Vector3() },
  glowRadius: { value: 1 },
  glowStrength: { value: 0 },
};
const varyingDeclaration = "varying vec3 vGlowPosition;\n";
const uniformDeclarations = `${varyingDeclaration}uniform vec3 glowCenter;
uniform float glowRadius;
uniform float glowStrength;
`;
const vertexHook = `#include <project_vertex>
vGlowPosition = (modelMatrix * vec4(transformed, 1.0)).xyz;`;
const fragmentHook = `#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.0, 0.78, 0.5) * glowStrength * pow(1.0 - smoothstep(0.0, glowRadius, distance(vGlowPosition, glowCenter)), 2.0);`;

let body;

export const loadBody = scene => new GLTFLoader().loadAsync(modelUrl).then(gltf => addBody(scene, gltf.scene));

export const modelPoint = point => body.localToWorld(new THREE.Vector3(...point));

export const organPoint = name => modelPoint(organs[name].anchor);

export function glowOrgan(name) {
  uniforms.glowCenter.value.copy(organPoint(name));
  uniforms.glowRadius.value = organs[name].glowRadius * body.scale.x;
  return tween(uniforms.glowStrength, { value: glowStrength }, 600);
}

export const fadeGlow = () => tween(uniforms.glowStrength, { value: 0 }, 400);

function addBody(scene, model) {
  body = normalise(model);
  body.traverse(mesh => mesh.isMesh && !mesh.material.transparent && addGlow(mesh.material));
  scene.add(body);
}

function normalise(model) {
  model.rotation.y = bodyModel.rotationY;
  model.scale.setScalar(bodyModel.height / boundsOf(model).getSize(new THREE.Vector3()).y);
  model.position.sub(boundsOf(model).getCenter(new THREE.Vector3()));
  model.updateMatrixWorld(true);
  return model;
}

function boundsOf(model) {
  model.updateMatrixWorld(true);
  return new THREE.Box3().setFromObject(model);
}

function addGlow(material) {
  material.onBeforeCompile = injectGlow;
}

function injectGlow(shader) {
  Object.assign(shader.uniforms, uniforms);
  shader.vertexShader = varyingDeclaration + shader.vertexShader.replace("#include <project_vertex>", vertexHook);
  shader.fragmentShader = uniformDeclarations + shader.fragmentShader.replace("#include <emissivemap_fragment>", fragmentHook);
}
