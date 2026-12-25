/// <reference types="vite/client" />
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
import { stage, span, passenger } from "./station.ts";
import { transition, chairIndex, queuePosition } from "./transfer.ts";
import { riderDrop } from "./grip.ts";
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
const updateRidge = coast(scene, gl.getParameter(gl.SAMPLES) > 1);
understory(scene);
horizon(scene);
const boundary = entrance(scene);
const grid = new T.GridHelper(124, 31, 0xefffff, 0xdaead2);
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
    if (!b.k || b.k > 6) continue;
    const r = types[b.k][1] * 2;
    const add = (x, y, z, c = amber) => {
      let p = new T.Vector3(x, y, z)
        .applyAxisAngle(new T.Vector3(0, 1, 0), b.a)
        .add(new T.Vector3(b.x, b.h, b.z));
      pts.push(...p.toArray());
      colors.push(...new T.Color(c).multiplyScalar(3.2).toArray());
    };
    if (b.k <= 6) {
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
        let p = track.curve.getPointAt(i / 80);
        add(p.x, p.y - 0.55, p.z, i % 3 ? ice : amber);
      }
    }
    if (b.k === 6)
      for (let i = 0; i < 20; i++)
        for (let x of [-1, 1]) add(x * (6 - i * 0.3), i * 0.55, 3.3, ice);
    if (b.k <= 6)
      for (const d of [-1, 1]) {
        const opening = d * b.exitOffset > 0 ? 5.38 : 2.1;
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
    if (k >= 7) {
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
const localUp = new T.Vector3(0, 1, 0);
let marker = new T.Box3Helper(new T.Box3(), 0xffdd44);
scene.add(marker);
let ghost = null;
function preview() {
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
  ghost = model(draft).root;
  scene.add(ghost);
  if (draft.k === 11) {
    const tree = crowns(scene, [draft]);
    if (tree) ghost.attach(tree);
  }
  if (draft.k > 0 && draft.k <= 9) {
    for (const exit of draft.exitOffset ? [false, true] : [false]) {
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
  return (
    draft &&
    (conflict(park, draft) ||
      (draft.k === 1 ? rail(draft.points, draft.bend).error : ""))
  );
}
function mark() {
  const b = draft || current();
  marker.visible = !!b && mode === "管理";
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
function reset() {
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
function dock() {
  footer.replaceChildren();
  if (mode !== "管理") {
    footer.append(
      button(
        "↩ 返回管理",
        () => {
          mode = "管理";
          speed = paused;
          $("#pad").hidden = true;
          reset();
          hud();
        },
        "primary",
      ),
    );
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
      if (history.length) {
        park = JSON.parse(history.pop());
        update();
        say("已回到操作前的園區與財務狀態");
      } else say("沒有可復原的建造操作");
    }),
  );
}
function catalog() {
  reset();
  show("建造圖鑑", "選擇後點選地面。橙色方塊需要接上入口步道。");
  for (let i = 0; i < types.length; i += 2)
    row(
      ...types
        .slice(i, i + 2)
        .map(([name, , cost], j) =>
          button(name + " $" + cost, () => start(i + j)),
        ),
    );
}
function start(k, b = null) {
  reset();
  draft = b
    ? structuredClone(b)
    : make(k, Math.round(focus.x / 4) * 4, Math.round(focus.z / 4) * 4);
  buildPanel();
}
function buildPanel() {
  preview();
  mark();
  const b = draft;
  show(
    types[b.k][0] + (b.id ? " · 移動或修改" : " · $" + types[b.k][2]),
    invalid() ||
      (b.k && b.k < 10 && !net.linked(b)
        ? net.missing(b) + "，接上橙色格才能營運"
        : "位置可用"),
  );
  row(button("取消", reset), button("確認", commit, "primary"));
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
  if (b.k >= 1 && b.k <= 6)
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
function commit() {
  if (draft.id && park.items.find((o) => o.id === draft.id)?.clock)
    return say("請等待本輪結束");
  if (invalid()) return say(invalid());
  const b = draft;
  snapshot();
  if (b.id) {
    let old = park.items.find((o) => o.id === b.id);
    b.age = old.age;
    b.earned = old.earned;
  }
  if (!b.id) {
    pay(types[b.k][2]);
    b.id = park.next++;
    park.items.push(b);
  } else park.items[park.items.findIndex((o) => o.id === b.id)] = b;
  if (b.k === 1) {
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
  for (let p of park.people) if (p.state !== "ride") p.state = "choose";
}
function inspect(b) {
  reset();
  selected = b.id;
  mark();
  show(types[b.k][0], '<span id="status"></span>');
  if (b.k && b.k <= 9) {
    row(
      button("−", () => (b.price = Math.max(0, b.price - 1))),
      "票價 / 售價",
      button("＋", () => b.price++),
    );
    if (b.k === 1 && !b.ready)
      row(
        button(
          "開始試車",
          () => {
            if (!b.test) {
              b.test = b.cycle;
              speed = 1;
            }
          },
          "primary",
        ),
      );
    if (b.k <= 6)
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
        if (b.clock) return say("請等待本輪結束");
        if (!b.fix && pay(60)) b.fix = 8;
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

  paused = speed;
  speed = 1;
  mode = id ? "乘坐" : "漫遊";
  pos.set(0, 1.72, 59);
  // Face the open side of each seat. Only the initial head turn changes.
  const ride = park.items.find((b) => b.id === id)?.k;
  // Look between the two stays, above the high seat backs.
  look = ride === 4 ? 1.12 : ride === 5 ? -0.67 : ride === 6 ? -0.18 : 0;
  tilt = ride === 2 ? -0.15 : ride === 5 ? -0.08 : ride === 6 ? 0.085 : 0;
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
    Object.keys(s.land).length > 961 ||
    Object.entries(s.land).some(
      ([k, v]) =>
        !/^[-]?\d+,[-]?\d+$/.test(k) ||
        !Number.isFinite(v) ||
        Number(v) < -2 ||
        Number(v) > 4,
    )
  )
    throw Error();
  let ids = new Set();
  for (let b of s.items) {
    if (b.exitOffset === undefined) b.exitOffset = 0;
    if (
      ![0, 4, -4].includes(b.exitOffset) ||
      (b.exitOffset && (b.k < 1 || b.k > 6))
    )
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
      conflict(s, b) ||
      (b.k === 1 &&
        (!trackShape(b.points, b.bend) || rail(b.points, b.bend).error))
    )
      throw Error();
    b.batch ??= 0;
    if (b.k === 5) b.paired = b.paired === true;
    if (
      !Number.isInteger(b.batch) ||
      b.batch < 0 ||
      b.batch > (b.k <= 6 ? (types[b.k][4] ?? 0) : 0) ||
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
const slot = "dreamscape.v1";
const bench = meter();
let firstFrameMs = 0;
function performancePanel() {
  const r = bench.result;
  show(
    "本機效能",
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
          (r.minGuests < 100 ? "未全程達到百人。" : "全程至少百人。")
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
    say("已離開前景，量測取消");
  }
});
function menu() {
  reset();
  show(
    "夢境樂園 · 0.4.58",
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
      ? [button(clearDistance ? "遠景 · 清晰" : "遠景 · 標準", () => {
          clearDistance = !clearDistance;
          resize();
          menu();
        })]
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
        ? mode === "乘坐" && !park.items.find((o) => o.id === riding)?.clock
          ? "已到站 · 可返回管理"
          : mode + " · 拖曳轉頭"
        : draft
          ? "點地面定位，再按確認"
          : !park.open
            ? "從大門步道接到設施入口，點「已閉園」開園"
            : "晴灣島　·　" + q + " 人排隊　·　點選設施查看";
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
    $("#status").textContent =
      b.k > 0 && b.k <= 9
        ? (!net.linked(b)
            ? net.missing(b)
            : b.fix
              ? "維修中 " + Math.ceil(b.fix)
              : b.age >= 180
                ? "故障"
                : b.test
                  ? "試車 " + Math.ceil(b.test)
                  : !b.ready
                    ? "待試車"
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
          "　耗損 " +
          Math.floor(b.age / 1.8) +
          "%"
        : "位置 " + b.x + " / " + b.z;
}
const pointers = new Map(),
  ray = new T.Raycaster(),
  keys = new Set(),
  stick = new T.Vector2();
function tap(x, z) {
  if (terrain) {
    x = Math.round(x / 4) * 4;
    z = Math.round(z / 4) * 4;
    if (
      Math.max(Math.abs(x), Math.abs(z)) > 60 ||
      park.items.some(
        (b) => Math.hypot(b.x - x, b.z - z) < types[b.k][1] * 2.84 + 6,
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
  if (pointers.size > 1) for (let p of pointers.values()) p.m = 99;
};
canvas.onpointermove = (e) => {
  let p = pointers.get(e.pointerId);
  if (!p) return;
  let dx = e.clientX - p.x,
    dy = e.clientY - p.y;
  p.m += Math.hypot(dx, dy);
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
      180,
    );
    yaw += Math.atan2(b + dy, a + dx) - Math.atan2(b, a);
    pitch = T.MathUtils.clamp(pitch + dy * 0.003, 0.15, 1.52);
  } else if (e.buttons === 2 || e.shiftKey) {
    yaw -= dx * 0.007 * sense;
    pitch = T.MathUtils.clamp(pitch + dy * 0.006, 0.15, 1.52);
  } else {
    let f = dist / innerHeight;
    focus.x -= f * (dx * Math.cos(yaw) + dy * Math.sin(yaw));
    focus.z -= f * (-dx * Math.sin(yaw) + dy * Math.cos(yaw));
    focus.clampScalar(-62, 62);
  }
  p.x = e.clientX;
  p.y = e.clientY;
};
canvas.onpointercancel = (e) => pointers.delete(e.pointerId);
canvas.onpointerup = (e) => {
  let p = pointers.get(e.pointerId);
  pointers.delete(e.pointerId);
  if (mode !== "管理" || !p || p.m > 8 || e.button !== 0) return;
  ray.setFromCamera(
    new T.Vector2((2 * p.x) / innerWidth - 1, 1 - (2 * p.y) / innerHeight),
    cam,
  );
  if (!draft && !terrain) {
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
  dist = T.MathUtils.clamp(dist * Math.exp(e.deltaY * 0.001), 10, 180);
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
onkeydown = (e) => keys.add(e.code);
onkeyup = (e) => keys.delete(e.code);
onblur = () => {
  keys.clear();
  stick.set(0, 0);
  pointers.clear();
};
function resize() {
  cam.aspect = innerWidth / innerHeight;
  cam.updateProjectionMatrix();
  wide = wideView(low && clearDistance, mode === "管理", dist, wide);
  const ratio = pixelRatio(low, wide, devicePixelRatio, innerWidth * innerHeight);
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
function camera(dt) {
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
    if (
      !(Math.abs(v.z - 51) < 0.65 && Math.abs(v.x) > 2.25) &&
      Math.max(Math.abs(v.x), Math.abs(v.z)) < 61 &&
      !park.items.some(
        (b) =>
          b.k &&
          Math.max(Math.abs(b.x - v.x), Math.abs(b.z - v.z)) <
            (b.k >= 9 ? 1 : types[b.k][1] * 2 + 0.18),
      )
    )
      pos.copy(v);
    pos.y = soilLevel(lawn, pos.x, pos.z) + 1.74;
    cam.position.copy(pos);
    cam.rotation.set(tilt, look, 0, "YXZ");
  } else {
    let seat = views.get(riding).seats[0];
    seat.getWorldPosition(cam.position);
    seat.getWorldQuaternion(cam.quaternion);
    cam.rotateY(look);
    cam.rotateX(tilt);
  }
}
let last = performance.now(),
  acc = 0,
  nextHud = 0;
const spacing = createSpacing();
const dummy = new T.Object3D();
function frame(now) {
  let dt = Math.min(0.18, (now - last) / 1000);
  last = now;
  acc += dt * speed;
  while (acc >= 0.2) {
    step(park, net);
    acc -= 0.2;
  }

  for (let b of park.items) {
    let v = views.get(b.id);
    if (!v) continue;
    v.tick(ridePhase(b, acc), acc);
  }
  const places = new Map();
  for (const b of park.items) {
    if (!b.k || b.k > 9) continue;
    let reserved = 0;
    for (let i = 0; i < b.batch; i++) {
      const c = passenger(b, i, acc);
      if (c.phase === "enter" && c.progress < 0.22) reserved = i + 1;
    }
    queueFor(park, b).forEach((p, i) => places.set(p, i + reserved));
  }
  let counts = {};
  if (wideView(low && clearDistance, mode === "管理", dist, wide) !== wide) resize();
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
  spacing.update(
    park,
    net.reach,
    acc,
    mode === "漫遊" ? cam.position : undefined,
  );
  crowd.reset();
  park.people.forEach((p, i) => {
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
      if (b?.k === 9 || b?.k === 7) {
        dummy.position.set(
          b.k === 9 ? (index - 0.5) * 1.06 : (index - 1) * 0.83,
          b.k === 9 ? 0.69 : 0.26,
          b.k === 9 ? 0 : 1.88,
        );
        dummy.position
          .applyAxisAngle(localUp, b.a)
          .add(new T.Vector3(b.x, b.h, b.z));
        dummy.rotation.y = b.a + (b.k === 7 ? Math.PI : 0);
      } else {
        if (!seat || (mode === "乘坐" && riding === p.target && index === 0))
          return;
        seat.getWorldPosition(dummy.position);
        seat.getWorldQuaternion(dummy.quaternion);
        dummy.rotateY(Math.PI);
        dummy.translateY(-riderDrop(b.k));
        const crossing = passenger(b, index, acc);
        if (crossing.phase !== "seated") {
          const movement = transition(dummy, b, index, crossing, p.lane);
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
      queuePosition(dummy.position, b, j);
      dummy.rotation.y = b.a + Math.PI;
    } else if (p.state === "walk" && p.path?.length) {
      const feet = spacing.at(p);
      if (feet) dummy.position.set(feet.x, 0.11, feet.z);
    }
    crowd.draw(
      dummy,
      p.outfit ?? i,
      b?.k === 7 && p.state === "ride" ? "shop" : pose,
      park.time + acc,
      cam.position,
      low,
      blend,
      b?.k === 3 && p.state === "ride",
      b?.k >= 1 && b.k <= 6 && p.state === "ride",
      p.state === "ride" ? b?.k : 0,
      p,
      b?.k === 7 && p.state === "ride"
        ? (ridePhase(b, acc) / b.cycle - (p.seat ?? 0) * 0.075) / 0.85
        : 0,
      stairs,
      stepScale,
    );
  });
  crowd.finish(cam);
  if (now > nextHud) {
    hud();
    nextHud = now + 240;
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
  renderer.render(scene, cam);
  if (!firstFrameMs) firstFrameMs = Math.round(performance.now());
  if (bench.active) {
    const status = bench.sample(
      now,
      park.people.length,
      {
        version: "0.4.58",
        width: canvas.width,
        height: canvas.height,
        quality: low ? (wide && renderer.getPixelRatio() > 1 ? "省電 · 清晰遠景" : "省電") : "高",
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
    );
    if (status) say(status);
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
  $("#audio").classList.toggle("active", sound);
};
resize();
light();
rebuild();
reset();
hud();
requestAnimationFrame(frame);
