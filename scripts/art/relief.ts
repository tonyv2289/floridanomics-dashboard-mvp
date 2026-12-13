import { createCanvas, ImageData } from "@napi-rs/canvas";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { engrave } from "./engravings";
import { boundaries } from "../../src/counties/boundaries";
import { REGION_COUNTIES } from "../../src/regions/geographies";

// The county explorer's Census polygons use absolute M x,y ... Z rings.
// Keep the source of truth and its US Atlas license in boundaries.ts.
function polygons() {
  const lines: string[] = [];
  for (const [fips, path] of Object.entries(boundaries)) {
    if (!/^(M[\d., ]+Z)+$/.test(path)) throw Error("Unsupported county path: " + fips);
    for (const ring of path.split("Z").slice(0, -1)) {
      const points = ring.slice(1).trim().split(/[ ,]+/).map(Number);
      if (points.length % 2 || !points.every(Number.isFinite)) throw Error("Invalid polygon: " + fips);
      lines.push([fips, points.length / 2, ...points].join(" "));
    }
  }
  return lines.join("\n") + "\n";
}

export function prepareMaps(root: "public" | "dist") {
  const cache = "node_modules/.cache/floridanomics";
  const binary = cache + "/relief";
  mkdirSync(cache, { recursive: true });
  execFileSync(process.env.CXX || "c++", ["-O3", "-std=c++17", "scripts/art/relief.cpp", "-o", binary]);
  const input = polygons();
  const size = 1440;
  const source = createCanvas(size, size);
  function render(fips: string[]) {
    const bytes = execFileSync(binary, fips, { input, maxBuffer: size * size * 4 + 1024 });
    if (bytes.length !== size * size * 4) throw Error("Incomplete county relief");
    const pixels = new Uint8ClampedArray(bytes.buffer, bytes.byteOffset, bytes.length);
    source.getContext("2d").putImageData(new ImageData(pixels, size, size), 0, 0);
    const map = createCanvas(960, 960);
    const ctx = map.getContext("2d");
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(source, 0, 0, 960, 960);
    return map;
  }

  const dir = root + "/relief";
  mkdirSync(dir, { recursive: true });
  const groups: Record<string, string[]> = { florida: [] };
  for (const [id, counties] of Object.entries(REGION_COUNTIES)) groups[id] = counties.map(c => c.fips);
  for (const [id, fips] of Object.entries(groups)) {
    const map = render(fips);
    if (id !== "florida") engrave(map, id);
    writeFileSync(dir + "/" + id + ".webp", map.encodeSync("webp", 94));
  }
  return render;
}

if (process.argv.includes("--dev-maps")) prepareMaps("public");
