import * as THREE from "three";
import { createMetaballs, shapeMetaballs } from "../liquid.js";
import { colonCloseup } from "../../data/closeups.js";

const { region, lumps, blobCount, radius, flow } = colonCloseup.content;
const lumpSize = new THREE.Vector3(...colonCloseup.content.lumpSize);
const wet = withColors(colonCloseup.content.wet);
const dry = withColors(colonCloseup.content.dry);

const blobs = Array.from({ length: blobCount }, createBlob);
export const contentMesh = createMetaballs(region, { transparent: true });

export function shapeContent(time, dryness) {
  shapeMetaballs(contentMesh, blobs.map(blob => shapedBlob(blob, time, dryness)));
  tint(contentMesh.material, dryness);
}

function shapedBlob({ liquid, solid, phase }, time, dryness) {
  const position = liquid.clone().lerp(solid, dryness);
  position.y += (1 - dryness) * flow.height * Math.sin(liquid.z * 4 + time * flow.speed + phase);
  position.x += (1 - dryness) * flow.sway * Math.sin(time * 2 + phase);
  return { position, radius: THREE.MathUtils.lerp(radius.wet, radius.dry, dryness) };
}

function tint(material, dryness) {
  material.color.lerpColors(wet.color, dry.color, dryness);
  material.emissive.lerpColors(wet.emissive, dry.emissive, dryness);
  ["roughness", "opacity", "clearcoat", "envMapIntensity"].forEach(key => (material[key] = THREE.MathUtils.lerp(wet[key], dry[key], dryness)));
  material.depthWrite = dryness > 0.6;
}

function createBlob(_, index) {
  const x = THREE.MathUtils.randFloatSpread(1.6);
  const liquid = new THREE.Vector3(x, -1.02 + 0.25 * x * x, THREE.MathUtils.randFloat(-2.3, 0.9));
  return { liquid, solid: inLump(lumps[index % lumps.length]), phase: Math.random() * 6 };
}

function inLump(center) {
  const offset = new THREE.Vector3().randomDirection().multiplyScalar(THREE.MathUtils.randFloat(0.55, 1.1)).multiply(lumpSize);
  return offset.add(new THREE.Vector3(...center));
}

function withColors(look) {
  return { ...look, color: new THREE.Color(look.color), emissive: new THREE.Color(look.emissive) };
}
