import { placeLabel } from "./labels";
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { REGIONS, regionMatches } from "./data";
import type { Sector } from "./data";
import { crispPixelRatio, snapToDevicePixel } from "./regional-identity";
import { buildFloridaMap, setPieceProgress } from "./regional-map";
import { LAND_HEIGHT, smoothStep } from "./regional-geography";
import { exhibitPose, makeExhibit } from "./exhibit";

type SceneState = { regionId: string | null; assetId: string | null; sector: Sector; motion: boolean };
type SceneOptions = {
  host: HTMLDivElement;
  labels: Map<string, HTMLButtonElement>;
  onAsset: (regionId: string, assetId: string) => void;
  onFailure: () => void;
  initial?: SceneState;
};

// Label points are local to the miniature, so the markers follow an orbit.
const anchors: Record<string, number[]> = {
  kennedy: [-0.53, 1.32, -0.13],
  canaveral: [0.7, 0.44, 0.13],
  neocity: [-0.86, 0.32, 0.27],
  skywater: [-0.52, 0.56, 0.02],
  "ucf-ist": [0.73, 0.66, -0.33],
  "port-tampa": [-0.81, 0.77, 0.19],
  sofwerx: [0.77, 0.88, -0.35],
  usf: [-0.6, 0.72, -0.65],
  "fau-park": [-0.35, 1.27, -0.35],
  portmiami: [0.87, 0.38, 0.69],
  jaxport: [0.59, 1.32, -0.18],
  "uf-innovate": [-0.75, 1.43, 0.16],
  maglab: [0.72, 0.76, -0.26],
  ihmc: [-0.42, 1.36, 0.03],
  "fgcu-water": [0.61, 0.99, -0.37],
};

export function createAtlasScene({ host, labels, onAsset, onFailure, initial }: SceneOptions) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
  renderer.setClearColor(0x02060d, 0);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.16;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.prepend(renderer.domElement);
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xc8e8ff, 0x6587ae, 1.62));
  const light = (color: number, power: number, x: number, y: number, z: number) => {
    const source = new THREE.DirectionalLight(color, power);
    source.position.set(x, y, z);
    scene.add(source);
    return source;
  };
  const key = light(0xffefd4, 2.7, -6, 9, 6);
  key.castShadow = true;
  key.shadow.mapSize.set(host.clientWidth < 600 ? 1024 : 2048, host.clientWidth < 600 ? 1024 : 2048);
  key.shadow.normalBias = 0.006;
  key.shadow.bias = -0.00016;
  key.shadow.radius = 3;
  light(0x76c7ff, 3.3, 4, 3, -2);
  light(0xffbf72, 1.05, -1, 2, -4);

  const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 120);
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = false;
  controls.enablePan = false;
  controls.minPolarAngle = 0.15;
  controls.maxPolarAngle = Math.PI / 2.15;
  controls.rotateSpeed = 0.52;
  controls.zoomSpeed = 0.65;
  if (renderer.domElement.style) renderer.domElement.style.touchAction = "pan-y";

  const pieces = buildFloridaMap();
  const hitTargets: THREE.Object3D[] = [];
  const paints = new Map<number, THREE.MeshStandardMaterial>();
  const exhibits = pieces.map((map, index) => {
    const carrier = new THREE.Group();
    scene.add(carrier);
    carrier.add(map.root);
    const coast = map.root.children.filter((child) => child !== map.world.root);
    const stage = makeExhibit(map);
    map.color.setHex([0x287fb5, 0x1a5e93, 0x2478a3, 0x256c9f, 0x206da0, 0x235889, 0x215886, 0x257993][index]);
    map.borderMaterial.color.setHex(0x80c9ee);
    map.root.traverse((obj) => {
      if (!(obj instanceof THREE.Mesh) || obj.parent === stage || obj.userData.decoration) return;
      hitTargets.push(obj);
      if (Array.isArray(obj.material)) {
        obj.material[1].color.setHex(0x0b2b4a);
        return;
      }
      const color = obj.material.color.getHex();
      if (!paints.has(color))
        paints.set(color, new THREE.MeshStandardMaterial({ color, metalness: 0.15, roughness: 0.63 }));
      obj.material = paints.get(color);
    });
    return { carrier, stage, coast };
  });
  let state: SceneState = initial ?? { regionId: null, assetId: null, sector: "All sectors", motion: true };
  let frameId = 0,
    animationTime = 0,
    lastTime = 0,
    width = 1,
    height = 1;
  let disposed = false,
    traveling = false,
    travelStarted = 0;
  const fromPosition = new THREE.Vector3(),
    toPosition = new THREE.Vector3();
  const fromTarget = new THREE.Vector3(),
    toTarget = new THREE.Vector3();
  const projected = new THREE.Vector3();
  const resetPose = () => {
    const aspect = width / height;
    if (state.regionId) {
      const pose = exhibitPose(state.regionId, aspect);
      toTarget.copy(pose.target);
      toPosition.copy(pose.position);
    } else {
      // Keep the peninsula upright and reserve space on the right for names.
      const span = Math.max(5.67, 7.82 / aspect);
      toTarget.set(0.95, 0.15, 0.41);
      toPosition
        .copy(toTarget)
        .addScaledVector(new THREE.Vector3(0, 1, 0.54).normalize(), span / Math.tan((14 * Math.PI) / 180));
    }
    const distance = toTarget.distanceTo(toPosition);
    controls.minDistance = distance * 0.49;
    controls.maxDistance = distance * 1.58;
  };
  function present() {
    const focus = Boolean(state.regionId);
    const r = focus ? 2.7 : 8;
    Object.assign(key.shadow.camera, { left: -r, right: r, top: r, bottom: -r, near: 1, far: 28 });
    key.shadow.camera.updateProjectionMatrix();
    pieces.forEach((map, i) => {
      const region = REGIONS[i],
        active = region.id === state.regionId;
      const matches = regionMatches(region, state.sector);
      const { carrier, stage, coast } = exhibits[i];
      carrier.visible = !focus || active;
      stage.visible = active;
      coast.forEach((o) => (o.visible = !focus));
      map.world.root.visible = matches;
      map.landMaterial.color.copy(map.color).multiplyScalar(matches ? 0.42 : 0.09);
      map.borderMaterial.opacity = matches ? 0.75 : 0.26;
      for (const [id, group] of map.world.assets) {
        group.visible =
          state.sector === "All sectors" || region.assets.some((a) => a.id === id && a.sector === state.sector);
      }
      if (!active) {
        setPieceProgress(map, 0);
        carrier.scale.setScalar(1);
        carrier.position.set(0, 0, 0);
      }
    });
  }
  const used: Parameters<typeof placeLabel>[7] = [];
  const widths = new Map<string, number>();
  function locate(id: string, point: THREE.Vector3) {
    const label = labels.get(id);
    if (!label) return;
    if (state.regionId) point.project(camera);
    const ratio = window.devicePixelRatio || 1;
    const x = snapToDevicePixel((0.5 + point.x * 0.5) * width, ratio);
    const y = snapToDevicePixel((0.5 - point.y * 0.5) * height, ratio);
    const visible = point.z < 1 && point.z > -1 && x > 4 && x < width - 4 && y > 4 && y < height - 4;
    label.style.visibility = visible ? "visible" : "hidden";
    if (!visible) return;
    const spot = placeLabel(id, x, y, width, height, widths.get(id) ?? 44, !!state.regionId, used);
    label.style.setProperty("--edge", spot.edge + "px");
    label.style.setProperty("--length", spot.length + "px");
    label.style.setProperty("--angle", spot.angle + "rad");
    label.style.transform = "translate(" + spot.x + "px," + spot.y + "px)";
  }
  const frame = (now: number) => {
    frameId = 0;
    if (disposed || document.hidden) return;
    if (state.motion) animationTime += Math.max(0, Math.min((now - lastTime) / 1000, 0.055));
    lastTime = now;
    const progress = traveling ? Math.min(1, (animationTime - travelStarted) / 1.16) : 1;
    if (traveling) {
      const t = 1 - (1 - progress) ** 3;
      camera.position.lerpVectors(fromPosition, toPosition, t);
      controls.target.lerpVectors(fromTarget, toTarget, t);
      if (progress === 1) traveling = false;
    }
    controls.update();
    camera.updateMatrixWorld();
    used.length = 0;
    if (!state.regionId) labels.forEach((label, id) => widths.set(id, label.offsetWidth));
    const pending: Array<{ id: string; point: THREE.Vector3 }> = [];
    pieces.forEach((map, i) => {
      const { carrier } = exhibits[i];
      if (!carrier.visible || !map.world.root.visible) return;
      if (state.regionId) {
        // Keep the dial centered as it rises out of the statewide view.
        setPieceProgress(map, smoothStep(progress));
        const unit = 1 / (map.modelScale * 1.65);
        carrier.scale.setScalar(unit);
        carrier.position.copy(map.root.position).multiplyScalar(-unit);
        carrier.position.y -= LAND_HEIGHT * map.root.scale.x * unit;
      }
      map.world.animated.forEach((fn) => fn(animationTime));
      if (state.regionId) exhibits[i].stage.userData.shimmer.value = animationTime;
      if (state.regionId) {
        for (const [id, group] of map.world.assets) {
          if (!group.visible) continue;
          projected.fromArray(anchors[id]);
          locate(id, map.world.root.localToWorld(projected));
        }
      } else {
        projected.copy(map.root.position);
        projected.y += LAND_HEIGHT + 0.06;
        pending.push({ id: map.piece.id, point: projected.clone().project(camera) });
      }
    });
    // Place northern labels first so small screens don't cascade upward.
    pending.sort((a, b) => b.point.y - a.point.y).forEach(({ id, point }) => locate(id, point));
    renderer.render(scene, camera);
    if (state.motion) requestFrame();
  };
  function requestFrame() {
    if (!frameId && !disposed && !document.hidden) frameId = requestAnimationFrame(frame);
  }
  function travel(enter = false, instant = false) {
    resetPose();
    fromPosition.copy(camera.position);
    fromTarget.copy(controls.target);
    if (enter) {
      fromTarget.copy(toTarget);
      fromPosition
        .copy(toPosition)
        .sub(toTarget)
        .applyAxisAngle(new THREE.Vector3(0, 1, 0), state.regionId ? -0.29 : 0)
        .multiplyScalar(1.11)
        .add(toTarget);
    }
    traveling = state.motion && !instant;
    travelStarted = animationTime;
    if (!traveling) {
      camera.position.copy(toPosition);
      controls.target.copy(toTarget);
      controls.update();
    }
    requestFrame();
  }
  const resize = () => {
    width = host.clientWidth || 1;
    height = host.clientHeight || 1;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setPixelRatio(crispPixelRatio(window.devicePixelRatio || 1));
    renderer.setSize(width, height);
    travel(false, true);
  };
  present();
  resize();
  const observer = new ResizeObserver(() => {
    if (host.clientWidth !== width || host.clientHeight !== height) resize();
  });
  observer.observe(host);
  const controlsStart = () => {
    traveling = false;
  };
  controls.addEventListener("start", controlsStart);
  controls.addEventListener("change", requestFrame);

  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const activePointers = new Set<number>();
  let isGesture = false;
  let down = { x: 0, y: 0 };
  const pointerDown = (event: PointerEvent) => {
    activePointers.add(event.pointerId);
    if (activePointers.size > 1) isGesture = true;
    down = { x: event.clientX, y: event.clientY };
  };
  const pointerUp = (event: PointerEvent) => {
    activePointers.delete(event.pointerId);
    if (isGesture) {
      if (activePointers.size === 0) isGesture = false;
      return;
    }
    if (Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6) return;
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1,
    );
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(hitTargets, false).find(({ object }) => {
      let ancestor: THREE.Object3D | null = object;
      while (ancestor) {
        if (!ancestor.visible) return false;
        ancestor = ancestor.parent;
      }
      return true;
    });
    if (hit) {
      const region = REGIONS.find((r) => r.id === hit.object.userData.regionId)!;
      const selected = hit.object.userData.assetId as string | null;
      const fallback = region.assets.find((a) => state.sector === "All sectors" || a.sector === state.sector);
      if (fallback && (!state.regionId || selected)) onAsset(region.id, selected ?? fallback.id);
    }
  };
  const pointerCancel = () => {
    activePointers.clear();
    isGesture = false;
  };
  const lost = (event: Event) => {
    event.preventDefault();
    onFailure();
  };
  const visibility = () => {
    lastTime = performance.now();
    requestFrame();
  };
  renderer.domElement.addEventListener("pointerdown", pointerDown);
  renderer.domElement.addEventListener("pointerup", pointerUp);
  renderer.domElement.addEventListener("pointercancel", pointerCancel);
  renderer.domElement.addEventListener("webglcontextlost", lost);
  document.addEventListener("visibilitychange", visibility);
  requestFrame();
  return {
    update(next: SceneState) {
      const changed = state.regionId !== next.regionId;
      const filter = state.sector !== next.sector;
      if (state.motion !== next.motion) lastTime = performance.now();
      state = next;
      if (changed || filter) present();
      if (changed) travel(true);
      requestFrame();
    },
    reset() {
      travel();
    },
    zoom(direction: 1 | -1) {
      traveling = false;
      const offset = camera.position.clone().sub(controls.target);
      const length = THREE.MathUtils.clamp(
        offset.length() * (direction === 1 ? 0.8 : 1.25),
        controls.minDistance,
        controls.maxDistance,
      );
      camera.position.copy(controls.target).add(offset.setLength(length));
      controls.update();
      requestFrame();
    },
    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      observer.disconnect();
      controls.removeEventListener("start", controlsStart);
      controls.removeEventListener("change", requestFrame);
      controls.dispose();
      renderer.domElement.removeEventListener("pointerdown", pointerDown);
      renderer.domElement.removeEventListener("pointerup", pointerUp);
      renderer.domElement.removeEventListener("pointercancel", pointerCancel);
      renderer.domElement.removeEventListener("webglcontextlost", lost);
      document.removeEventListener("visibilitychange", visibility);
      pieces.forEach((map) => {
        map.root.remove(map.world.root);
        map.world.dispose();
      });
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Line) {
          geometries.add(object.geometry);
          (Array.isArray(object.material) ? object.material : [object.material]).forEach((m) => materials.add(m));
        }
      });
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      paints.forEach((m) => m.dispose());
      key.shadow.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    },
  };
}
export type AtlasSceneController = ReturnType<typeof createAtlasScene>;
