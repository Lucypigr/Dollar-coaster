/// <reference types="vite/client" />
import { serviceFrame } from "./service-floor.ts";
import { restraintOpen } from "./restraint.ts";
import { storyFront } from "./sign.ts";
import { Arena, Lanterns, midway, type Action } from "./midway.ts";
import { seatView } from "./ride-motion.ts";
import { gateSpace } from "./gate-space.ts";
import { boardingSpace, queueOffsets } from "./boarding-space.ts";
import { opening as fenceOpening, remoteStation } from "./gate.ts";
import { hasAisle } from "./aisle.ts";
import { festivalInfo, facility } from "./facilities.ts";
import { motors, enableMotors } from "./motors.ts";
import {
  isRide,
  isService,
  queues,
  servicePose,
  edgeAction,
  isProp,
} from "./facilities.ts";
import { gates, paints, validOptions } from "./options.ts";
import { marathon } from "./flight.ts";
import { connect, presets, pieceError, type Piece } from "./pieces.ts";
import { alarmFX } from "./incident.ts";
import {
  configure,
  resumeTrack,
  approveRisk,
  startTrial,
  needsConsent,
  permission,
} from "./sim.ts";
import { worse, rating, fitting, smoothTrack } from "./flight.ts";
import { Construction } from "./construction.ts";
import { Sketch } from "./sketch.ts";
import {
  design,
  drives,
  freeTrack,
  names,
  obstructs,
  profile,
  quote,
  station,
  survey,
  validNodes,
} from "./flight.ts";
import { pixelRatio, wideView } from "./resolution.ts";
import { roadLayer } from "./paving.ts";
import { arrival } from "./arrival.ts";
import { entrance } from "./entrance.ts";
import { staticCaster, stationaryView } from "./shadow-faces.ts";
import { sunCache } from "./sun-cache.ts";
import { street } from "./lantern.ts";
import { createSpacing } from "./spacing.ts";
import * as T from "three";
import { screenLists } from "./visibility.ts";
import { mapleHeight } from "./maple.ts";
import { flatGrid, sculpt, soilLevel } from "./ground.ts";
import { sward, pasture } from "./meadow.ts";
import { releaseModel, fixtureLOD } from "./lod.ts";
import { enamel } from "./sign.ts";
import { borders, edges, understory } from "./verge.ts";
import { limestone, clock, phaseIndex, turf, horizon } from "./finishes.ts";
import { crowns, coast } from "./grove";
import { meter } from "./metrics.ts";
import { stage, span, passenger, dwell } from "./station.ts";
import { transition, chairIndex, queuePosition } from "./transfer.ts";
import { riderDrop } from "./grip.ts";
import { describe, guestView } from "./expressions.ts";
import { createCrowd } from "./crowd.ts";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { HDRLoader } from "three/addons/loaders/HDRLoader.js";
import {
  fresh,
  make,
  step,
  types,
  roads,
  key,
  rail,
  conflict,
  port,
  board,
  ridePhase,
  queueFor,
  splitSegment,
  trackShape,
  Building,
} from "./sim.ts";
import { auroraLights, model, box, ball, solid } from "./art.ts";
const $ = (id) => document.querySelector<HTMLElement>(id)!,
  canvas = document.querySelector("canvas"),
  panel = $("aside"),
  footer = $("footer");
const scene = new T.Scene(),
  cam = new T.PerspectiveCamera(49, 1, 0.06, 560),
  renderer = new T.WebGLRenderer({ canvas, antialias: true });
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = T.PCFShadowMap;
renderer.toneMapping = T.ACESFilmicToneMapping;
const sun = new T.DirectionalLight(0xffebcc, 2),
  sky = new T.HemisphereLight(0xfff6ea, 0xa4bda1, 1);
sun.castShadow = true;
Object.assign(sun.shadow.camera, {
  left: -80,
  right: 80,
  top: 80,
  bottom: -80,
  near: 1,
  far: 290,
});
sun.shadow.mapSize.set(2048, 2048);
sun.shadow.normalBias = 0.055;
scene.add(sun, sky);
const registerShadow =
  new URLSearchParams(location.search).get("sunCache") === "1"
    ? sunCache(renderer, sun)
    : (_: T.Object3D) => {};
function fixedShadow(m: T.Mesh) {
  registerShadow(m);
  staticCaster(m, sun);
  stationaryView(m, cam);
}
scene.fog = new T.FogExp2(0xc9e8ec, 0.00365);
new HDRLoader().load("./lagoon.hdr", (tex) => {
  tex.mapping = T.EquirectangularReflectionMapping;
  scene.environment = tex;
});
let gi = new T.TextureLoader().load("./gi.png");
gi.channel = 1;
gi.flipY = false;
gi.colorSpace = T.SRGBColorSpace;
let stone = new T.MeshStandardMaterial({ color: 0xffe3ab, lightMap: gi });
limestone(stone);
new GLTFLoader().load("./arc.glb", ({ scene: g }) => {
  g.traverse((m: any) => {
    if (m.isMesh) {
      if (!m.geometry.attributes.uv1) throw Error("missing uv1");
      m.material = stone;
      m.receiveShadow = m.castShadow = true;
      fixedShadow(m);
    }
  });
  g.position.z = 51;
  scene.add(g);
  enamel(g, "D R E A M S C A P E", 0, 5.31, 0.864, 6.16);
});
let park = fresh(true),
  net = roads(park),
  views = new Map<number, ReturnType<typeof model>>(),
  phase = 0,
  low = innerWidth < 900,
  clearDistance = false,
  wide = false,
  speed = 1,
  sense = 1;
let selected = 0,
  draft: Building = null,
  snap = true,
  mode = "管理",
  terrain = 0,
  point = 2,
  editing = false,
  history = [],
  focus = new T.Vector3(0, 0, 2),
  yaw = -0.32,
  pitch = 0.61,
  dist = 104,
  look = 0,
  tilt = 0,
  pos = new T.Vector3(),
  riding = 0,
  paused = 1;
let message = "",
  expires = 0;
const say = (msg) => {
  message = msg;
  expires = performance.now() + 3200;
};
const lawn = flatGrid();
const ground = new T.Mesh(lawn, turf(borders, sward()));
ground.receiveShadow = true;
scene.add(ground);
const fitArrival = arrival(scene);
const grass = pasture(scene, lawn);
function landscape() {
  sculpt(lawn, park.land);
  fitArrival(lawn);
  grass.invalidate();
}
landscape();
const gl = renderer.getContext();
const landscapes = new Map<
  boolean,
  { group: T.Scene; draw: ReturnType<typeof coast> }
>();
function updateRidge(camera: T.Camera) {
  const extent = park.expanded ? 110 : 80;
  if (sun.shadow.camera.right !== extent) {
    Object.assign(sun.shadow.camera, {
      left: -extent,
      right: extent,
      top: extent,
      bottom: -extent,
    });
    sun.shadow.camera.updateProjectionMatrix();
  }
  let active = landscapes.get(park.expanded);
  if (!active) {
    const group = new T.Scene();
    active = {
      group,
      draw: coast(group, gl.getParameter(gl.SAMPLES) > 1, park.expanded),
    };
    understory(group, park.expanded);
    scene.add(group);
    landscapes.set(park.expanded, active);
  }
  for (const item of landscapes.values()) item.group.visible = item === active;
  active.draw(camera);
}
horizon(scene);
const boundary = entrance(scene);
const grid = new T.GridHelper(124, 31, 0xefffff, 0xdaead2);
const smallGrid = grid.geometry,
  bigGrid = new T.GridHelper(180, 45, 0xefffff, 0xdaead2).geometry;
grid.position.y = 0.14;
scene.add(grid);
const roadSource = model(make(0, 0, 0)).root.children[0].children[0] as T.Mesh;
const refreshRoads = roadLayer(scene, roadSource.geometry);
const cache = new Map(),
  batches = [];
// Each fixture is local to its attraction. Rebuilding the park drops old light positions.
const glow = document.createElement("canvas");
glow.width = glow.height = 64;
const ctx = glow.getContext("2d"),
  gradient = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
for (const [p, a] of [
  [0, 1],
  [0.19, 0.95],
  [0.33, 0.32],
  [0.65, 0.09],
  [1, 0],
])
  gradient.addColorStop(p, "rgba(255,255,255," + a + ")");
ctx.fillStyle = gradient;
ctx.fillRect(0, 0, 64, 64);
const halo = new T.CanvasTexture(glow);
const bulbs = new T.Points(
  new T.BufferGeometry(),
  new T.PointsMaterial({
    map: halo,
    size: 2.6,
    vertexColors: true,
    transparent: true,
    depthWrite: false,
    blending: T.AdditiveBlending,
  }),
);
scene.add(bulbs);
function highlights() {
  const pts = [],
    colors = [];
  street.rebuild(park.items);
  const amber = 0xffb743,
    rose = 0xff4455,
    ice = 0x35e6ff;
  for (const b of park.items) {
    if (!isRide(b.k) && !festivalInfo[b.k]) continue;
    const r = types[b.k][1] * 2;
    const add = (x, y, z, c = amber) => {
      let p = new T.Vector3(x, y, z)
        .applyAxisAngle(new T.Vector3(0, 1, 0), b.a)
        .add(new T.Vector3(b.x, b.h, b.z));
      pts.push(...p.toArray());
      colors.push(...new T.Color(c).multiplyScalar(3.2).toArray());
    };
    if (festivalInfo[b.k]) {
      for (const d of [-1, 1]) {
        if (isRide(b.k))
          for (const f of [-1, 1]) add(d * (r - 1.67), 3.23, f * (r - 1.67));
        else
          for (let j = 0; j < 4; j++)
            add(
              (d * (j + 0.5) * (r - 0.36)) / 4,
              b.k === 37 ? 4.49 : 2.46,
              r - 0.08,
              j % 2 ? amber : ice,
            );
        if (b.k === 27 || b.k === 29)
          for (let j = 0; j < 3; j++)
            add(
              d * storyFront.towerX,
              3 + 2.23 * j,
              storyFront.frontZ + storyFront.windowDepth + 0.12,
              b.k === 27 ? rose : amber,
            );
      }
    }
    if (isRide(b.k)) {
      for (let i = -3; i <= 3; i++)
        add(i * 0.48, 3.47, r - 0.12, i % 2 ? amber : ice);
    }
    if (b.k === 2)
      for (let i = 0; i < 64; i++) {
        let a = (i * Math.PI) / 32;
        for (let z of [-1.5, -0.36])
          add(10 * Math.sin(a), 13 + 10 * Math.cos(a), z, i % 4 ? amber : ice);
      }
    if (b.k === 4)
      auroraLights((x, y, z, warm) => add(x, y, z, warm ? amber : rose));
    if ([3, 5].includes(b.k))
      for (let i = 0; i < 36; i++) {
        let a = (i * Math.PI) / 18,
          w = b.k === 3 ? 5.14 : 4.47;
        add(
          w * Math.sin(a),
          b.k === 3 ? 4 : 8.17,
          w * Math.cos(a),
          i % 2 ? amber : rose,
        );
      }
    if (b.k === 1) {
      for (const x of [-4.1, 4.1]) add(x, 4.24, 19.69);
      let track = rail(b.points, b.bend);
      for (let i = 0; i < 80; i++) {
        if (
          "holes" in track &&
          track.holes.some((h) => i / 80 >= h.start && i / 80 < h.end)
        )
          continue;
        let p = track.curve.getPointAt(i / 80);
        add(p.x, p.y - 0.55, p.z, i % 3 ? ice : amber);
      }
    }
    if (b.k === 6)
      for (let i = 0; i < 20; i++)
        for (let x of [-1, 1]) add(x * (6 - i * 0.3), i * 0.55, 3.3, ice);
    if (isRide(b.k) && !freeTrack(b))
      for (const d of [-1, 1]) {
        const opening = fenceOpening(b.k, b.exitOffset, 0, d);
        if (remoteStation(b.k))
          for (let j = fenceOpening(b.k, 0, 2, d); j < r; j += 2.16)
            add(d * j, 1.22, 0.45 - r);
        for (let j = opening; j < r; j += 2.16) add(d * j, 1.22, r - 0.45);
      }
  }
  bulbs.geometry.dispose();
  bulbs.geometry = new T.BufferGeometry();
  bulbs.geometry.setAttribute("position", new T.Float32BufferAttribute(pts, 3));
  bulbs.geometry.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
}

function light() {
  phaseIndex.value = phase;
  scene.background = new T.Color([0xb2d5df, 0xf2ab88, 0x283f67][phase]);
  scene.fog.color.copy(scene.background as T.Color);
  sun.position.set(48, [70, 27, 55][phase], 50);
  sun.color.set([0xffedd4, 0xff9f54, 0x779aff][phase]);
  sun.intensity = [2.3, 1.85, 0.67][phase];
  sky.intensity = [0.52, 0.36, 0.22][phase];
  scene.environmentIntensity = [0.46, 0.29, 0.125][phase];
  stone.lightMapIntensity = location.search.includes("nobake")
    ? 0
    : [2, 1.4, 0.15][phase];
  bulbs.visible = phase > 0;
  $("#sun").textContent = ["☀", "◒", "☾"][phase];
}
const treeBatches = screenLists();
let canopyMesh: T.InstancedMesh | null = null;
let previewingRoad = false;
function rebuildPaths() {
  previewingRoad = false;
  edges(park.items);
  grass.invalidate();
  net = roads(park);
  refreshRoads(park.items);
}
function rebuild() {
  rebuildPaths();
  treeBatches.clear();
  treeBatches.add(boundary.near);
  treeBatches.add(boundary.far);
  if (canopyMesh) {
    scene.remove(canopyMesh);
    canopyMesh.traverse((m: any) => {
      if (m.isInstancedMesh) {
        m.geometry.dispose();
        m.dispose();
      }
    });
  }
  canopyMesh = crowns(
    scene,
    park.items.filter((b) => b.k === 11),
  );
  if (canopyMesh)
    canopyMesh.traverse((m: any) => {
      if (m.isInstancedMesh) treeBatches.add(m);
    });
  for (let v of views.values()) {
    scene.remove(v.root);
    releaseModel(v.root);
  }
  views.clear();
  for (let m of batches) {
    scene.remove(m);
    m.dispose();
  }
  batches.length = 0;
  for (let k = 1; k < types.length; k++) {
    let list = park.items.filter((b) => b.k === k);
    if (!list.length) continue;
    if (!isRide(k) && k < 14) {
      if (!cache.has(k))
        cache.set(
          k,
          model(make(k, 0, 0)).root.children[0].children.filter(
            (m: any) => m.isMesh,
          ),
        );
      for (const src of cache.get(k)) {
        src.updateMatrix();
        const inst = new T.InstancedMesh(
          src.geometry,
          src.material,
          list.length,
        );
        inst.receiveShadow = true;
        inst.castShadow = !src.material.transparent;
        scene.add(inst);
        if (k !== 11) fixedShadow(inst);
        batches.push(inst);
        list.forEach((b, i) => {
          let o = new T.Object3D();
          o.position.set(b.x, k === 11 ? 0 : b.h, b.z);
          if (k === 11) o.scale.y = mapleHeight(b.h);
          o.rotation.y = b.a;
          o.updateMatrix();
          inst.setMatrixAt(i, o.matrix.multiply(src.matrix));
        });
        if (
          k === 11 ||
          k === 12 ||
          k === 13 ||
          ((k === 7 || k === 8) && src.geometry.userData.detail)
        ) {
          const { far, refresh } = fixtureLOD(
            inst,
            k === 12 ? 27 : k === 7 || k === 8 ? 24 : 18,
          );
          inst.userData.refresh = refresh;
          if (k === 11) {
            treeBatches.add(inst);
            treeBatches.add(far);
          }
          scene.add(far);
          if (k !== 11) fixedShadow(far);
          batches.push(far);
        }
      }
    } else
      for (let b of list) {
        let view = model(b);
        scene.add(view.root);
        for (const part of view.root.children[0].children)
          if (
            part instanceof T.Mesh &&
            !(part instanceof T.InstancedMesh) &&
            !part.customDepthMaterial
          )
            fixedShadow(part);
        views.set(b.id, view);
      }
  }
  highlights();
}
const crowd = createCrowd(scene);
const guests = guestView();
let selectedGuest: any;
function inspectGuest(p: any) {
  reset();
  selectedGuest = p;
  show("遊客 #" + (p.uid ?? "—"), '<span id="guestInfo"></span>');
  $("#guestInfo").textContent = describe(p);
  row(
    button("近看", () => {
      focus.set(p.x + 2, 1, p.z);
      pitch = 0.36;
      yaw = (p.yaw ?? 0) + 0.4;
      dist = 10;
    }),
    button("關閉", reset),
  );
}
const effects = alarmFX(scene);
const localUp = new T.Vector3(0, 1, 0);
let marker = new T.Box3Helper(new T.Box3(), 0xffdd44);
scene.add(marker);
let ghost = null;
let works: Construction = null,
  hiddenRide: T.Object3D = null,
  redraw = 0;
function clearWorks() {
  if (redraw) cancelAnimationFrame(redraw);
  redraw = 0;
  works?.dispose();
  works = null;
  if (hiddenRide) hiddenRide.visible = true;
  hiddenRide = null;
}
function updateWorks() {
  if (!sketch || sketch.simple || !works) return;
  works.update(park, draft, sketch.closed ? null : sketch.plan());
  sketch.samples = works.samples;
  const status = panel.querySelector("#buildState");
  if (status) {
    status.textContent = works.issue
      ? "不可放置 · " + works.issue
      : works.warning
        ? "注意 · " + works.warning
        : sketch.closed
          ? "可試車"
          : "青色可放置 · 接軌後驗速";
    status.className = works.issue
      ? "danger"
      : works.warning
        ? "caution"
        : "possible";
  }
}
function liveWorks() {
  if (!redraw && works)
    redraw = requestAnimationFrame(() => {
      redraw = 0;
      updateWorks();
    });
}

function preview() {
  if (!sketch || sketch.simple) clearWorks();
  if ((draft?.k === 1 || draft?.k >= 14) && draft.id && !hiddenRide) {
    hiddenRide = views.get(draft.id)?.root;
    if (hiddenRide) hiddenRide.visible = false;
  }
  if (ghost) {
    scene.remove(ghost);
    releaseModel(ghost);
    ghost = null;
  }
  // Only render the proposed topology. Keep paths and visitor routing live.
  if (draft?.k === 0 && !invalid()) {
    refreshRoads(park.items, draft);
    previewingRoad = true;
    return;
  }
  if (previewingRoad) {
    refreshRoads(park.items);
    previewingRoad = false;
  }
  if (!draft || draft.k === 0) return;
  if (sketch) {
    if (!sketch.simple) {
      if (!works) {
        works = new Construction(draft);
        scene.add(works.root);
      }
      updateWorks();
    }
    return;
  }
  if (freeTrack(draft)) {
    if (invalid()) return;
    draft.piers = survey(park, draft, types).piers;
  }
  const proposal = model(draft);
  if (freeTrack(draft)) proposal.tick(0);
  ghost = proposal.root;
  scene.add(ghost);
  if (draft.k === 11) {
    const tree = crowns(scene, [draft]);
    if (tree) ghost.attach(tree);
  }
  if (queues(draft.k)) {
    for (const exit of draft.gates ||
    draft.exitOffset ||
    [20, 30].includes(draft.k)
      ? [false, true]
      : [false]) {
      const [x, z] = port(draft, exit);
      const local = ghost.worldToLocal(new T.Vector3(x, 0.26, z));
      box(
        ghost,
        net.connected(draft, exit) ? (exit ? 0x45bdff : 0x29cc85) : 0xff9b13,
        local.x,
        local.y,
        local.z,
        3,
        0.18,
        3,
      );
    }
  }
}
function invalid() {
  if (sketch && !sketch.closed) return "尚未閉合 · 添加節點再接回月台";
  if (draft && freeTrack(draft)) {
    const issue = conflict(park, draft);
    if (issue) return issue;
    if (
      !park.free &&
      quote(
        draft,
        park.items.find((o) => o.id === draft.id),
      ) > park.cash
    )
      return "預算不足";
    return "";
  }
  return (
    draft &&
    (conflict(park, draft) ||
      (draft.k === 1 ? rail(draft.points, draft.bend).error : ""))
  );
}
function mark() {
  const b = draft || current();
  marker.visible = !!b && mode === "管理" && !freeTrack(b);
  grid.visible = !!draft || !!terrain;
  if (!marker.visible) return;
  let r = types[b.k][1] * 2;
  const x = b.x,
    z = b.z;
  marker.box.set(
    new T.Vector3(x - r, b.h + 0.04, z - r),
    new T.Vector3(x + r, b.h + 0.57, z + r),
  );
  (marker.material as T.LineBasicMaterial).color.set(
    invalid() ? 0xff3924 : 0xffe542,
  );
}
function current() {
  return park.items.find((o) => o.id === selected);
}
function pay(n) {
  if (!park.free && park.cash < n) {
    say("預算不足");
    return false;
  }
  park.cash -= n;
  park.cost += n;
  return true;
}
function snapshot() {
  history.push(JSON.stringify(park));
  if (history.length > 18) history.shift();
}
let following = 0;
function reset() {
  selectedGuest = null;
  customizing = false;
  following = 0;
  sketch?.layer.remove();
  sketch = null;
  draft = null;
  terrain = 0;
  editing = false;
  selected = 0;
  preview();
  panel.hidden = true;
  mark();
  dock();
}
function update(roadOnly = false) {
  // Undo and save imports replace the building objects captured by ride tick
  // closures. Only direct road edits can keep those object identities.
  if (roadOnly) rebuildPaths();
  else {
    rebuild();
    landscape();
  }
  reset();
}
function button(label, fn, cls = "") {
  let b = document.createElement("button");
  b.textContent = label;
  b.className = cls;
  b.onclick = fn;
  return b;
}
function row(...buttons) {
  let r = document.createElement("div");
  r.className = "row";
  r.append(...buttons);
  panel.append(r);
}
function show(title, body = "") {
  panel.hidden = false;
  panel.innerHTML = "<h2>" + title + "</h2><p>" + body + "</p>";
}
function challenge() {
  return mode === "乘坐" ? midway.get(views.get(riding)?.root) : undefined;
}
function playAction(action: Action) {
  const game = challenge();
  if (!game || !speed) return;
  if (game.act(action)) refreshChallenge(game);
}
function refreshChallenge(game: Arena | Lanterns) {
  const hint = $("#hint");
  if (hint.textContent !== game.status) hint.textContent = game.status;
  for (const control of Array.from(footer.querySelectorAll<HTMLButtonElement>("[data-action]"))) {
    const disabled = !speed || (game instanceof Arena
      ? !game.active || (control.dataset.action === "boost" && !game.canBoost)
      : game.target < 0);
    if (control.disabled !== disabled) control.disabled = disabled;
  }
}
function dock() {
  footer.replaceChildren();
  if (mode !== "管理") {
    footer.append(
      button(
        "↩ 返回管理",
        () => {
          const game = challenge();
          if (game instanceof Arena) game.release();
          mode = "管理";
          speed = paused;
          $("#pad").hidden = true;
          reset();
          hud();
        },
        "primary",
      ),
    );
    const game = challenge();
    if (game) {
      const add = (name: string, action: Action) => {
        const control = button(name, () => playAction(action), "midway");
        control.dataset.action = action;
        footer.append(control);
      };
      if (game instanceof Lanterns) add("點燈", "collect");
      else {
        add("內線", "inner");
        add("外線", "outer");
        add("衝刺", "boost");
      }
      refreshChallenge(game);
    }
    return;
  }
  footer.append(
    button("＋ 建造", catalog, "primary"),
    button("步道", () => start(0)),
    button("地形", () => {
      reset();
      terrain = 1;
      show("塑造地形", "點選空地調整高度。建築旁保留平地。");
      row(
        button("升高", () => (terrain = 1)),
        button("降低", () => (terrain = -1)),
        button("整平", () => (terrain = 2)),
        button("完成", reset),
      );
      mark();
    }),
    button("漫遊", () => enter(0)),
    button("↶ 復原", () => {
      if (park.items.some((o) => o.k === 1 && (o.clock || o.test)))
        return say("運行中，請等待回站再復原");
      if (history.length) {
        park = JSON.parse(history.pop());
        update();
        say("已回到操作前的園區與財務狀態");
      } else say("沒有可復原的建造操作");
    }),
  );
}
let category = "經典";
function catalog() {
  reset();
  show("建造圖鑑", "選擇後點選地面。橙色方塊需要接上入口步道。");
  if (!park.expanded)
    row(
      button("免費擴建至 180 m × 180 m", () => {
        snapshot();
        park.expanded = true;
        update();
        catalog();
      }),
    );
  else
    row(
      button("擴建全景", () => {
        reset();
        focus.set(0, 0, 0);
        dist = 238;
        pitch = 1.24;
        yaw = 0;
      }),
    );
  const tabs = ["經典", "刺激", "家庭", "水上", "沉浸", "商服"];
  for (let i = 0; i < 6; i += 3)
    row(
      ...tabs.slice(i, i + 3).map((z) =>
        button(
          z,
          () => {
            category = z;
            catalog();
          },
          z === category ? "primary" : "",
        ),
      ),
    );
  const ids = types
    .map((_, k) => k)
    .filter((k) => (festivalInfo[k]?.zone ?? "經典") === category);
  for (let i = 0; i < ids.length; i += 2)
    row(
      ...ids.slice(i, i + 2).map((k) => {
        const [name, size, cost] = types[k];
        return button(
          name +
            " $" +
            cost +
            (festivalInfo[k] ? " · " + size + "×" + size : ""),
          () => start(k),
        );
      }),
    );
  panel.scrollTop = 0;
}
function start(k, b = null) {
  reset();
  draft = b
    ? structuredClone(b)
    : make(k, Math.round(focus.x / 4) * 4, Math.round(focus.z / 4) * 4);
  buildPanel();
}
let sketch: Sketch = null,
  seatChoice = 0,
  stableView = true;
function report(b: Building) {
  const f = profile(b.points);
  row(
    "全長 " +
      f.length.toFixed(1) +
      "m · 高差 " +
      f.range.toFixed(1) +
      "m · " +
      f.time.toFixed(1) +
      "秒",
  );
  row(
    "最高 " +
      Math.round(f.maxSpeed * 3.6) +
      " / 平均 " +
      Math.round((f.length / f.time) * 3.6) +
      " km/h · 約 " +
      f.peak.toFixed(2) +
      " G",
  );
  row(
    "恐懼 " +
      f.fear +
      "　低負荷 " +
      f.airtime.toFixed(1) +
      " 秒 · 刺激 " +
      f.thrill +
      "　舒適 " +
      f.comfort +
      "　暈眩 " +
      f.nausea +
      "　吸引 " +
      f.appeal,
  );
  const alerts = new Map<string, number>();
  for (const s of f.samples)
    if (s.warning && !alerts.has(s.warning))
      alerts.set(s.warning, s.segment + 1);
  for (const [msg, i] of alerts) row("第 " + i + " 段 · " + msg);
}
function fitTrack() {
  const e = sketch,
    box = new T.Box3();
  for (const [x, y, z] of !e.closed ? e.plan() : e.nodes)
    box.expandByPoint(new T.Vector3(x, y, z));
  const mid = box.getCenter(new T.Vector3()),
    size = box.getSize(new T.Vector3());
  const vertical = innerWidth <= 560;
  pitch = e.simple || e.manual ? 1.19 : 0.65;
  yaw = e.b.a + (e.simple || e.manual ? 0 : 0.34);
  dist = T.MathUtils.clamp(
    Math.max(
      e.simple || e.manual ? 72 : 38,
      (size.z + 0.45 * size.y + 8) *
        (e.simple || e.manual ? 1 : 0.86) *
        (vertical ? 2.25 : innerHeight < 500 ? 1.94 : 1.66),
      (((size.x + 9) * innerHeight) / innerWidth) *
        (e.simple || e.manual ? 1.25 : 1.7),
    ),
    e.simple || e.manual ? 72 : 38,
    park.expanded ? 360 : 180,
  );
  focus.copy(
    e.world([
      mid.x + (vertical ? 0 : dist * (e.simple || e.manual ? 0.14 : 0.22)),
      mid.y,
      mid.z +
        (vertical ? dist * 0.165 : e.simple || e.manual ? 0 : -dist * 0.07),
    ]),
  );
  camera(0);
  cam.updateMatrixWorld();
}
let customizing = false;
function customize(b: Building) {
  const saved = sketch,
    initial = [b.gates, b.paint];
  saved?.layer.remove();
  sketch = null;
  customizing = true;
  focus
    .set(5, 1, 18)
    .applyAxisAngle(new T.Vector3(0, 1, 0), b.a)
    .add(new T.Vector3(b.x, b.h, b.z));
  yaw = b.a + 0.2;
  pitch = 0.8;
  dist = 32;
  function done() {
    customizing = false;
    sketch = saved;
    if (saved) {
      canvas.after(saved.layer);
      fitTrack();
    }
    buildPanel();
    panel.scrollTop = 0;
  }
  function draw(part = 0) {
    preview();
    show("車站與配色", invalid() || net.missing(b) || "兩側步道已接通");
    row(
      button("復原客製", () => {
        [b.gates, b.paint] = initial;
        draw();
      }),
      button("完成客製", done, "primary"),
    );
    for (const side of [0, 1]) {
      row(
        side ? "出口" : "入口",
        ...gates.map((g, k) =>
          button(
            g.name,
            () => {
              const next = b.gates?.slice() ?? [1, b.exitOffset === -4 ? 0 : 2];
              if (next[1 - side] === k) next[1 - side] = next[side];
              next[side] = k;
              b.gates = next;
              draw(part);
            },
            b.gates?.[side] === k ? "picked" : "",
          ),
        ),
      );
    }
    row(
      ...["原色", "海藍", "莓果"].map((name, i) =>
        button(name, () => {
          b.paint = i ? paints[i].slice() : null;
          draw(part);
        }),
      ),
    );
    row(
      ...["鐵軌", "支柱", "車廂", "月台"].map((name, i) =>
        button(name, () => draw(i), i === part ? "picked" : ""),
      ),
    );
    let queued = false;
    row(
      ...["主色", "副色"].map((name, j) => {
        const input = document.createElement("input"),
          label = document.createElement("label"),
          i = part * 2 + j;
        input.type = "color";
        input.setAttribute("aria-label", name);
        input.style.cssText = "width:68px;height:38px;vertical-align:middle";
        input.value =
          "#" + (b.paint ?? paints[0])[i].toString(16).padStart(6, "0");
        input.oninput = () => {
          b.paint = (b.paint ?? paints[0]).slice();
          b.paint[i] = parseInt(input.value.slice(1), 16);
          if (!queued) {
            queued = true;
            requestAnimationFrame(() => {
              queued = false;
              if (customizing && draft === b) preview();
            });
          }
        };
        label.append(name, input);
        return label;
      }),
    );
  }
  draw();
  panel.scrollTop = 0;
}
function slider(
  name: string,
  value: number,
  min: number,
  max: number,
  unit: string,
  change: (x: number) => void,
) {
  const label = document.createElement("span"),
    r = document.createElement("input");
  r.type = "range";
  r.min = String(min);
  r.max = String(max);
  r.value = String(value);
  r.setAttribute("aria-label", name);
  const show = () => (label.textContent = name + " " + r.value + unit);
  show();
  r.oninput = show;
  r.onchange = () => change(+r.value);
  row(label, r);
}
function studio(b: Building) {
  if (!sketch) {
    const initial = !b.id && !freeTrack(b);
    sketch = new Sketch(b, cam, canvas);
    if (initial) {
      const option = fitting(park, b, types, 0);
      b.points = option.points;
      sketch.note = option.note;
    }
    fitTrack();
  }
  const e = sketch,
    n = e.nodes,
    old = park.items.find((o) => o.id === b.id);
  const scroll = e.top ? 0 : panel.scrollTop;
  e.top = false;
  expires = 0;
  preview();
  marker.visible = false;
  grid.visible = true;
  const msg = invalid(),
    f = e.closed ? profile(n) : null;
  const layout = f && !f.error ? survey(park, b, types) : null;
  const danger = f ? worse(f.risk, layout?.risk) : null;
  const grade = rating(danger);
  e.bad = f
    ? f.bad >= 0
      ? f.bad
      : layout?.error
        ? layout.bad
        : (danger?.index ?? -1)
    : -1;
  const hint = danger
    ? "第 " + (f.samples[danger.index].segment + 1) + " 段 · " + danger.message
    : "";
  const badge = f
    ? grade.label +
      " " +
      grade.score +
      " · 刺激 " +
      f.thrill +
      " · 舒適 " +
      f.comfort
    : "";

  const price = park.free || !e.closed ? 0 : quote(b, old);
  show(
    "星環工坊 · " +
      (old ? "修改" : "建造") +
      (e.closed ? " $" + price : " · " + n.length + "/160 點"),
    [
      e.note,
      msg || (badge && "預估 · " + badge),
      !msg && hint,
      !msg &&
        (net.linked(b) ? "可試車" : "缺步道，仍可試車") +
          " · 餘額 $" +
          (park.free ? "∞" : Math.floor(park.cash - price)),
    ]
      .filter(Boolean)
      .join("<br>"),
  );
  if (danger && !msg)
    panel.querySelector("p").className =
      danger.severity >= 30 ? "danger" : "caution";
  if (!e.simple) {
    const status = panel.querySelector("p");
    if (!e.closed) {
      status.id = "buildState";
      updateWorks();
    } else if (!msg && !danger) status.className = "possible";
  }
  const act = (label: string, fn: () => void) =>
    button(label, () => {
      fn();
      if (sketch) studio(b);
    });
  const toolbar = () =>
    row(
      button("取消", reset),
      act("↶", () => {
        e.undo();
        if (!e.simple) fitTrack();
      }),
      act("↷", () => {
        e.undo(true);
        if (!e.simple) fitTrack();
      }),
      button("確認", commit, "primary"),
    );
  if (e.simple || e.closed) toolbar();
  const tab = (label: string, on: boolean, fn: () => void) =>
    button(
      label,
      () => {
        fn();
        studio(b);
        panel.scrollTop = 0;
      },
      on ? "picked" : "",
    );
  row(
    tab("逐段建造", e.simple, () => {
      e.simple = true;
      e.vertical = false;
      fitTrack();
    }),
    tab("專業編輯", !e.simple, () => {
      e.simple = false;
      e.manual = false;
      fitTrack();
    }),
  );
  if (e.closed) {
    row(
      button("車站與配色", () => customize(b)),
      ...(park.expanded
        ? [
            act("長灣縱走", () => {
              e.load(marathon());
              fitTrack();
            }),
          ]
        : []),
    );
    const i = Math.max(2, Math.min(n.length - 1, e.index)),
      a = n[i];
    if (a) {
      const set = (target: number) =>
        e.change(() => {
          const anchor =
            !e.simple && e.anchor >= 2 && e.anchor < n.length ? e.anchor : i;
          for (let j = Math.min(anchor, i); j <= Math.max(anchor, i); j++) {
            if (target > 0) n[j][4] = 2;
            if (target) n[j][6] = target;
            else n[j].length = 6;
          }
        });
      const actual = f.samples.filter((s) => s.segment === i).at(-1);
      if (!e.simple)
        row(
          Math.round(f.length) +
            " m · " +
            Math.round(f.time) +
            " 秒 · " +
            Math.round(f.maxSpeed * 3.6) +
            " km/h 峰值",
        );
      slider("區段", i + 1, 3, n.length, "", (x) => {
        e.index = x - 1;
        studio(b);
      });
      row(
        "第 " +
          (i + 1) +
          " 段 · " +
          (a[6] < 0 ? "斷軌" : drives[a[4]]) +
          (actual && !(a[6] < 0)
            ? " · 末速 " + Math.round(actual.speed * 3.6) + " km/h"
            : ""),
      );
      row(
        ...[10, 18, 28].map((v, k) =>
          act(["緩推", "標準推進", "強推"][k], () => set(v)),
        ),
      );
      if (!e.simple) {
        slider("推進目標", a[6] > 0 ? a[6] : 18, 8, 32, " m/s", (x) => {
          set(x);
          studio(b);
        });
        if (a[6] < 0) {
          slider("缺口上限", -a[6], 1, 18, " m", (x) => {
            set(-x);
            studio(b);
          });
          const h = f.holes.find((h) => h.i === i);
          row(
            "實際缺口 " +
              (h ? ((h.end - h.start) * f.length).toFixed(1) : 0) +
              " m",
            act("補回鐵軌", () => set(0)),
          );
        } else
          row(
            act("建立斷軌", () => set(-8)),
            "有墜落風險，請先試車",
          );
        if (e.anchor >= 2) row("調整套用到多選區間內各段");
      }
    }
  }
  const templates = () =>
    row(
      ...names.map((name, i) =>
        act(name, () => {
          const option = fitting(park, b, types, i);
          e.load(option.points);
          e.note = option.note;
          fitTrack();
        }),
      ),
    );
  if (e.simple) templates();
  if (!e.simple && !e.closed) {
    row(
      tab("下一段", !e.edit, () => {
        e.edit = false;
        e.manual = false;
        fitTrack();
      }),
      tab("修改已放置", e.edit, () => {
        e.edit = true;
        e.manual = false;
        if (n.length > 2) e.index = Math.max(2, e.index);
      }),
    );
  }
  if (e.simple || (!e.closed && !e.edit && !e.manual)) {
    if (e.closed) {
      row("選模板直接試玩，或從月台開始。橙色提示負荷，紅色可定位。");
      row(
        act("從月台開始", () => {
          e.change(() => {
            b.points = structuredClone(station);
            e.closed = false;
            e.index = 1;
          });
          fitTrack();
        }),
        act("延伸末段", () =>
          e.change(() => {
            e.closed = false;
            e.index = n.length - 1;
          }),
        ),
      );
      row(
        act("平滑全線", () => e.change(() => (b.points = smoothTrack(n)))),
        act("看全線", fitTrack),
      );
    } else {
      function checkPiece(next: number[][]) {
        const problem = pieceError(next);
        if (problem) return problem;
        for (const v of next.slice(n.length)) {
          const p = e.world(v);
          if (
            Math.max(Math.abs(p.x), Math.abs(p.z)) >
              (park.expanded ? 88.3 : 60.3) ||
            (Math.abs(p.x) < 6 && p.z > 48)
          )
            return "超出園界或擋住入口，請縮短或轉向";
        }
        return "";
      }
      row(
        act("放置這段", () => {
          updateWorks(); // Flush any pending slider input before validating this exact piece.
          const next = e.plan(),
            issue = checkPiece(next) || works?.issue;
          if (issue) return say(issue);
          e.change(() => {
            b.points = next;
            e.index = next.length - 1;
          });
          fitTrack();
        }),
        act("自動接軌", () => {
          const points = connect(n);
          if (!points || !validNodes(points))
            return say("請先放置一段並預留接軌空間");
          e.load(points);
          e.top = true;
          fitTrack();
        }),
      );
      if (e.simple)
        row("金色預覽。選模組再放置，自動接軌會補回程、提升鏈或煞車。");
      row(
        ...Object.keys(presets).map((kind: Piece) =>
          button(
            kind,
            () => {
              e.kind = kind;
              e.options = [...presets[kind]];
              fitTrack();
              studio(b);
            },
            e.kind === kind ? "picked" : "",
          ),
        ),
      );
      const tip = document.createElement("span");
      function update() {
        liveWorks();
        const [length, turn] = e.options;
        tip.textContent =
          checkPiece(e.plan()) ||
          (turn
            ? "彎道半徑 " +
              ((length * 180) / Math.PI / Math.abs(turn)).toFixed(1) +
              " m"
            : "直線") +
            " · " +
            drives[e.options[4]];
        e.draw();
      }
      row(tip);
      for (const [j, name] of ["段長", "轉向", "升降", "傾斜"].entries()) {
        const r = document.createElement("input"),
          v = document.createElement("span");
        r.type = "range";
        r.ariaLabel = name;
        r.min = String([4, -360, -12, -55][j]);
        r.max = String([84, 360, 12, 55][j]);
        r.step = String([1, 5, 0.5, 5][j]);
        r.value = String(e.options[j]);
        const label = () =>
          (v.textContent =
            name + " " + r.value + (j === 0 || j === 2 ? "m" : "°"));
        label();
        r.oninput = () => {
          e.options[j] = Number(r.value);
          label();
          update();
        };
        row(v, r);
      }
      row(
        ...drives.map((name, i) =>
          button(
            name,
            () => {
              e.options[4] = i;
              studio(b);
            },
            i === e.options[4] ? "picked" : "",
          ),
        ),
      );
      if (e.options[4] === 2)
        slider("推進目標", e.options[5] ?? 18, 8, 32, " m/s", (x) => {
          e.options[5] = x;
          studio(b);
        });
      row(act("看全線", fitTrack));
      if (!e.simple)
        row(
          act("近看末端", () => {
            focus.copy(e.world(n.at(-1)));
            dist = 26;
            pitch = 0.46;
          }),
          act("節點工具", () => {
            e.edit = true;
            e.manual = true;
            e.top = true;
          }),
        );

      update();
    }
    if (e.bad >= 0)
      row(
        act("定位問題段", () => {
          e.index = Math.max(2, f.samples[e.bad].segment);
          focus.copy(e.world(f.samples[e.bad].p.toArray()));
          dist = 50;
          e.simple = false;
          panel.scrollTop = 0;
        }),
      );
  } else {
    if (e.closed)
      row(
        act("從月台開始", () => {
          e.change(() => {
            b.points = structuredClone(station);
            e.index = 1;
            e.closed = false;
          });
          e.edit = false;
          e.manual = false;
          e.kind = "直行";
          e.options = [...presets.直行];
          e.top = true;
          fitTrack();
        }),
        act("近看選段", () => {
          focus.copy(e.world(e.selected));
          dist = 24;
          pitch = 0.48;
        }),
      );
    row(
      act("從車站畫", () =>
        e.change(() => {
          b.points = structuredClone(station);
          e.closed = false;
          e.index = 1;
          e.manual = true;
          e.edit = true;
          fitTrack();
        }),
      ),
      act(e.closed ? "延伸末端" : "閉合回站", () => {
        if (!e.closed && n.length < 6)
          return say("至少再加 " + (6 - n.length) + " 點");
        e.change(() => {
          e.closed = !e.closed;
          if (!e.closed) {
            e.edit = false;
            e.manual = false;
            fitTrack();
          }
          e.index = n.length - 1;
        });
      }),
    );
    row(
      act("看全線", fitTrack),
      act("平滑", () => {
        if (n.length > 3)
          e.change(() => {
            b.points = smoothTrack(n);
            e.note = "已平滑，可按 ↶ 還原";
          });
      }),
      act("移車站", () => {
        if (!e.closed) return say("請先閉合");
        e.layer.remove();
        sketch = null;
        buildPanel();
        panel.scrollTop = 0;
        return false;
      }),
    );
    row(
      act(e.handles ? "隱藏節點" : "顯示節點", () => (e.handles = !e.handles)),
      e.manual ? "點空地接續，點「回」閉合" : "點鐵軌選取，拖曳金色接點",
    );

    if (e.bad >= 0)
      row(
        act("定位問題段", () => {
          e.index = Math.max(2, f.samples[e.bad].segment);
          focus.copy(e.world(f.samples[e.bad].p.toArray()));
          dist = 50;
        }),
      );
    const p = e.selected,
      i = e.index;
    if (i >= 2) {
      row(
        act(
          e.vertical ? "拖曳高度" : "拖曳平面",
          () => (e.vertical = !e.vertical),
        ),
        act("刪除 " + (i + 1), () => {
          if (n.length <= (e.closed ? 6 : 2))
            return say("請保留月台與最低節點數");
          e.change(() => {
            n.splice(i, 1);
            e.index = Math.min(n.length - 1, Math.max(2, e.index - 1));
          });
        }),
        act("插入", () => {
          if (n.length >= 160) return say("已到 160 點");
          if (!e.closed && i === n.length - 1) return e.extend(0, 0);
          const a = f
            ? f.curve.getPoint((i + 0.5) / n.length).toArray()
            : p.slice(0, 3).map((v, k) => (v + n[i + 1][k]) / 2);
          e.change(() => {
            n.splice(i + 1, 0, [...a, ...p.slice(3)]);
            e.index++;
          });
        }),
      );
      row(
        act("‹", () => (e.index = i > 2 ? i - 1 : n.length - 1)),
        "第 " + (i + 1) + " 段",
        act("›", () => (e.index = i < n.length - 1 ? i + 1 : 2)),
      );
      row(
        act("動力 · " + drives[p[4]], () =>
          e.change(() => (p[4] = (p[4] + 1) % 4)),
        ),
        act(e.advanced ? "基本" : "進階", () => (e.advanced = !e.advanced)),
      );
      const prev = n[i - 1],
        angle = Math.atan2(
          p[1] - prev[1],
          Math.hypot(p[0] - prev[0], p[2] - prev[2]),
        );
      row(
        "入坡 " +
          Math.round((angle * 180) / Math.PI) +
          "° · 方位 " +
          Math.round(
            (Math.atan2(p[0] - prev[0], prev[2] - p[2]) * 180) / Math.PI,
          ) +
          "°",
      );
      function slider(
        label: string,
        j: number,
        min: number,
        max: number,
        step: number,
      ) {
        const r = document.createElement("input"),
          v = document.createElement("span");
        r.type = "range";
        r.min = String(min);
        r.max = String(max);
        r.step = String(step);
        const dx = p[0] - prev[0],
          dz = p[2] - prev[2],
          run = Math.hypot(dx, dz);
        const initial =
          j === 6
            ? (Math.atan2(dx, dz) * 180) / Math.PI
            : j === 7
              ? (angle * 180) / Math.PI
              : j === 8
                ? run
                : p[j];
        r.value = String(initial);
        r.ariaLabel = label;
        const original = e.snapshot();
        v.textContent = label + " " + Number(initial.toFixed(2));
        const apply = () => {
          v.textContent = label + " " + r.value;
          const a = (Number(r.value) * Math.PI) / 180;
          if (j === 8) {
            const heading = Math.atan2(dx, dz);
            p[0] = prev[0] + Number(r.value) * Math.sin(heading);
            p[2] = prev[2] + Number(r.value) * Math.cos(heading);
          } else if (j === 6) {
            p[0] = prev[0] + run * Math.sin(a);
            p[2] = prev[2] + run * Math.cos(a);
          } else if (j === 7)
            p[1] = T.MathUtils.clamp(prev[1] + run * Math.tan(a), 1.5, 42);
          else p[j] = Number(r.value);
          liveWorks();
          e.draw();
        };
        r.oninput = apply;
        r.onchange = () => {
          apply();
          e.record(original);
          studio(b);
        };
        row(v, r);
      }
      if (i > 2)
        row(
          act("入段 · " + drives[prev[4]], () =>
            e.change(() => (prev[4] = (prev[4] + 1) % 4)),
          ),
        );
      slider(
        "水平長度",
        8,
        1,
        Math.max(50, Math.ceil(Math.hypot(p[0] - prev[0], p[2] - prev[2]))),
        0.25,
      );
      slider("高度", 1, 1.5, 42, 0.25);
      row(
        ...["左轉", "右轉"].map((label, j) =>
          act(label, () =>
            e.change(() => {
              const v = new T.Vector3(
                p[0] - prev[0],
                0,
                p[2] - prev[2],
              ).applyAxisAngle(localUp, j ? -0.175 : 0.175);
              p[0] = prev[0] + v.x;
              p[2] = prev[2] + v.z;
            }),
          ),
        ),
        act("抬高", () => e.change(() => (p[1] = Math.min(42, p[1] + 1)))),
        act("降低", () => e.change(() => (p[1] = Math.max(1.5, p[1] - 1)))),
      );
      slider("方向°", 6, -180, 180, 1);
      slider("入坡°", 7, -48, 48, 1);
      slider("側傾°", 3, -55, 55, 1);
      if (e.advanced) {
        slider("東西", 0, -100, 100, 0.25);
        slider("南北", 2, -100, 100, 0.25);

        slider("曲線", 5, 0.15, 0.85, 0.025);
      }
    }
    row(
      ...["直線", "上坡", "下坡"].map((label, j) =>
        act(label, () => e.extend(0, [0, 4, -4][j])),
      ),
    );
    row(
      act("左彎", () => e.extend(-40, 0)),
      act("側傾彎", () => e.extend(-45, 1, -24)),
      act("右彎", () => e.extend(40, 0)),
    );
    if (i >= 2 && (!f || !f.error)) {
      const selected = f?.samples.filter((s) => s.segment === i);
      row(
        act(e.heat ? "關閉熱圖" : "負荷熱圖", () => (e.heat = !e.heat)),
        act(
          e.anchor < 2 ? "多段起點" : "取消多選",
          () => (e.anchor = e.anchor < 2 ? i : -1),
        ),
      );
      if (e.anchor >= 2 && i >= 2 && e.anchor < n.length) {
        const lo = Math.min(e.anchor, i),
          hi = Math.max(e.anchor, i);
        row(
          "第 " + (lo + 1) + " 至 " + (hi + 1) + " 段",
          act("區間平滑", () =>
            e.change(() => {
              const sm = smoothTrack(n);
              b.points = n.map((a, j) => (j >= lo && j <= hi ? sm[j] : a));
            }),
          ),
        );
        row(
          ...drives.map((d, k) =>
            act("全" + d, () =>
              e.change(() => {
                for (let j = lo; j <= hi; j++) n[j][4] = k;
              }),
            ),
          ),
        );
      }
      if (e.heat) row("藍色低負荷，黃色中等，紅色高負荷");
      if (selected?.length)
        row(
          "第 " +
            (i + 1) +
            " 段 · " +
            Math.round(Math.max(...selected.map((s) => s.speed)) * 3.6) +
            " km/h · " +
            Math.max(...selected.map((s) => s.g)).toFixed(2) +
            " G",
        );
      if (f) report(b);
    }
  }
  if (!e.simple) {
    if (!e.closed) toolbar();
    templates();
  }
  const key = trial ? slot + ".flight" : "dreamscape.flight.1";
  try {
    const list = JSON.parse(localStorage.getItem(key) || "[]");
    if (!Array.isArray(list)) throw Error();
    if (f && !f.error)
      row(
        button("保存藍圖", () => {
          const title = prompt("藍圖名稱")?.trim().slice(0, 28);
          if (!title) return;
          try {
            localStorage.setItem(
              key,
              JSON.stringify([
                { title, n },
                ...list.filter((a) => a.title !== title),
              ]),
            );
            studio(b);
            say("藍圖已存到此裝置");
          } catch {
            say("儲存失敗，請檢查裝置空間");
          }
        }),
      );
    for (const a of list)
      if (validNodes(a.n) && typeof a.title === "string")
        row(
          act("套用 · " + a.title, () => {
            e.load(a.n);
            fitTrack();
          }),
        );
  } catch {
    row("此裝置無法讀取藍圖");
  }
  panel.scrollTop = scroll;
  e.draw();
}

function buildPanel() {
  if (sketch) return studio(draft);
  preview();
  mark();
  const b = draft;
  show(
    types[b.k][0] + (b.id ? " · 移動或修改" : " · $" + types[b.k][2]),
    invalid() ||
      (queues(b.k) && !net.linked(b)
        ? net.missing(b) + "，接上橙色格才能營運"
        : "位置可用"),
  );
  row(button("取消", reset), button("確認", commit, "primary"));
  if (festivalInfo[b.k]) {
    const f = facility(b.k);
    row(
      button(
        "配色 · " + ["朱紅", "湖綠", "藤紫", "海藍", "櫻粉"][b.livery],
        () => {
          b.livery = (b.livery + 1) % 5;
          buildPanel();
        },
      ),
    );
    row(
      festivalInfo[b.k].about +
        " · " +
        f.size +
        "×" +
        f.size +
        " 格 · " +
        types[b.k][4] +
        " 人" +
        (f.kind === "ride"
          ? " · 刺激 " +
            f.thrill +
            " / 舒適 " +
            (100 - Math.round(f.load * 0.9 + f.thrill * 0.32)) +
            " / 暈眩 " +
            f.load
          : ""),
    );
  }
  if (b.k === 1)
    row(
      button(
        "自由軌道工坊",
        () => {
          panel.scrollTop = 0;
          studio(b);
        },
        "primary",
      ),
    );
  if (b.k)
    row(
      button("轉向 ↻", () => {
        b.a = (b.a + Math.PI / 2) % (Math.PI * 2);
        buildPanel();
      }),
      button("高度 " + b.h, () => {
        b.h = (b.h + 0.25) % 1;
        buildPanel();
      }),
      button(snap ? "格線" : "自由", () => {
        snap = !snap;
        buildPanel();
      }),
    );
  if (freeTrack(b)) row(button("車站與配色", () => customize(b)));
  if (!b.gates && isRide(b.k) && ![20, 30].includes(b.k))
    row(
      button(
        "出口 · " +
          (b.exitOffset === 4
            ? "右側"
            : b.exitOffset === -4
              ? "左側"
              : "共用步道"),
        () => {
          b.exitOffset = b.exitOffset === 4 ? -4 : b.exitOffset === -4 ? 0 : 4;
          buildPanel();
        },
      ),
    );
  if (b.k === 1) {
    if (freeTrack(b)) {
      row(
        "修改費 $" +
          (park.free
            ? 0
            : quote(
                b,
                park.items.find((o) => o.id === b.id),
              )),
      );
      return;
    }
    row(
      button(editing ? "收合軌道" : "編輯軌道", () => {
        editing = !editing;
        buildPanel();
      }),
    );
    if (editing) {
      point = Math.min(point, b.points.length - 1);
      let p = b.points[point];
      row(
        button("‹", () => {
          point = point <= 2 ? b.points.length - 1 : point - 1;
          buildPanel();
        }),
        button("節點 " + (point + 1) + " / " + b.points.length, () =>
          say("首兩點固定於月台"),
        ),
        button("›", () => {
          point = point >= b.points.length - 1 ? 2 : point + 1;
          buildPanel();
        }),
      );
      row(
        button("插入節點", () => {
          if (!splitSegment(b, point)) return say("最多 20 個節點");
          point++;
          buildPanel();
        }),
        button("移除節點", () => {
          if (b.points.length <= 6) return say("至少需要 6 個節點");
          b.points.splice(point, 1);
          buildPanel();
        }),
      );
      const profile = rail(b.points, b.bend);
      if (!profile.error)
        row(
          "最高 " +
            Math.round(profile.maxSpeed * 3.6) +
            " km/h　全程 " +
            profile.time.toFixed(1) +
            " 秒",
        );
      for (let [i, label] of ["東西", "高度", "南北", "彎曲"].entries()) {
        let adjust = (sign) => {
          if (i === 3)
            b.bend = Math.min(0.85, Math.max(0.25, b.bend + sign * 0.05));
          else p[i] = Math.round((p[i] + sign) * 10) / 10;
          let scroll = panel.scrollTop;
          buildPanel();
          panel.scrollTop = scroll;
        };
        row(
          button("−", () => adjust(-1)),
          label + " " + (i === 3 ? b.bend.toFixed(2) : p[i] + "m"),
          button("＋", () => adjust(1)),
        );
      }
      let a = b.points[point - 1];
      row(
        "入坡 " +
          Math.round(
            (Math.atan2(p[1] - a[1], Math.hypot(p[0] - a[0], p[2] - a[2])) *
              180) /
              Math.PI,
          ) +
          "°",
      );
      ball(ghost, 0xff1830, ...(p as [number, number, number]), 0.98);
    }
  }
}
// Reject only edits that would take away occupied ground or isolate a live exit.
function strandsVisitors(tile: Building, replacement?: Building) {
  if (tile.k || !park.people.length) return false;
  const items = park.items.filter((o) => o !== tile);
  if (replacement) items.push(replacement);
  const after = roads({ ...park, items });
  return park.people.some((p) => {
    if (p.state !== "ride") return !after.reach.has(key(p.x, p.z));
    const ride = items.find((o) => o.id === p.target);
    return ride && !after.connected(ride, true);
  });
}
function commit() {
  if (
    draft.id &&
    park.items.some((o) => o.id === draft.id && (o.clock || o.test || o.fix))
  )
    return say("請等待本輪結束");
  if (invalid()) return say(invalid());
  const b = draft;
  const oldRide = park.items.find((o) => o.id === b.id);
  if (oldRide && strandsVisitors(oldRide, b))
    return say("請先保留遊客通往出口的步道");
  if (freeTrack(b)) {
    configure(park, b);
    b.tested = b.accepted = b.pending = false;
    b.lastIncident = null;
    b.trialReport = "";
    b.peakLoad = 0;
  }
  snapshot();
  if (freeTrack(b) && !park.free) pay(quote(b, oldRide));
  if (b.id) {
    let old = park.items.find((o) => o.id === b.id);
    b.age = old.age;
    b.earned = old.earned;
  }
  if (!b.id) {
    if (!freeTrack(b)) pay(types[b.k][2]);
    b.id = park.next++;
    park.items.push(b);
  } else park.items[park.items.findIndex((o) => o.id === b.id)] = b;
  if (b.k === 1) {
    b.reactions = b.sentiment = 0;
    b.batch = 0;
    b.test = 0;
    b.ready = false;
    b.cycle = rail(b.points, b.bend).time;
  }
  reroute();
  update(b.k === 0);
  if (b.k === 0) {
    start(0);
    say("已鋪設，點下一格或取消");
  } else inspect(b);
}
function reroute() {
  for (const p of park.people) {
    if (p.state === "walk") p.flow = 0;
    if (
      p.target &&
      p.state !== "ride" &&
      !park.items.some((b) => b.id === p.target)
    )
      p.state = "choose";
  }
}
function inspect(b) {
  reset();
  selected = b.id;
  mark();
  show(types[b.k][0], '<span id="status"></span>');
  if (freeTrack(b)) {
    const h = b.hazard,
      g = rating(h);
    row(
      "預估 · " +
        g.label +
        " · 安全度 " +
        g.score +
        "　刺激 " +
        profile(b.points).thrill +
        "　舒適 " +
        profile(b.points).comfort,
    );
    if (h)
      row(
        "第 " +
          (profile(b.points).samples[h.index].segment + 1) +
          " 段 · " +
          h.message,
      );
    row(Object.assign(document.createElement("span"), { id: "eventReport" }));
    if (needsConsent(b))
      row(
        button("風險營運", () => {
          if (!b.tested || b.test || b.fix || b.clock || b.age >= 180)
            return say("請先完成假人試車與必要維修");
          if (b.accepted) return say("已承擔此設計風險");
          show(
            "確認冒險載客？",
            h.message +
              "。可能發生" +
              h.kind +
              "、乘客受傷、賠償、停運與聲望損失。",
          );
          row(
            button("暫不開放", () => inspect(b)),
            button(
              "承擔風險並開放",
              () => {
                approveRisk(b);
                inspect(b);
              },
              "primary",
            ),
          );
        }),
      );
    row(
      button("觀察列車", () => {
        following = b.id;
        dist = 13;
        pitch = 0.42;
        panel.hidden = true;
        say("跟拍中 · 拖曳可離開");
      }),
      button("車上視角", () => {
        if (b.clock || b.test) enter(b.id);
        else say("請在試車或運行時查看");
      }),
    );
  }
  if (queues(b.k)) {
    row(
      button("−", () => (b.price = Math.max(0, b.price - 1))),
      "票價 / 售價",
      button("＋", () => b.price++),
    );
    if (b.k === 1) {
      const trial = (ride: boolean) => {
        if (b.clock || b.fix || b.age >= 180)
          return say("請等待本輪結束或完成維修");
        if (!b.test) {
          if (!startTrial(b)) return;
          speed = 1;
          for (const p of park.people)
            if (p.target === b.id && p.state !== "ride") {
              p.state = "choose";
              p.target = 0;
            }
        }
        if (ride) enter(b.id);
      };
      row(
        button("開始試車", () => trial(false)),
        button("親乘試車", () => trial(true), "primary"),
      );
      row(
        button(["前排", "中排", "後排"][seatChoice], () => {
          seatChoice = (seatChoice + 1) % 3;
          inspect(b);
        }),
        button(stableView ? "舒適視角" : "原始視角", () => {
          stableView = !stableView;
          inspect(b);
        }),
      );
    }
    if (isRide(b.k))
      row(
        button(
          "搭乘",
          () => {
            const blocked = board(park, net, b);
            if (blocked) return say(blocked);
            enter(b.id);
          },
          "primary",
        ),
      );
    row(
      button("派工維修 $60", () => {
        if (b.clock || b.test) return say("請等待本輪結束");
        if (!b.fix && pay(60)) b.fix = 8;
      }),
    );
  }
  if (freeTrack(b)) {
    report(b);
    row(
      button("查看分段診斷", () => {
        if (b.clock || b.test || b.fix) return say("請先等候回站");
        start(b.k, b);
        studio(draft);
      }),
    );
  }
  if (b.x || b.z !== 48)
    row(
      button(b.k === 1 ? "移動 / 編軌" : "移動", () => {
        if (b.clock || b.test || b.fix) return say("請等待本輪結束");
        start(b.k, b);
      }),
      button("拆除", () => {
        if (b.clock || b.test) return say("請等待本輪結束");
        if (strandsVisitors(b)) return say("請先保留遊客通往出口的步道");
        snapshot();
        park.items = park.items.filter((o) => o !== b);
        reroute();
        update(b.k === 0);
      }),
    );
  row(button("關閉", reset));
}
function enter(id) {
  reset();
  riding = id;
  headPitch = headLift = headRoll = 0;

  paused = speed;
  speed = 1;
  mode = id ? "乘坐" : "漫遊";
  pos.set(0, 1.72, 59);
  // Face the open side of each seat. Only the initial head turn changes.
  const ride = park.items.find((b) => b.id === id)?.k;
  // Look between the two stays, above the high seat backs.
  look = ride === 4 ? 1.12 : ride === 5 ? -0.67 : ride === 6 ? -0.18 : 0;
  tilt = ride === 2 ? -0.15 : ride === 5 ? -0.08 : ride === 6 ? 0.085 : 0;
  if (festivalInfo[ride]) {
    const view = seatView(ride);
    tilt = view.pitch;
    look = view.yaw;
  }
  $("#pad").hidden = !!id;
  dock();
  hud();
}
function validate(s) {
  if (
    s?.version !== 1 ||
    !Array.isArray(s.items) ||
    !Array.isArray(s.people) ||
    s.people.length > 155 ||
    s.items.length > 2200 ||
    !s.land ||
    !Number.isFinite(s.cash) ||
    !s.items.some((b) => !b.k && b.x === 0 && b.z === 48)
  )
    throw Error();
  if (
    !Number.isSafeInteger(s.next) ||
    ![s.time, s.staff, s.income, s.cost].every(Number.isFinite) ||
    typeof s.open !== "boolean" ||
    typeof s.free !== "boolean" ||
    Object.keys(s.land).length > (s.expanded ? 2025 : 961) ||
    Object.entries(s.land).some(
      ([k, v]) =>
        !/^[-]?\d+,[-]?\d+$/.test(k) ||
        k.split(",").some((c) => Math.abs(+c) > (s.expanded ? 22 : 15)) ||
        !Number.isFinite(v) ||
        Number(v) < -2 ||
        Number(v) > 4,
    )
  )
    throw Error();
  s.expanded ??= false;
  if (typeof s.expanded !== "boolean") throw Error();
  s.reputation ??= 100;
  if (!Number.isFinite(s.reputation) || s.reputation < 0 || s.reputation > 100)
    throw Error();
  for (const b of s.items) {
    if (!freeTrack(b)) {
      if (b.incident || b.hazard || b.pending) throw Error();
      continue;
    }
    if (freeTrack(b)) {
      if (
        !validNodes(b.points) ||
        !Number.isFinite(b.bend) ||
        (b.test && b.clock) ||
        typeof b.ready !== "boolean" ||
        (b.test && b.ready) ||
        !Number.isFinite(b.a) ||
        !Number.isFinite(b.h) ||
        !Number.isFinite(b.x) ||
        !Number.isFinite(b.z)
      )
        throw Error();
      b.landings ??= 0;
      if (!Number.isSafeInteger(b.landings) || b.landings < 0) throw Error();
      b.piers = [];
      b.reactions ??= 0;
      b.sentiment ??= 0;
      if (
        !Number.isSafeInteger(b.reactions) ||
        b.reactions < 0 ||
        !Number.isFinite(b.sentiment)
      )
        throw Error();
    }
  }
  for (const b of s.items)
    if (freeTrack(b)) {
      resumeTrack(s, b);
      for (const key of ["accepted", "tested", "pending"]) {
        b[key] ??= false;
        if (typeof b[key] !== "boolean") throw Error();
      }
      if (
        b.strain !== undefined &&
        (!Number.isFinite(b.strain) || b.strain < 0)
      )
        throw Error();
      if (
        b.trialReport !== undefined &&
        (typeof b.trialReport !== "string" || b.trialReport.length > 512)
      )
        throw Error();
      for (const e of [b.incident, b.lastIncident])
        if (e) {
          if (
            e.loads &&
            (!Array.isArray(e.loads) ||
              e.loads.length !== 8 ||
              !e.loads.every(Number.isFinite))
          )
            throw Error();
          if (
            e.frames &&
            (!Array.isArray(e.frames) ||
              e.frames.length > 26 ||
              !e.frames.every(
                (frame) =>
                  Array.isArray(frame) &&
                  frame.length === 20 &&
                  frame.every(
                    (v) =>
                      v.p.length === 3 &&
                      v.q.length === 4 &&
                      v.p.every(Number.isFinite) &&
                      v.q.every(Number.isFinite),
                  ),
              ))
          )
            throw Error();
        }
      if (b.incident) {
        const e = b.incident;
        if (
          !Number.isFinite(e.elapsed) ||
          e.elapsed < 0 ||
          e.elapsed > 180 ||
          e.trial !== !!b.test ||
          (!e.trial && !b.clock) ||
          !Number.isFinite(e.loss) ||
          !Number.isFinite(e.injured) ||
          b.ready ||
          b.fix
        )
          throw Error();
      }
      if (b.pending && (!b.clock || !b.hazard)) throw Error();
      if (!permission(b) && !b.clock) b.ready = false;
    }
  let ids = new Set();
  for (let b of s.items) {
    if (!validOptions(b) || ((b.paint || b.gates) && !freeTrack(b)))
      throw Error();
    if (
      festivalInfo[b.k] &&
      (!Number.isInteger(b.livery) || b.livery < 0 || b.livery > 4)
    )
      throw Error();
    if (
      b.aisle !== undefined &&
      (typeof b.aisle !== "boolean" || !hasAisle(b.k))
    )
      throw Error();
    if (b.k === 30 && typeof b.reverseCable !== "boolean") throw Error();
    if (b.exitOffset === undefined) b.exitOffset = 0;
    if (![0, 4, -4].includes(b.exitOffset) || (b.exitOffset && !isRide(b.k)))
      throw Error();
    if (
      !Number.isSafeInteger(b.id) ||
      b.id < 1 ||
      b.id >= s.next ||
      !Number.isInteger(b.k) ||
      !types[b.k] ||
      ids.has(b.id) ||
      ![
        b.x,
        b.z,
        b.a,
        b.h,
        b.id,
        b.price,
        b.age,
        b.clock,
        b.test,
        b.cycle,
        b.earned,
        b.fix,
      ].every(Number.isFinite) ||
      conflict(s, b, true) ||
      (b.k === 1 &&
        (!trackShape(b.points, b.bend) || rail(b.points, b.bend).error))
    )
      throw Error();
    b.batch ??= 0;
    if (b.k === 5) b.paired = b.paired === true;
    if (
      !Number.isInteger(b.batch) ||
      b.batch < 0 ||
      b.batch > (isRide(b.k) ? (types[b.k][4] ?? 0) : 0) ||
      b.clock < 0 ||
      b.clock > span(b) ||
      (b.batch && !b.clock)
    )
      throw Error();
    if (b.k === 1) {
      if (b.cycle <= 0 || b.clock < 0 || b.test < 0 || b.test > b.cycle)
        throw Error();
      const next = rail(b.points, b.bend).time;
      b.test = (b.test / b.cycle) * next;
      b.clock = (b.clock / span(b)) * span({ ...b, cycle: next });
      b.cycle = next;
    }
    ids.add(b.id);
  }
  const uids = s.people.map((p) => p.uid).filter((x) => x != null);
  if (
    new Set(uids).size !== uids.length ||
    (uids.length &&
      (!Number.isSafeInteger(s.nextGuest) || s.nextGuest <= Math.max(...uids)))
  )
    throw Error();
  const occupied = new Set();
  for (const [i, p] of s.people.entries()) {
    if (p.state === "ride") {
      const building = s.items.find((b) => b.id === p.target);
      if (!building?.clock || !types[building.k][4]) throw Error();
      if (p.seat === undefined) {
        p.seat = 0;
        while (occupied.has(p.target + "/" + p.seat)) p.seat++;
      }
      const slot = p.target + "/" + p.seat;
      if (
        !Number.isInteger(p.seat) ||
        p.seat < 0 ||
        p.seat >= (building.batch || types[building.k][4]) ||
        occupied.has(slot)
      )
        throw Error();
      occupied.add(slot);
    }
    if (p.uid != null) {
      if (
        !Number.isSafeInteger(p.uid) ||
        p.uid < 1 ||
        [
          p.party,
          p.odometer,
          p.stride,
          p.motion,
          p.fromYaw,
          p.focusId,
          p.waste,
          p.purchases,
          p.viewAfter,
          p.recheck,
          p.reunions,
          p.views,
        ].some((x) => x != null && !Number.isFinite(x)) ||
        (p.edge != null &&
          (!Array.isArray(p.edge) ||
            p.edge.length !== 2 ||
            !p.edge.every(Number.isFinite) ||
            !p.focusId)) ||
        ![
          p.thirst,
          p.bladder,
          p.sick,
          p.pace,
          p.tolerance,
          p.pause,
          p.entered,
          p.cool,
        ].every(Number.isFinite) ||
        p.pace <= 0 ||
        p.pace > 4 ||
        !p.memory ||
        typeof p.memory !== "object" ||
        !Object.values(p.memory).every(Number.isFinite) ||
        !Number.isInteger(p.style) ||
        p.style < 0 ||
        p.style > 3
      )
        throw Error();
    }
    if (
      p.order != null &&
      (p.state !== "ride" ||
        !isService(s.items.find((o) => o.id === p.target)?.k) ||
        !Number.isFinite(p.order) ||
        p.order < 0 ||
        p.order > p.money)
    )
      throw Error();
    p.outfit ??= i % 5;
    if (!Number.isInteger(p.outfit) || p.outfit < 0 || p.outfit >= 5)
      throw Error();
    if (
      ![
        p.x,
        p.z,
        p.money,
        p.tired,
        p.happy,
        p.hunger,
        p.lane,
        p.visits,
        p.wait,
      ].every(Number.isFinite) ||
      !["walk", "choose", "ride", "queue"].includes(p.state) ||
      (p.state === "walk" &&
        (!Array.isArray(p.path) ||
          !p.path.length ||
          p.path.some(
            (v) =>
              !Array.isArray(v) || v.length !== 2 || !v.every(Number.isFinite),
          )))
    )
      throw Error();
  }
  return s;
}
function load(str) {
  try {
    let next = validate(JSON.parse(str));
    park = next;
    history = [];
    update();
    say("園區已載入");
  } catch {
    say("無法載入，請檢查存檔版本與內容");
  }
}
// Only fetch a bundled, allowlisted save on explicit trial links.
const trials = new Map([
  ["52", new URL("./docs/crowd-scenes/park52.json", import.meta.url)],
  ["100", new URL("./docs/crowd-scenes/park100.json", import.meta.url)],
  ["155", new URL("./docs/crowd-scenes/park155.json", import.meta.url)],
  ["all24", new URL("./docs/crowd-scenes/all24.json", import.meta.url)],
  ["mixed", new URL("./docs/evidence/v060/mixed.json", import.meta.url)],
]);
const requested = new URLSearchParams(location.search).get("trial");
const trial = trials.has(requested) ? requested : null;
const trialLabel = trial === "all24" ? "全 24 種" : trial === "mixed" ? "混合園區" : trial + " 人園區";
const slot = trial ? "dreamscape.trial." + trial : "dreamscape.v1";
let measuringTrial = false;
const bench = meter();
let firstFrameMs = 0;
function performancePanel() {
  const r = bench.result;
  show(
    trial ? "試玩量測 · " + trialLabel : "本機效能",
    r
      ? "平均 " +
          r.fps +
          " FPS　P95 " +
          r.p95Ms +
          " ms<br>遊客 " +
          r.minGuests +
          "–" +
          r.maxGuests +
          " 人 · " +
          r.frames +
          " 幀<br>" +
          r.width +
          " × " +
          r.height +
          " · " +
          r.quality +
          " · " +
          r.speed +
          "×<br>" +
          "模擬 " + r.simMeanMs + " · 提交 " + r.submitMeanMs + " ms／幀" +
          (trial ? "" : r.minGuests < 100 ? "<br>未全程達到百人。" : "<br>全程至少百人。")
      : "量測 15 秒。百人測試請先開啟示範園，等遊客達到 100 人後以正常速度開始。過程中請維持同一畫質與視窗大小。",
  );
  if (r)
    row(
      button("下載數據 JSON", () => {
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob([JSON.stringify(r, null, 2)], { type: "application/json" }),
        );
        a.download = "Dreamscape-metrics.json";
        a.click();
        setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      }),
    );
  row(
    button(bench.active ? "停止量測" : "開始量測", () => {
      measuringTrial = false;
      if (bench.active) bench.cancel();
      else {
        if (!speed) return say("請先解除暫停");
        bench.begin();
      }
      reset();
    }),
    button("關閉", reset),
  );
}
document.addEventListener("visibilitychange", () => {
  if (document.hidden && bench.active) {
    bench.cancel();
    measuringTrial = false;
    say("已離開前景，量測取消");
  }
});
function menu() {
  reset();
  show(
    "夢境樂園 · 0.6.23",
    (trial ? "試玩 · " + trialLabel + " · 存檔與個人園區分開。<br>" : "") +
    "拖曳平移，雙指縮放與旋轉，右鍵拖曳調整視角。漫遊用 WASD 或左側搖桿。開新園前請先存檔。" +
      (low && devicePixelRatio > 1 && innerWidth * innerHeight < 600000
        ? "遠景清晰只在管理畫面拉遠時生效，可能增加耗電。"
        : ""),
  );
  row(
    button("存檔", () => {
      try {
        if (localStorage[slot])
          localStorage[slot + ".bak"] = localStorage[slot];
        localStorage[slot] = JSON.stringify(park);
        say("已儲存至本機");
      } catch {
        say("無法寫入，請匯出備份");
      }
    }),
    button("讀檔", () => load(localStorage[slot])),
    button("上次備份", () => load(localStorage[slot + ".bak"])),
  );
  row(
    button("匯出 JSON", () => {
      let a = document.createElement("a");
      a.href = URL.createObjectURL(new Blob([JSON.stringify(park)]));
      a.download = "Dreamscape.json";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    }),
    button("匯入", () => $("#file").click()),
  );
  row(
    ...["示範園", "經營新局", "沙盒新局"].map((t, i) =>
      button(t, () => {
        show("建立" + t, "將替換目前畫面，保留本機存檔。");
        row(
          button("取消", menu),
          button(
            "建立",
            () => {
              park = fresh(i === 0, i === 2);
              history = [];
              focus.set(0, 0, i ? 31 : 2);
              dist = i ? 60 : 104;
              speed = 1;
              update();
            },
            "primary",
          ),
        );
      }),
    ),
  );
  row(
    button(low ? "畫質 · 省電" : "畫質 · 高", () => {
      low = !low;
      resize();
      menu();
    }),
    ...(low && devicePixelRatio > 1 && innerWidth * innerHeight < 600000
      ? [
          button(clearDistance ? "遠景 · 清晰" : "遠景 · 標準", () => {
            clearDistance = !clearDistance;
            resize();
            menu();
          }),
        ]
      : []),
    button("靈敏 " + sense, () => {
      sense = sense === 1.5 ? 0.5 : sense + 0.5;
      menu();
    }),
  );
  row(
    button("本機效能", performancePanel),
    button("回到全景", () => {
      focus.set(0, 0, 2);
      dist = 104;
      pitch = 0.61;
      yaw = -0.32;
      reset();
    }),
    button("關閉", reset),
  );
}
$("#file").onchange = async (e) => {
  let input = e.target as HTMLInputElement;
  if (input.files[0]) load(await input.files[0].text());
  input.value = "";
};
$("#menu").onclick = () => (mode === "管理" ? menu() : say("請先返回管理"));
$("#open").onclick = () => (park.open = !park.open);
$("#speed").onclick = () => (speed = { 0: 1, 1: 2, 2: 4, 4: 0 }[speed]);
$("#sun").onclick = () => {
  phase = (phase + 1) % 3;
  light();
};
$("#stats").onclick = () => {
  if (mode !== "管理") return;
  reset();
  show("財務與人力", '<span id="finance"></span>');
  row(
    button("減員", () => (park.staff = Math.max(1, park.staff - 1))),
    button("聘維修員", () => park.staff++),
  );
  row(button("關閉", reset));
};
function hud() {
  if (selectedGuest && $("#guestInfo"))
    $("#guestInfo").textContent = park.people.includes(selectedGuest)
      ? describe(selectedGuest)
      : "已離園";
  if (sound)
    train.volume =
      mode === "乘坐" &&
      speed > 0 &&
      park.items.some(
        (b) => b.id === riding && stage(b) === "運轉中" && b.k === 1,
      )
        ? 0.55
        : 0;
  let b = current(),
    n = park.people.length,
    q = park.people.filter((p) => p.state === "queue").length,
    stars = n
      ? (park.people.reduce((a, p) => a + p.happy, 0) / n / 20).toFixed(1)
      : "—";
  $("#stats").textContent =
    (park.free ? "∞" : "$" + Math.floor(park.cash)) +
    "　♟ " +
    n +
    "　★ " +
    stars;
  $("#open").textContent = park.open ? "營業中" : "已閉園";
  $("#speed").textContent = speed ? speed + "×" : "Ⅱ";
  $("#hint").textContent = bench.active
    ? bench.caption
    : performance.now() < expires
      ? message
      : mode !== "管理"
        ? mode === "乘坐" &&
          !park.items.some((o) => o.id === riding && (o.clock || o.test))
          ? "已到站 · 可返回管理"
          : mode + " · 拖曳轉頭"
        : draft
          ? sketch
            ? sketch.simple
              ? "逐段建造 · 雙指縮放與旋轉"
              : works?.issue
                ? "不可放置 · " + works.issue
                : works?.warning
                  ? "注意 · " + works.warning
                  : sketch.closed
                    ? "點鐵軌修改 · 雙指旋轉縮放"
                    : "青色可放置 · 點實軌修改"
            : "點地面定位，再按確認"
          : !park.open
            ? "從大門步道接到設施入口，點「已閉園」開園"
            : "晴灣島　·　" + q + " 人排隊　·　點選設施查看";
  if (mode === "乘坐" && !bench.active) {
    const vehicle = park.items.find((o) => o.id === riding);
    if (vehicle && freeTrack(vehicle) && (vehicle.test || vehicle.clock)) {
      const f = profile(vehicle.points),
        t = ridePhase(vehicle, acc);
      const sample =
        f.samples[Math.floor(f.at(t) * f.samples.length) % f.samples.length];
      $("#hint").textContent =
        (vehicle.test ? "試車" : "乘坐") +
        " · " +
        Math.round(sample.speed * 3.6) +
        " km/h · " +
        sample.g.toFixed(2) +
        " G · 第 " +
        (sample.segment + 1) +
        " 段";
    }
  }
  const event = park.items.find(
    (o) => o.incident && (mode !== "乘坐" || o.id === riding),
  )?.incident;
  if (event)
    $("#hint").textContent =
      (event.trial
        ? "假人試車"
        : event.reason === "斷軌飛行" && event.stopped == null
          ? "營運中"
          : "停運") +
      " · 第 " +
      event.segment +
      " 段 " +
      (event.reason === "斷軌飛行" ? "斷軌飛行" : event.kind) +
      (event.stopped != null
        ? " · 已停止"
        : event.hit != null
          ? " · 碰撞中"
          : "");
  if (mode === "乘坐") {
    const car = park.items.find((o) => o.id === riding);
    if (car?.trialReport && !car.clock && !car.test) {
      $("#hint").textContent = car.trialReport;
      if (car.lastIncident?.trial && panel.hidden) {
        show("假人試車報告", "遊戲模擬 · 非工程認證");
        row(car.trialReport);
        row(
          button("重試", () => {
            if (startTrial(car)) panel.hidden = true;
          }),
          button("返回設施", () => {
            mode = "管理";
            speed = paused;
            inspect(car);
          }),
        );
      }
    }
  }
  if (b && $("#eventReport")) {
    const ev = b.lastIncident;
    $("#eventReport").textContent =
      (b.test ? "假人試車中 · " : b.trialReport ? b.trialReport + " · " : "") +
      (ev && !ev.trial
        ? (ev.trial ? "試車" : "事故") +
          " · " +
          ev.kind +
          "　受傷 " +
          ev.injured +
          " 人　賠償 $" +
          ev.loss +
          "　"
        : "") +
      "聲望 " +
      Math.round(park.reputation ?? 100);
  }
  if ($("#finance"))
    $("#finance").textContent =
      "收入 $" +
      park.income +
      "　支出 $" +
      Math.ceil(park.cost) +
      "　淨額 $" +
      Math.floor(park.income - park.cost) +
      "　維修員 " +
      park.staff +
      " 人，每人每秒 $0.36　待修 " +
      park.items.filter((o) => o.age >= 180).length;

  if (b && $("#status"))
    $("#status").textContent = queues(b.k)
      ? (!net.linked(b)
          ? net.missing(b)
          : b.fix
            ? "維修中 " + Math.ceil(b.fix)
            : b.age >= 180
              ? "故障"
              : b.test
                ? "試車 " + Math.ceil(b.test)
                : !b.ready
                  ? b.tested && needsConsent(b)
                    ? "待確認風險"
                    : "待試車"
                  : b.clock
                    ? stage(b) + " · " + Math.ceil(b.clock) + " 秒"
                    : park.open
                      ? "候客"
                      : "休園") +
        "　$" +
        b.price +
        "　容量 " +
        types[b.k][4] +
        "　排隊 " +
        park.people.filter((p) => p.target === b.id && p.state === "queue")
          .length +
        "　已購票乘客 " +
        park.people.filter((p) => p.target === b.id && p.state === "ride")
          .length +
        "　收入 $" +
        b.earned +
        (freeTrack(b) && b.reactions
          ? " · " +
            b.reactions +
            "人滿意加成 " +
            (b.sentiment / b.reactions).toFixed(1)
          : "") +
        "　耗損 " +
        Math.floor(b.age / 1.8) +
        "%"
      : edgeAction(b.k) === "toss"
        ? "已回收 " + (b.recycled || 0) + " 件"
        : "位置 " + b.x + " / " + b.z;
}
const pointers = new Map(),
  ray = new T.Raycaster(),
  keys = new Set(),
  stick = new T.Vector2();
function tap(x, z) {
  if (customizing) return;
  if (terrain) {
    x = Math.round(x / 4) * 4;
    z = Math.round(z / 4) * 4;
    if (
      Math.max(Math.abs(x), Math.abs(z)) > (park.expanded ? 88 : 60) ||
      park.items.some((b) =>
        freeTrack(b)
          ? obstructs(b, { ...b, x, z, k: 1 }, 6)
          : Math.hypot(b.x - x, b.z - z) < types[b.k][1] * 2.84 + 6,
      )
    )
      return say("太靠近建物或邊界");
    snapshot();
    park.land[key(x, z)] =
      terrain === 2
        ? 0
        : T.MathUtils.clamp((park.land[key(x, z)] || 0) + terrain, -2, 4);
    landscape();
    return;
  }
  if (draft) {
    let d = snap || !draft.k ? 4 : 0.5;
    draft.x = Math.round(x / d) * d;
    draft.z = Math.round(z / d) * d;
    buildPanel();
    return;
  }
  let b = park.items.find(
    (o) => Math.max(Math.abs(o.x - x), Math.abs(o.z - z)) <= types[o.k][1] * 2,
  );
  if (b) inspect(b);
  else reset();
}
canvas.oncontextmenu = (e) => e.preventDefault();
// Touch selection runs on pointerup. Suppress the compatibility click
// that would otherwise land on a newly opened panel under the finger.
canvas.addEventListener("touchend", (e) => e.preventDefault(), {
  passive: false,
});
canvas.onpointerdown = (e) => {
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, m: 0 });
  if (sketch) {
    if (pointers.size === 1) sketch.down(e);
    else sketch.release(true);
  }
  if (pointers.size > 1) for (let p of pointers.values()) p.m = 99;
};
canvas.onpointermove = (e) => {
  let p = pointers.get(e.pointerId);
  if (!p) return;
  let dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.m += Math.hypot(dx, dy);
  if (sketch?.drag?.id === e.pointerId) {
    if (p.m > 5) {
      sketch.move(e.clientX, e.clientY);
      liveWorks();
    }
    return;
  }
  if (mode !== "管理") {
    look -= dx * 0.005 * sense;
    tilt = T.MathUtils.clamp(tilt - dy * 0.005 * sense, -1.25, 1.25);
  } else if (pointers.size === 2) {
    let q = [...pointers.values()].find((o) => o !== p),
      a = p.x - q.x,
      b = p.y - q.y;
    dist = T.MathUtils.clamp(
      (dist * Math.hypot(a, b)) / Math.max(1, Math.hypot(a + dx, b + dy)),
      10,
      park.expanded ? 360 : 180,
    );
    yaw += Math.atan2(b + dy, a + dx) - Math.atan2(b, a);
    pitch = T.MathUtils.clamp(pitch + dy * 0.003, 0.15, 1.52);
  } else if (e.buttons === 2 || e.shiftKey) {
    yaw -= dx * 0.007 * sense;
    pitch = T.MathUtils.clamp(pitch + dy * 0.006, 0.15, 1.52);
  } else {
    following = 0;
    let f = dist / innerHeight;
    focus.x -= f * (dx * Math.cos(yaw) + dy * Math.sin(yaw));
    focus.z -= f * (-dx * Math.sin(yaw) + dy * Math.cos(yaw));
    const edge = park.expanded ? 90 : 62;
    focus.clampScalar(-edge, edge);
  }
  p.x = e.clientX;
  p.y = e.clientY;
};
canvas.onpointercancel = (e) => {
  pointers.delete(e.pointerId);
  sketch?.release(true);
  liveWorks();
};
canvas.onpointerup = (e) => {
  let p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (sketch && p) {
    if (sketch.drag) {
      if (!sketch.manual) {
        sketch.edit = true;
        sketch.top = true;
      }
      sketch.release();
      studio(draft);
    } else if (p.m <= 8) {
      sketch.tap(e.clientX, e.clientY);
      studio(draft);
    }
    return;
  }
  if (mode !== "管理" || !p || p.m > 8 || e.button !== 0) return;
  ray.setFromCamera(
    new T.Vector2((2 * p.x) / innerWidth - 1, 1 - (2 * p.y) / innerHeight),
    cam,
  );
  if (!draft && !terrain) {
    const person = guests.hit(p.x, p.y);
    if (person) return inspectGuest(person);
    for (let hit of ray.intersectObjects(
      [...views.values()].map((v) => v.root),
    )) {
      let o = hit.object;
      while (o.parent !== scene) o = o.parent;
      let b = park.items.find((b) => views.get(b.id)?.root === o);
      if (b) return inspect(b);
    }
  }
  let pt = ray.intersectObject(ground)[0]?.point;
  if (pt) tap(pt.x, pt.z);
};
canvas.onwheel = (e) => {
  dist = T.MathUtils.clamp(
    dist * Math.exp(e.deltaY * 0.001),
    10,
    park.expanded ? 360 : 180,
  );
};
let pad = $("#pad");
pad.onpointerdown = (e) => pad.setPointerCapture(e.pointerId);
pad.onpointermove = (e) => {
  if (pad.hasPointerCapture(e.pointerId)) {
    let r = pad.getBoundingClientRect();
    stick
      .set((e.clientX - r.left) / 47 - 1, (e.clientY - r.top) / 47 - 1)
      .clampLength(0, 1);
  }
};
pad.onlostpointercapture = () => stick.set(0, 0);
onkeydown = (e) => {
  keys.add(e.code);
  if (e.repeat || !challenge()) return;
  if (e.code === "KeyA") playAction("inner");
  if (e.code === "KeyD") playAction("outer");
  if (e.code === "KeyF") playAction(challenge() instanceof Arena ? "boost" : "collect");
};
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  keys.clear();
  stick.set(0, 0);
  pointers.clear();
  sketch?.release(true);
  liveWorks();
};
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  wide = wideView(low && clearDistance, mode === "管理", dist, wide);
  const ratio = pixelRatio(
    low,
    wide,
    devicePixelRatio,
    innerWidth * innerHeight,
  );
  if (renderer.getPixelRatio() !== ratio) renderer.setPixelRatio(ratio);
  renderer.setSize(innerWidth, innerHeight, false);
  renderer.shadowMap.enabled = true;
  const side = low ? 1024 : 2048;
  if (sun.shadow.mapSize.x !== side) {
    sun.shadow.mapSize.set(side, side);
    sun.shadow.map?.dispose();
    sun.shadow.map = null;
  }
}
onresize = resize;
let headPitch = 0,
  headLift = 0,
  headRoll = 0;
function camera(dt) {
  if (following && mode === "管理" && views.get(following)?.seats.length)
    views.get(following)?.seats[0].getWorldPosition(focus);
  if (mode === "管理") {
    cam.position
      .setFromSphericalCoords(dist, Math.PI / 2 - pitch, yaw)
      .add(focus);
    cam.lookAt(focus);
    return;
  }
  if (mode === "漫遊") {
    let v = new T.Vector3(
      stick.x + Number(keys.has("KeyD")) - Number(keys.has("KeyA")),
      0,
      stick.y + Number(keys.has("KeyS")) - Number(keys.has("KeyW")),
    )
      .clampLength(0, 1)
      .applyAxisAngle(new T.Vector3(0, 1, 0), look)
      .multiplyScalar(dt * 6)
      .add(pos);
    // Resolve camera motion against the same interpolated feet as crowd.draw.
    // Substep large touch deltas so a slow frame cannot skip a pedestrian.
    const feet = [];
    for (const guest of park.people) {
      if (
        guest.state === "ride" ||
        Math.abs(guest.x - pos.x) > 3 ||
        Math.abs(guest.z - pos.z) > 3
      )
        continue;
      feet.push(
        guest.flow && (guest.state === "walk" || guest.state === "queue")
          ? spacing.sample(guest, speed ? acc : 0.2, park.time)
          : guest,
      );
    }
    const dx = v.x - pos.x,
      dz = v.z - pos.z;
    const slices = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 0.16));
    v.copy(pos);
    for (let slice = 0; slice < slices; slice++) {
      v.x += dx / slices;
      v.z += dz / slices;
      for (const foot of feet) {
        const x = v.x - foot.x,
          z = v.z - foot.z;
        const r = Math.hypot(x, z);
        if (r >= 0.62) continue;
        v.x = foot.x + (r > 1e-6 ? x / r : 1) * 0.62;
        v.z = foot.z + (r > 1e-6 ? z / r : 0) * 0.62;
      }
    }
    if (
      !(Math.abs(v.z - 51) < 0.65 && Math.abs(v.x) > 2.25) &&
      Math.max(Math.abs(v.x), Math.abs(v.z)) < (park.expanded ? 89 : 61) &&
      !park.items.some(
        (b) =>
          b.k &&
          (freeTrack(b)
            ? obstructs(b, { ...b, x: v.x, z: v.z, k: 0 }, 0.18)
            : Math.max(Math.abs(b.x - v.x), Math.abs(b.z - v.z)) <
              (isProp(b.k) || servicePose(b.k) === "sit"
                ? 1
                : types[b.k][1] * 2 + 0.18)),
      )
    )
      pos.copy(v);
    pos.y = soilLevel(lawn, pos.x, pos.z) + 1.74;
    cam.position.copy(pos);
    cam.rotation.set(tilt, look, 0, "YXZ");
  } else {
    const ride = park.items.find((o) => o.id === riding),
      coaster = ride?.k === 1;
    let seat = views.get(riding).seats[coaster ? [0, 4, 6][seatChoice] : 0];
    seat.getWorldPosition(cam.position);
    seat.getWorldQuaternion(cam.quaternion);
    // Inverted carriages can put the seat lens inside the terrain.
    if (coaster && (ride.incident || ride.lastIncident?.trial)) {
      cam.position.y = Math.max(
        cam.position.y,
        soilLevel(lawn, cam.position.x, cam.position.z) + 0.24,
      );
    }
    if (coaster && stableView) {
      const e = new T.Euler().setFromQuaternion(cam.quaternion, "YXZ");
      e.z *= 0.28;
      cam.quaternion.setFromEuler(e);
    }
    if (coaster && freeTrack(ride)) {
      const f = profile(ride.points),
        u = f.at(ridePhase(ride, acc)) * f.samples.length;
      const a = f.samples[Math.floor(u) % f.samples.length],
        next = f.samples[(Math.floor(u) + 1) % f.samples.length];
      const mix = (k: string) => T.MathUtils.lerp(a[k], next[k], u % 1);
      // Seat-relative spring response. Keep eyes inside the seat envelope.
      const gain =
        ride.incident || !(ride.clock || ride.test) || mix("speed") < 1
          ? 0
          : stableView
            ? 0.3
            : 1;
      const alpha = dt > 0 ? 1 - Math.exp(-dt * 8) : 1;
      headPitch +=
        alpha *
        (gain * T.MathUtils.clamp(mix("longitudinal") * 0.009, -0.065, 0.065) -
          headPitch);
      headLift +=
        alpha *
        (gain * T.MathUtils.clamp((1 - mix("normal")) * 0.085, -0.065, 0.095) -
          headLift);
      headRoll +=
        alpha *
        (gain * T.MathUtils.clamp(mix("lateral") * 0.035, -0.075, 0.075) -
          headRoll);
      cam.translateY(headLift);
      cam.rotateX(headPitch);
      cam.rotateZ(headRoll);
    }
    cam.rotateY(look);
    cam.rotateX(tilt);
  }
}
let last = performance.now(),
  acc = 0,
  nextHud = 0;
const spacing = createSpacing();
const gateTraffic = gateSpace();
const dummy = new T.Object3D();
const boardingPlans = new WeakMap<Building, {
  finish: number;
  exit: boolean;
  apply: ReturnType<typeof boardingSpace>;
}>();
function frame(now) {
  const started = bench.active ? performance.now() : 0;
  let dt = Math.min(0.18, (now - last) / 1000);
  last = now;
  acc += dt * speed;
  while (acc >= 0.2) {
    spacing.remember(park);
    step(park, net, 0.2, mode === "漫遊" ? pos : undefined);
    acc -= 0.2;
  }

  const simulated = bench.active ? performance.now() : 0;
  effects.begin();
  for (let b of park.items) {
    let v = views.get(b.id);
    if (!v) continue;
    if (b.k === 1)
      v.root.userData.hideDummy =
        mode === "乘坐" && b.id === riding ? [0, 4, 6][seatChoice] : -1;
    const live = ridePhase(b, acc);
    v.tick(live, acc);
    if (sound && speed && b.k >= 14 && b.clock)
      motors.offer(
        b,
        b.k,
        live / b.cycle,
        mode === "乘坐" && b.id === riding
          ? 0
          : Math.hypot(b.x - cam.position.x, b.z - cam.position.z),
      );
    if (b.incident) effects.show(b, v.seats[0], acc, sound);
  }
  if (sound && speed) motors.flush();
  const places = new Map();
  const queueFeet = new Map<object, T.Vector3>();
  for (const b of park.items) {
    if (!queues(b.k)) continue;
    let reserved = 0;
    for (let i = 0; i < b.batch; i++) {
      const c = passenger(b, i, acc);
      if (c.phase === "enter" && c.progress < 0.22) reserved = i + 1;
    }
    const line = queueFor(park, b);
    line.forEach((p, i) => places.set(p, i + reserved));
    if (b.k >= 14 && b.k <= 30 && line.length > 1) {
      const feet = line.map(p => spacing.sample(p, speed ? acc : 0.2, park.time));
      queueOffsets(feet)?.forEach((v, i) => queueFeet.set(line[i], v));
    }
  }
  let counts = {};
  if (wideView(low && clearDistance, mode === "管理", dist, wide) !== wide)
    resize();
  camera(dt);
  for (const view of views.values())
    view.detail(cam.position.distanceTo(view.root.position));
  for (const m of batches) {
    if (m.userData.refresh) {
      m.userData.refresh(cam.position);
      continue;
    }
    const primary = (m.userData.primary ??= m.geometry);
    if (primary.userData.detail) {
      // Repeated furniture can share one detail mesh at high aerial altitude.
      m.geometry = cam.position.y > 40 ? primary.userData.detail : primary;
    }
  }
  cam.updateMatrixWorld();
  spacing.update(
    park,
    net.reach,
    acc,
    mode === "漫遊" ? cam.position : undefined,
  );
  crowd.reset();
  guests.reset();
  gateTraffic.begin();
  const drawPerson = (p: (typeof park.people)[number], i: number) => {
    let serving: number | undefined;
    let opening = 0;
    let b = park.items.find((o) => o.id === p.target);
    dummy.position.set(p.x, 0.11, p.z);
    dummy.rotation.set(0, p.yaw || 0, 0);
    dummy.scale.setScalar(1);
    let stepScale = 1;
    let stairs: ReturnType<typeof transition>["stairs"];
    let pose = p.state,
      blend: number | undefined;
    if (p.state === "ride") {
      let index = p.seat ?? (counts[p.target] || 0);
      const seatNumber = chairIndex(b, index);
      let seat = views.get(p.target)?.seats[seatNumber];
      counts[p.target] = (counts[p.target] || 0) + 1;
      if (b?.k >= 31 && b.k <= 37) {
        const f = serviceFrame(b, index, p, ridePhase(b, acc) / b.cycle);
        dummy.position.set(f.x, f.y, f.z);
        dummy.rotation.y = f.yaw;
        blend = f.blend;
        pose = f.pose;
        serving = f.service;
      } else if (isService(b?.k)) {
        const progress = ridePhase(b, acc) / b.cycle;
        const animation = servicePose(b.k),
          wc = animation === "private",
          bench = animation === "sit",
          watching = animation === "watch";
        const entry = T.MathUtils.smoothstep(progress, 0, 0.25),
          exit = T.MathUtils.smoothstep(progress, 0.74, 1);
        const service = entry - exit;
        if (wc && service > 0.97) return;
        const offset = wc
          ? index % 2
            ? 0.72
            : -0.72
          : bench
            ? (index - (types[b.k][4] - 1) / 2) * 1.06
            : (index - (types[b.k][4] - 1) / 2) * 0.83;
        const away =
          animation === "eat" ? T.MathUtils.smoothstep(progress, 0.3, 0.54) : 0;
        const front = 2 * (types[b.k][1] - 1);
        const goal = front + (wc ? 1.49 : bench ? 0 : 1.97 + away * 0.73);
        dummy.position.set(
          offset,
          T.MathUtils.lerp(0.11 - b.h, bench ? 0.69 : wc ? 0.2 : 0.26, service),
          T.MathUtils.lerp(front + 3.32, goal, service),
        );
        dummy.position
          .applyAxisAngle(localUp, b.a)
          .add(new T.Vector3(b.x, b.h, b.z));
        dummy.rotation.y =
          b.a +
          Math.PI *
            (1 -
              (bench ? T.MathUtils.smoothstep(progress, 0.12, 0.27) : exit)) *
            (1 - away * 0.82);
        pose =
          service < 0.94
            ? "walk"
            : bench
              ? "ride"
              : watching
                ? "choose"
                : "shop";
        blend = bench ? T.MathUtils.smoothstep(service, 0.56, 1) : 0;
      } else {
        if (
          !seat ||
          (mode === "乘坐" &&
            riding === p.target &&
            seatNumber === (b.k === 1 ? [0, 4, 6][seatChoice] : 0))
        )
          return;
        seat.getWorldPosition(dummy.position);
        seat.getWorldQuaternion(dummy.quaternion);
        dummy.rotateY(Math.PI);
        dummy.translateY(-riderDrop(b.k));
        const crossing = passenger(b, index, acc);
        if (b.k >= 14 && b.k <= 30) opening = restraintOpen(crossing.phase, crossing.progress) * Math.PI / 2;
        if (b.incident) {
          const t =
              b.incident.stopped == null
                ? 0
                : b.incident.elapsed + acc - b.incident.stopped,
            u = T.MathUtils.smoothstep(t - index * 0.14, 0, 5);
          const lean = p.injured ? 0.65 : 0.24 * Math.sin(t * 14 + index);
          dummy.rotateX(lean * (1 - u));
          dummy.rotateZ(
            (index % 2 ? 1 : -1) * 0.18 * Math.sin(8 * t) * (1 - u),
          );
          if (u > 0) {
            const [x, z] = port(b, true);
            // Lower survivors beside their car, then guide them to the platform exit.
            const side = index % 2 ? 1 : -1;
            const foot = new T.Vector3(1.8 * side, 0, 0.35)
              .applyQuaternion(dummy.quaternion)
              .add(dummy.position);
            foot.y = soilLevel(lawn, foot.x, foot.z) + 0.1;
            const drop = T.MathUtils.clamp(u / 0.45, 0, 1);
            const y0 = dummy.position.y;
            dummy.position.lerp(foot, T.MathUtils.smoothstep(drop, 0, 1));
            if (p.injured) {
              dummy.position.y = Math.max(
                foot.y,
                T.MathUtils.lerp(y0, foot.y, drop * drop) +
                  0.35 * Math.sin(Math.PI * drop),
              );
              dummy.rotateX(0.65 * Math.sin(Math.PI * drop));
            }
            dummy.position.lerp(
              new T.Vector3(x + p.lane, 0.11, z + index * 0.44),
              T.MathUtils.smoothstep(u, 0.45, 1),
            );
            if (u > 0.45)
              dummy.position.y =
                soilLevel(lawn, dummy.position.x, dummy.position.z) + 0.1;
            dummy.quaternion.slerp(
              new T.Quaternion().setFromAxisAngle(localUp, b.a),
              u,
            );
            blend = 1 - u;
            pose = "walk";
            stepScale = p.injured ? 0.36 : 1;
          }
        } else if (crossing.phase !== "seated") {
          const movement = transition(
            dummy,
            b,
            index,
            crossing,
            p.lane,
            p.uid ? p : undefined,
          );
          if (b.k >= 14 && b.k <= 30 && b.batch > 1) {
            const exit = crossing.phase === "exit";
            const finish = park.time + b.clock;
            let plan = boardingPlans.get(b);
            if (!plan || plan.exit !== exit || Math.abs(plan.finish - finish) > 0.001) {
              const group = park.people
                .filter((q) => q.state === "ride" && q.target === b.id && q.uid)
                .sort((a, b) => a.seat - b.seat);
              plan = {
                finish,
                exit,
                apply: boardingSpace(b, views.get(p.target).seats, group, exit),
              };
              boardingPlans.set(b, plan);
            }
            plan.apply?.(dummy.position, index, (exit ? dwell(b) : span(b)) - b.clock + acc);
          }
          if (b.k >= 14 && b.k <= 30 && dummy.position.y < .55)
            gateTraffic.block(dummy.position);
          if (crossing.phase === "exit")
            spacing.leave(p, dummy.position, park.time + acc);
          pose = movement.pose;
          blend = movement.blend;
          stairs = movement.stairs;
          stepScale = movement.stepScale;
        }
      }
    } else if (p.state === "queue" && b) {
      let j = places.get(p) ?? 0;
      if (!p.uid) {
        queuePosition(dummy.position, b, j);
        dummy.rotation.y = b.a + Math.PI;
      }
    } else if (!p.flow && p.state === "walk" && p.path?.length) {
      const feet = spacing.at(p);
      if (feet) dummy.position.set(feet.x, 0.11, feet.z);
    }
    if (p.flow && (p.state === "walk" || p.state === "queue")) {
      if (speed && p.fromYaw != null)
        dummy.rotation.y = T.MathUtils.lerp(p.fromYaw, p.yaw || 0, acc / 0.2);
      const feet = spacing.sample(p, speed ? acc : 0.2, park.time);
      dummy.position.set(feet.x, 0.11, feet.z);
      const offset = queueFeet.get(p);
      if (offset) dummy.position.add(offset);
    }
    const sideStep = gateTraffic.offsets.get(p);
    if (sideStep) {
      dummy.position.x += sideStep.x;
      dummy.position.z += sideStep.z;
    }
    if (p.pause && p.state === "walk") pose = "choose";
    if (!draft && !terrain) guests.draw(p, dummy, cam, sound && speed > 0);
    crowd.draw(
      dummy,
      p.outfit ?? i,
      pose,
      park.time + acc,
      cam.position,
      low,
      blend,
      b?.k === 3 && p.state === "ride",
      isRide(b?.k) && p.state === "ride",
      p.state === "ride" ? b?.k : 0,
      p,
      serving ??
        (p.state === "ride" &&
        (servicePose(b?.k) === "eat" || servicePose(b?.k) === "counter")
          ? (ridePhase(b, acc) / b.cycle - (p.seat ?? 0) * 0.075) / 0.85
          : 0),
      stairs,
      stepScale,
      speed ? acc / 0.2 : 1,
      p.disposing ? park.items.find((o) => o.id === p.focusId) : undefined,
      opening,
    );
  };
  // Resolve passenger transforms first so walkers see the same landing
  // position as the rendered riders, independent of guest creation order.
  park.people.forEach((p,i) => { if (p.state === "ride") drawPerson(p,i); });
  const nowAtGate = park.time + acc;
  if (gateTraffic.active()) {
    for (const p of park.people) {
      if (!p.flow || p.state === "ride" || p.state === "out") continue;
      const feet = p.state === "walk" || p.state === "queue"
        ? spacing.sample(p, speed ? acc : 0.2, park.time) : p;
      const offset = queueFeet.get(p);
      gateTraffic.include(offset ? {x:feet.x+offset.x,z:feet.z+offset.z} : feet,p,nowAtGate);
    }
    gateTraffic.solve(net,nowAtGate);
  }
  park.people.forEach((p,i) => { if (p.state !== "ride") drawPerson(p,i); });
  crowd.finish(cam);
  guests.finish();
  if (now > nextHud) {
    hud();
    nextHud = now + 240;
  }
  const game = challenge();
  if (game && !bench.active) {
    const b = park.items.find(o => o.id === riding);
    if (b?.clock || b?.test) refreshChallenge(game);
    else {
      for (const c of Array.from(footer.querySelectorAll<HTMLButtonElement>("[data-action]"))) c.disabled = true;
    }
  }
  clock.value = park.time + acc;
  grass.draw(cam, park.items);
  canopyMesh?.userData.update(cam.position);
  boundary.refresh(cam.position);
  treeBatches.update(cam);
  updateRidge(cam);
  if (ghost && draft?.k === 11)
    ghost.children.forEach((m) => m.userData.update?.(cam.position));
  cam.updateMatrixWorld();
  for (const view of views.values()) view.prepareCabins?.(cam);
  if (grid.visible) grid.geometry = park.expanded ? bigGrid : smallGrid;
  renderer.render(scene, cam);
  sketch?.draw();
  if (!firstFrameMs) firstFrameMs = Math.round(performance.now());
  if (bench.active) {
    const status = bench.sample(
      now,
      park.people.length,
      {
        version: "0.6.23",
        trialEntry: trial,
        width: canvas.width,
        height: canvas.height,
        quality: low
          ? wide && renderer.getPixelRatio() > 1
            ? "省電 · 清晰遠景"
            : "省電"
          : "高",
        mode,
        speed,
        phase,
        buildings: park.items.length,
      },
      () => ({
        firstFrameMs,
        calls: renderer.info.render.calls,
        triangles: renderer.info.render.triangles,
        jsHeapBytes:
          (performance as Performance & { memory?: { usedJSHeapSize: number } })
            .memory?.usedJSHeapSize ?? null,
      }),
      [simulated - started, performance.now() - simulated],
    );
    if (status) {
      say(status);
      if (measuringTrial && bench.result && panel.hidden && !draft && mode === "管理")
        performancePanel();
      measuringTrial = false;
    }
  }
  requestAnimationFrame(frame);
}
if (import.meta.env.DEV)
  Object.assign(window, {
    debugPark: () => ({ park, cam, renderer, net, views, mode, stone }),
  });
const ambient = new Audio("./park.mp3"),
  train = new Audio("./rail.mp3");
ambient.loop = train.loop = true;
ambient.volume = 0.26;
let sound = false;
$("#audio").onclick = async () => {
  sound = !sound;
  try {
    if (sound) {
      enableMotors();
      effects.enable();
      guests.enable();
      train.volume = 0;
      await Promise.all([ambient.play(), train.play()]);
    } else {
      ambient.pause();
      train.pause();
    }
  } catch {
    sound = false;
    ambient.pause();
    train.pause();
    say("聲音播放受限");
  }
  if (!sound) motors?.mute(true);
  $("#audio").classList.toggle("active", sound);
};

async function startPark() {
  if (trial) {
    document.body.inert = true;
    $("#hint").textContent = "載入試玩園區…";
    try {
      const response = await fetch(trials.get(trial), { signal: AbortSignal.timeout(15000) });
      if (!response.ok) throw Error();
      park = validate(await response.json());
      landscape();
    } catch {
      $("#hint").textContent = "試玩園區無法載入";
      show("試玩載入失敗", "個人存檔未變更。請檢查網路後重試。");
      row(button("重試", () => location.reload()),
          button("回正式遊戲", () => location.replace(location.pathname)));
      return;
    } finally {
      document.body.inert = false;
    }
  }
  resize();
  light();
  rebuild();
  reset();
  hud();
  requestAnimationFrame(frame);
  if (trial) {
    say("試玩 · " + trialLabel + " · 3 秒後開始量測");
    setTimeout(() => {
      if (document.hidden || !speed || !panel.hidden || mode !== "管理" || draft || bench.active)
        return;
      measuringTrial = true;
      bench.begin();
    }, 3000);
  }
}
startPark();
