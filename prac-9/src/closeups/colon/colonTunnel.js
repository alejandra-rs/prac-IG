import * as THREE from "three";
import { colonCloseup } from "../../data/closeups.js";

const { tube, haustra, taeniae, shade, resolution } = colonCloseup.tunnel;

const declaration = "varying float vDepthLight;\n";
const bendHook = `#include <begin_vertex>
float tunnelZ = (modelMatrix * vec4(transformed, 1.0)).z;
float tunnelAhead = min(tunnelZ, 0.0);
transformed.x += ${tube.bend.toFixed(3)} * tunnelAhead * tunnelAhead;
vDepthLight = clamp(1.0 + tunnelZ / ${shade.reach.toFixed(3)}, ${shade.darkest.toFixed(3)}, 1.0);`;
const shadeHook = `#include <color_fragment>
diffuseColor.rgb *= vDepthLight;`;

let tunnel;

export function createTunnel() {
  tunnel = new THREE.Mesh(createWall(), createLining());
  tunnel.frustumCulled = false;
  return tunnel;
}

export function slideTunnel(travel) {
  tunnel.position.z = travel % haustra.spacing;
}

export function wallPoint(angle, z, travel, target = new THREE.Vector3()) {
  const radius = radiusAt(angle, z - travel);
  return target.set(Math.cos(angle) * radius + tube.bend * Math.min(z, 0) ** 2, Math.sin(angle) * radius, z);
}

function radiusAt(angle, z) {
  const pouch = 1 + haustra.depth * Math.sqrt(Math.abs(Math.sin((Math.PI * z) / haustra.spacing)));
  const band = 1 - taeniae.depth * Math.max(0, Math.cos(taeniae.count * (angle - taeniae.turn))) ** 6;
  return tube.radius * pouch * band;
}

function createWall() {
  const cylinder = new THREE.CylinderGeometry(1, 1, tube.front - tube.back, resolution.around, resolution.along, true);
  const wall = cylinder.rotateX(Math.PI / 2).rotateZ(Math.PI).translate(0, 0, (tube.front + tube.back) / 2);
  pouchWall(wall.attributes.position);
  wall.computeVertexNormals();
  smoothSeam(wall.attributes.normal);
  return wall;
}

function pouchWall(positions) {
  for (let i = 0; i < positions.count; i++) {
    const angle = Math.atan2(positions.getY(i), positions.getX(i));
    const radius = radiusAt(angle, positions.getZ(i));
    positions.setXY(i, Math.cos(angle) * radius, Math.sin(angle) * radius);
  }
}

function smoothSeam(normals) {
  const first = new THREE.Vector3(), last = new THREE.Vector3();
  for (let start = 0; start < normals.count; start += resolution.around + 1) {
    const end = start + resolution.around;
    first.fromBufferAttribute(normals, start).add(last.fromBufferAttribute(normals, end)).normalize();
    [start, end].forEach(index => normals.setXYZ(index, first.x, first.y, first.z));
  }
}

function createLining() {
  const material = new THREE.MeshStandardMaterial({ color: 0xd87284, roughness: 0.5, side: THREE.BackSide });
  material.onBeforeCompile = injectBend;
  return material;
}

function injectBend(shader) {
  shader.vertexShader = declaration + shader.vertexShader.replace("#include <begin_vertex>", bendHook);
  shader.fragmentShader = declaration + shader.fragmentShader.replace("#include <color_fragment>", shadeHook);
}
