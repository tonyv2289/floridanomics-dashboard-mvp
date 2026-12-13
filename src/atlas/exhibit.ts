import * as T from "three";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import type { MapPiece } from "./regional-map";
import { LAND_HEIGHT } from "./regional-geography";

// Each close-up has a composed, front three-quarter view. The visitor can
// orbit from there, independently of the north-up statewide view.
const views: Record<string, [number, number, number]> = {
  "space-coast": [-0.46, 0.46, 0.56],
  "orlando-osceola": [-0.55, 0.83, 0.13],
  "tampa-bay": [-0.41, 0.57, 0.22],
  "south-florida": [0.43, 0.52, 0.47],
  northeast: [0.41, 0.52, 0.28],
  "north-central": [-0.49, 0.51, 0.36],
  panhandle: [-0.44, 0.49, 0.32],
  southwest: [0.52, 0.58, 0.21],
};

export function exhibitPose(id: string, aspect: number) {
  const [angle, rise, height] = views[id];
  const target = new T.Vector3(0, height, 0);
  // Include the orbital path and the near edge of the dial in the frame.
  const norm = Math.hypot(1, rise);
  const tangent = Math.tan(T.MathUtils.degToRad(14));
  const lower = (rise * 1.72 + height + 0.23) / norm;
  const near = (1.72 - rise * (height + 0.23)) / norm;
  const half = Math.max(lower / 0.95 + near * tangent, 2.04 / aspect);
  const distance = half / tangent;
  const back = new T.Vector3(Math.sin(angle), rise, Math.cos(angle)).normalize();
  return { target, position: target.clone().addScaledVector(back, distance) };
}

// All the water, terrain, and marks on the instrument are meshes. Batch like
// materials so the 120 individual compass ticks need only two draw calls.
export function makeExhibit(map: MapPiece) {
  const id = map.piece.id;
  const stage = new T.Group();
  stage.name = "dial-" + id;
  stage.scale.setScalar(map.modelScale);
  stage.position.y = LAND_HEIGHT;
  map.root.add(stage);
  const shimmer = { value: 0 };
  stage.userData.shimmer = shimmer;
  const batches = new Map<number, T.BufferGeometry[]>();
  const part = (geometry: T.BufferGeometry, color: number, x = 0, y = 0, z = 0, yaw = 0) => {
    geometry.rotateY(yaw);
    geometry.translate(x, y, z);
    if (!batches.has(color)) batches.set(color, []);
    batches.get(color)!.push(geometry);
  };
  const block = (w: number, h: number, d: number, c: number, x: number, y: number, z: number, yaw = 0) =>
    part(new T.BoxGeometry(w, h, d), c, x, y, z, yaw);
  const disk = (r: number, h: number, y: number, c: number, x = 0, z = 0) =>
    part(new T.CylinderGeometry(r, r, h, 128), c, x, y, z);
  const ring = (r: number, w: number, y: number, c: number, x = 0, z = 0) =>
    part(new T.TorusGeometry(r, w, 6, 144).rotateX(Math.PI / 2), c, x, y, z);
  const brass = 0xf6ac57,
    ice = 0x75d8f7,
    slate = 0x204b6b,
    dark = 0x112b46;
  disk(1.62, 0.07, -0.206, dark);
  disk(1.68, 0.116, -0.119, 0x193852);
  ring(1.68, 0.009, -0.152, 0x448db7);
  disk(1.687, 0.018, -0.062, brass);
  disk(1.72, 0.099, -0.006, 0x1e4565);
  disk(1.71, 0.019, 0.045, 0x3577a1);
  disk(1.69, 0.017, 0.06, dark);
  ring(1.694, 0.009, 0.068, ice);
  ring(1.537, 0.006, 0.071, ice);
  for (let i = 0; i < 120; i++) {
    const a = (i * Math.PI) / 60,
      major = i % 10 === 0,
      radius = major ? 1.613 : 1.642;
    block(
      major ? 0.019 : 0.009,
      0.006,
      major ? 0.111 : 0.043,
      major ? brass : 0x86b4cf,
      radius * Math.sin(a),
      0.07,
      radius * Math.cos(a),
      a,
    );
  }
  const coastal = !["orlando-osceola", "panhandle", "north-central"].includes(id);
  const lagoon = id === "southwest" || id === "south-florida";
  const water = lagoon ? 0x096477 : 0x09507a;
  disk(1.535, 0.056, 0.049, coastal ? water : slate);
  const quay = 0x688591,
    moss = 0x408169;
  if (coastal) {
    // Short pairs of broken highlights run parallel to the waterline.
    for (let i = 1; i <= 64; i++) {
      const x = 1.45 * Math.sin(i * 213.45),
        z = 1.45 * Math.sin(i * 36.63);
      if (Math.hypot(x, z) > 1.36) continue;
      block(0.038 + (i % 6) * 0.025, 0.002, 0.008, i % 3 ? 0x4c9cbb : 0x82d6df, x, 0.079, z);
      if (i % 3 === 0) block(0.044, 0.002, 0.006, 0x4c9cbb, x + 0.04, 0.079, z + 0.025);
    }
  } else {
    for (let i = -6; i <= 6; i++) {
      const span = 2 * Math.sqrt(1.51 ** 2 - (i * 0.23) ** 2);
      block(span, 0.002, 0.005, 0x397496, 0, 0.079, 0.23 * i);
      block(0.005, 0.002, span, 0x397496, 0.23 * i, 0.079, 0);
    }
  }
  if (id === "space-coast") {
    block(1.38, 0.079, 1.54, quay, -0.46, 0.116, 0.02);
    block(0.85, 0.065, 0.3, moss, -0.81, 0.107, -0.625);
    block(0.34, 0.04, 1.26, dark, 0.04, 0.16, 0.02);
    for (let i = 0; i < 10; i++) block(0.016, 0.007, 0.067, 0xeaf0df, 0.04, 0.181, -0.53 + i * 0.12);
    for (const x of [-0.097, 0.176])
      for (let i = 0; i < 7; i++) disk(0.011, 0.015, 0.185, brass, x, -0.53 + i * 0.18);
    block(0.56, 0.041, 0.34, quay, 0.43, 0.099, -0.46);
  } else if (id === "south-florida") {
    block(2.17, 0.09, 0.91, quay, -0.156, 0.122, -0.36);
    block(1.84, 0.058, 0.43, moss, -0.27, 0.111, 0.198);
    block(2.21, 0.018, 0.12, 0xe7c694, -0.093, 0.143, 0.34);
    block(2.21, 0.018, 0.11, dark, -0.093, 0.155, 0.15);
    for (let i = 0; i < 13; i++) block(0.08, 0.003, 0.007, 0xffd793, -1.078 + i * 0.163, 0.166, 0.15);
    block(0.63, 0.082, 0.32, quay, 0.81, 0.119, 0.035);
  } else if (id === "northeast") {
    for (const side of [-1, 1]) {
      block(0.56, 0.1, 1.86, quay, side * 0.856, 0.113, 0);
      block(0.27, 0.015, 1.42, moss, side * 0.735, 0.163, 0);
    }
  } else if (id === "tampa-bay") {
    block(1.6, 0.065, 0.75, quay, -0.514, 0.106, -0.112);
    block(1.16, 0.066, 0.48, moss, -0.516, 0.109, -0.747);
    disk(0.56, 0.07, 0.112, quay, 0.764, -0.35);
    ring(0.517, 0.012, 0.149, brass, 0.764, -0.35);
  } else if (id === "north-central") {
    disk(1.38, 0.046, 0.105, 0x325e56);
    disk(0.59, 0.055, 0.119, slate, 0.72, -0.26);
    block(1.16, 0.052, 0.79, quay, -0.58, 0.111, 0.14);
    block(0.16, 0.04, 0.75, 0xb3a58b, 0, 0.128, 0.86);
  } else if (id === "panhandle") {
    disk(0.677, 0.053, 0.109, slate, -0.42, 0.04);
    ring(0.653, 0.01, 0.145, brass, -0.42, 0.04);
    block(0.85, 0.046, 0.83, slate, 0.86, 0.104, 0.02);
    block(1, 0.046, 0.52, quay, 0.51, 0.105, -0.64);
  } else if (id === "southwest") {
    disk(1.525, 0.065, 0.105, 0x12657a);
    for (const [x, z] of [
      [-0.84, -0.63],
      [-0.89, 0.13],
      [-0.56, 0.7],
      [0.86, 0.7],
    ]) {
      disk(0.39, 0.05, 0.156, moss, x, z);
      ring(0.431, 0.005, 0.14, 0x8bd3be, x, z);
    }
  } else {
    disk(0.72, 0.067, 0.111, slate, -0.52, 0.02);
    ring(0.723, 0.009, 0.149, ice, -0.52, 0.02);
    block(0.88, 0.047, 0.53, slate, -0.17, 0.111, -0.84);
  }
  for (const [color, pieces] of batches) {
    const geo = mergeGeometries(pieces);
    pieces.forEach((g) => g.dispose());
    const bright = color === ice || color === brass;
    const mat = new T.MeshStandardMaterial({
      color,
      metalness: 0.38,
      roughness: 0.48,
      emissive: bright ? color : 0,
      emissiveIntensity: 0.44,
    });
    // Modulate just the water surface. Two wavelengths break up long
    // reflections. Driving both from the scene clock respects pause.
    if (coastal && color === (id === "southwest" ? 0x12657a : water)) {
      mat.metalness = 0.15;
      mat.roughness = 0.62;
      mat.onBeforeCompile = (shader) => {
        shader.uniforms.waveTime = shimmer;
        shader.vertexShader =
          "varying vec2 chartPosition;\n" +
          shader.vertexShader.replace(
            "#include <begin_vertex>",
            "#include <begin_vertex>\nchartPosition = position.xz;",
          );
        shader.fragmentShader =
          "uniform float waveTime; varying vec2 chartPosition;\n" +
          shader.fragmentShader.replace(
            "#include <color_fragment>",
            `#include <color_fragment>
           vec2 p=chartPosition;
           float phase=waveTime*.48;
           float wave=sin(64.*p.y + 1.7*sin(8.*p.x + phase) + phase) *
             sin(51.*p.y + 2.*sin(10.*p.x + 4.*p.y - phase)-phase);
           float glint=smoothstep(.79,.99,wave);
           diffuseColor.rgb *= .88+.12*wave+.14*p.x;
           diffuseColor.rgb+=vec3(.044,.15,.19)*glint;
          `,
          );
      };
    }
    const mesh = new T.Mesh(geo, mat);
    mesh.receiveShadow = true;
    stage.add(mesh);
  }
  return stage;
}
