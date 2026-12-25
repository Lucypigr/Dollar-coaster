import * as T from "three";

// Only immobile, opaque meshes owned by the park may enter this list.
// No clock-driven depth materials, preview objects or rider instances.
export function sunCache(renderer: T.WebGLRenderer, sun: T.DirectionalLight) {
  const map = renderer.shadowMap,
    render = map.render.bind(map);
  const gl = renderer.getContext() as WebGL2RenderingContext;
  const fixed = new WeakSet<T.Object3D>();
  const base: T.Mesh[] = [],
    moving: T.Object3D[] = [];
  let cache: T.WebGLRenderTarget | null = null;
  let source: WebGLFramebuffer | null = null,
    destination: WebGLFramebuffer | null = null;
  let target: T.WebGLRenderTarget | null = null;
  // Compare values in place. Building a string per matrix creates garbage
  // even when nothing in the park changes.
  const previous: {
    id: number;
    geometry: number;
    version: number;
    count: number;
    mask: number;
    world: T.Matrix4;
  }[] = [];
  const lightWorld = new T.Matrix4(),
    aim = new T.Matrix4(),
    projection = new T.Matrix4();
  let mask = -1,
    failed = false;
  const reset = () => {
    cache?.dispose();
    cache = target = null;
    source = destination = null;
    previous.length = 0;
  };
  renderer.domElement.addEventListener("webglcontextrestored", reset);
  const shadow = sun.shadow;
  map.render = (lights, scene, camera) => {
    if (
      failed ||
      !map.enabled ||
      !map.autoUpdate ||
      !shadow.autoUpdate ||
      map.type !== T.PCFShadowMap ||
      lights.length !== 1 ||
      lights[0] !== sun ||
      shadow.mapSize.x !== 1024 ||
      shadow.mapSize.y !== 1024 ||
      !gl.blitFramebuffer ||
      renderer.getRenderTarget()
    ) {
      if (cache) reset();
      return render(lights, scene, camera);
    }
    base.length = moving.length = 0;
    let dirty =
      mask !== camera.layers.mask ||
      !lightWorld.equals(sun.matrixWorld) ||
      !aim.equals(sun.target.matrixWorld) ||
      !projection.equals(shadow.camera.projectionMatrix);
    mask = camera.layers.mask;
    lightWorld.copy(sun.matrixWorld);
    aim.copy(sun.target.matrixWorld);
    projection.copy(shadow.camera.projectionMatrix);
    scene.traverseVisible((obj) => {
      if (!obj.castShadow || obj === sun) return;
      if (!fixed.has(obj)) {
        moving.push(obj);
        return;
      }
      const m = obj as T.InstancedMesh;
      const record = (previous[base.length] ??= {
        id: -1,
        geometry: -1,
        version: -1,
        count: 0,
        mask: 0,
        world: new T.Matrix4(),
      });
      const version = m.instanceMatrix?.version ?? -1;
      if (
        record.id !== m.id ||
        record.geometry !== m.geometry.id ||
        record.version !== version ||
        record.count !== m.count ||
        record.mask !== m.layers.mask ||
        !record.world.equals(m.matrixWorld)
      ) {
        dirty = true;
        record.id = m.id;
        record.geometry = m.geometry.id;
        record.version = version;
        record.count = m.count;
        record.mask = m.layers.mask;
        record.world.copy(m.matrixWorld);
      }
      base.push(m);
    });
    if (previous.length !== base.length) dirty = true;
    previous.length = base.length;
    if (!base.length) {
      reset();
      return render(lights, scene, camera);
    }
    const side = shadow.mapSize.x;
    // r180 encodes PCF depth in RGBA and also uses the depth attachment
    // for occlusion. Both must be restored before drawing current movers.
    if (!cache || dirty) {
      const live = shadow.map;
      try {
        for (const obj of moving) obj.castShadow = false;
        shadow.map = cache;
        render(lights, scene, camera);
        cache = shadow.map;
        if (!source) {
          renderer.setRenderTarget(cache);
          source = gl.getParameter(gl.FRAMEBUFFER_BINDING);
          failed =
            !source ||
            gl.checkFramebufferStatus(gl.FRAMEBUFFER) !==
              gl.FRAMEBUFFER_COMPLETE;
          renderer.setRenderTarget(null);
        }
      } finally {
        shadow.map = live;
        for (const obj of moving) obj.castShadow = true;
      }
    }
    if (failed) {
      reset();
      return render(lights, scene, camera);
    }
    const clear = renderer.clear;
    try {
      for (const m of base) m.castShadow = false;
      // Scope the substitution to the single directional light's clear.
      renderer.clear = (...args) => {
        if (!source || renderer.getRenderTarget() !== shadow.map)
          return clear.apply(renderer, args);
        if (target !== shadow.map) {
          target = shadow.map;
          destination = gl.getParameter(gl.FRAMEBUFFER_BINDING);
        }
        gl.bindFramebuffer(gl.READ_FRAMEBUFFER, source);
        try {
          gl.blitFramebuffer(
            0,
            0,
            side,
            side,
            0,
            0,
            side,
            side,
            gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT,
            gl.NEAREST,
          );
        } finally {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, destination);
        }
      };
      render(lights, scene, camera);
    } finally {
      renderer.clear = clear;
      for (const m of base) m.castShadow = true;
      base.length = moving.length = 0;
    }
  };
  return (m: T.Object3D) => {
    fixed.add(m);
  };
}
