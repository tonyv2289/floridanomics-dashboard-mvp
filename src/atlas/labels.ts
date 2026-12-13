// Preferred offsets from the projected model. If a rotation leaves too little
// room on one side, flip the label and reroute its leader to the other side.
const offsets: Record<string, [number, number]> = {
  panhandle: [0.09, -0.076],
  northeast: [0.11, -0.03],
  "north-central": [-0.12, 0.045],
  "orlando-osceola": [-0.19, 0.047],
  "tampa-bay": [-0.18, 0.036],
  southwest: [-0.15, 0.08],
  "space-coast": [0.065, -0.04],
  "south-florida": [0.065, 0.03],
  kennedy: [0.15, -0.07],
  canaveral: [0.16, -0.1],
  neocity: [-0.15, 0.05],
  skywater: [-0.12, -0.11],
  "ucf-ist": [0.12, -0.11],
  "port-tampa": [-0.14, 0.08],
  sofwerx: [0.135, -0.08],
  usf: [-0.13, -0.11],
  "fau-park": [-0.145, -0.08],
  portmiami: [-0.15, 0.05],
  jaxport: [0.14, -0.1],
  "uf-innovate": [-0.125, -0.115],
  maglab: [0.14, -0.09],
  ihmc: [0.14, -0.13],
  "fgcu-water": [0.14, -0.085],
};

type Rect = { x: number; y: number; w: number; h: number };
const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(v, b));
export function placeLabel(
  id: string,
  x: number,
  y: number,
  width: number,
  height: number,
  labelWidth: number,
  asset: boolean,
  used: Rect[],
) {
  const [dx, dy] = offsets[id];
  const w = labelWidth,
    h = asset ? 44 : Math.min(34, Math.max(25, width * 0.079));
  const scale = asset ? Math.min(670, width, height * 1.24) : width;
  const room = dx < 0 ? x : width - x;
  const side = Math.sign(dx) * (!asset && room < w + 12 ? -1 : 1);
  const cx = clamp(x + side * (Math.abs(dx) * scale + (asset ? 0 : w / 2)), w / 2 + 4, width - w / 2 - 4);
  const cy = clamp(y + dy * scale, h / 2 + 3, height - h / 2 - 3);
  const spot = { x: cx, y: cy, w, h };
  for (let i = 0; i < 48; i++) {
    const target = cy + Math.ceil(i / 2) * (i % 2 ? 1 : -1) * (asset ? 12 : 5);
    if (target < h / 2 + 2 || target > height - h / 2 - 2) continue;
    if (!used.some((b) => Math.abs(b.x - cx) < (w + b.w) / 2 + 3 && Math.abs(b.y - target) < (h + b.h) / 2)) {
      spot.y = target;
      break;
    }
  }
  used.push(spot);
  const edge = asset ? 0 : -side * (w / 2 + 4);
  const angle = Math.atan2(y - spot.y, x - spot.x - edge);
  return { ...spot, edge, angle, length: Math.hypot(y - spot.y, x - spot.x - edge) };
}
