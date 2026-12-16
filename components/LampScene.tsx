"use client";
import { useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * The dining room photo, relit in real time by fluted glass pendants that hang in front of it.
 * Each lamp is a damped pendulum, and its swing moves the pool of light it throws on the photo.
 * Rendering is on demand: once the lamps come to rest the GPU goes idle.
 */

const FOV = 28;
const CAM_Z = 12;
const PHOTO_Z = -5;
const PHOTO_ASPECT = 1.5;
const MAX = 4;

type Lamp = { x: number; drop: number; z: number; s: number };
// x: fraction of the view width from centre. drop: fraction of the view height from the top to the rim.
const WIDE: Lamp[] = [
  { x: -0.455, drop: 0.64, z: 1.6, s: 1.2 },
  { x: -0.25, drop: 0.4, z: -0.6, s: 0.92 },
  { x: 0.105, drop: 0.5, z: 0.6, s: 1.06 },
  { x: 0.315, drop: 0.37, z: -0.8, s: 0.88 },
];
const NARROW: Lamp[] = [
  { x: -0.36, drop: 0.45, z: 0.4, s: 0.86 },
  { x: 0.02, drop: 0.31, z: -1, s: 0.72 },
  { x: 0.38, drop: 0.42, z: 0.2, s: 0.8 },
];

const photoShader = {
  vertexShader: /* glsl */ `varying vec2 vUv; void main(){ vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
  fragmentShader: /* glsl */ `
    uniform sampler2D map; uniform vec2 uScale; uniform vec2 uOffset; uniform float uAspect;
    uniform float uNight; uniform vec3 uLamp[${MAX}]; varying vec2 vUv;
    void main(){
      vec3 c = texture2D(map, vUv*uScale+uOffset).rgb;
      float lum = dot(c, vec3(.2126,.7152,.0722));
      vec3 day = c*1.5+.004;
      // evening: ambient falls away, existing bulbs and highlights hold
      vec3 eve = c*vec3(.34,.35,.42) + c*smoothstep(.35,.85,lum)*.6;
      float pool = 0.;
      for(int i=0;i<${MAX};i++){
        vec2 d = (vUv-uLamp[i].xy)*vec2(uAspect,1.);
        d.y = d.y<0. ? d.y*.72 : d.y*1.5;       // shade throws light down and out
        pool += uLamp[i].z/(1.+dot(d,d)*13.);
      }
      eve += c*vec3(1.5,.92,.5)*pool*.72;
      gl_FragColor = vec4(mix(day,eve,uNight),1.);
      #include <colorspace_fragment>
    }`,
};

/** Bell profile revolved, then pressed into flutes that deepen toward a scalloped rim. */
function makeShade() {
  const pts = new THREE.CatmullRomCurve3(
    [[0.2, 0.03], [0.25, -0.03], [0.325, -0.14], [0.372, -0.32], [0.4, -0.52], [0.442, -0.7], [0.515, -0.85], [0.6, -0.95], [0.622, -0.972], [0.612, -0.978]].map(
      ([x, y]) => new THREE.Vector3(x, y, 0),
    ),
  )
    .getPoints(60)
    .map((p) => new THREE.Vector2(p.x, p.y));
  const g = new THREE.LatheGeometry(pts, 144);
  const p = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) {
    const t = uv.getY(i);
    const a = uv.getX(i) * Math.PI * 2;
    const x = p.getX(i);
    const z = p.getZ(i);
    const flute = 1 + Math.cos(a * 24) * 0.014 * Math.min(1, t * 3) + Math.cos(a * 12) * 0.016 * t ** 5;
    p.setXYZ(i, x * flute, p.getY(i) - Math.cos(a * 12) * 0.012 * t ** 8, z * flute);
  }
  g.computeVertexNormals();
  // weld normals across the seam
  const n = g.attributes.normal;
  const row = pts.length;
  for (let j = 0; j < row; j++) {
    const b = 144 * row + j;
    const v = new THREE.Vector3(n.getX(j) + n.getX(b), n.getY(j) + n.getY(b), n.getZ(j) + n.getZ(b)).normalize();
    n.setXYZ(j, v.x, v.y, v.z);
    n.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}

function gradientTexture(w: number, h: number, draw: (c: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function Scene({ night, narrow, still }: { night: boolean; narrow: boolean; still: boolean }) {
  const { size, invalidate, gl, scene, camera } = useThree();
  const tex = useLoader(THREE.TextureLoader, narrow ? "/img/room-960.webp" : "/img/room-1920.webp");
  const lamps = narrow ? NARROW : WIDE;
  const groups = useRef<(THREE.Group | null)[]>([]);
  const halos = useRef<(THREE.Sprite | null)[]>([]);
  const bulbs = useRef<(THREE.Object3D | null)[]>([]);
  const physics = useRef(lamps.map((_, i) => ({ a: 0, v: 0, b: 0, w: 0, lit: 0, delay: 0.75 + i * 0.2, y: still ? 0 : 1, vy: 0 })));
  const nightRef = useRef({ target: night, value: 0, clock: 0 });
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const viewH = 2 * CAM_Z * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
  const aspect = size.width / size.height;
  const photoH = (viewH * (CAM_Z - PHOTO_Z)) / CAM_Z;

  const { shade, glass, brass, black, glow, filament, halo, photo } = useMemo(() => {
    const glowMap = gradientTexture(4, 128, (c) => {
      const g = c.createLinearGradient(0, 128, 0, 0);
      g.addColorStop(0, "#8d6a4c");
      g.addColorStop(0.25, "#c99668");
      g.addColorStop(0.55, "#fff0d2");
      g.addColorStop(0.8, "#dca878");
      g.addColorStop(1, "#7d5636");
      c.fillStyle = g;
      c.fillRect(0, 0, 4, 128);
    });
    const haloMap = gradientTexture(128, 128, (c) => {
      const g = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      g.addColorStop(0, "rgba(255,214,150,.9)");
      g.addColorStop(0.18, "rgba(255,180,96,.42)");
      g.addColorStop(0.5, "rgba(255,140,60,.1)");
      g.addColorStop(1, "rgba(255,120,40,0)");
      c.fillStyle = g;
      c.fillRect(0, 0, 128, 128);
    });
    return {
      shade: makeShade(),
      glass: lamps.map(
        () =>
          new THREE.MeshPhysicalMaterial({
            color: "#fff1e2", roughness: 0.2, transmission: 0.95, thickness: 0.45, ior: 1.47,
            attenuationColor: new THREE.Color("#e9b98c"), attenuationDistance: 1.6,
            emissive: "#ffc793", emissiveMap: glowMap, emissiveIntensity: 0,
            clearcoat: 0.6, clearcoatRoughness: 0.12, envMapIntensity: 1.5, side: THREE.DoubleSide,
          }),
      ),
      brass: new THREE.MeshStandardMaterial({ color: "#b98a3c", metalness: 1, roughness: 0.26, envMapIntensity: 1.8 }),
      black: new THREE.MeshStandardMaterial({ color: "#0d0c0b", metalness: 0.4, roughness: 0.42, envMapIntensity: 1.2 }),
      glow: lamps.map(() => new THREE.MeshBasicMaterial({ color: "#4a3a2a" })),
      filament: new THREE.SphereGeometry(0.105, 28, 20),
      halo: haloMap,
      photo: new THREE.ShaderMaterial({
        ...photoShader,
        uniforms: {
          map: { value: null }, uScale: { value: new THREE.Vector2(1, 1) }, uOffset: { value: new THREE.Vector2() },
          uAspect: { value: 1 }, uNight: { value: 0 },
          uLamp: { value: Array.from({ length: MAX }, () => new THREE.Vector3()) },
        },
      }),
    };
  }, [lamps]);

  // The room photo also lights the glass and brass, so reflections match the scene.
  useEffect(() => {
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    photo.uniforms.map.value = tex;
    const pm = new THREE.PMREMGenerator(gl);
    const env = tex.clone();
    env.mapping = THREE.EquirectangularReflectionMapping;
    const rt = pm.fromEquirectangular(env);
    scene.environment = rt.texture;
    invalidate();
    return () => {
      scene.environment = null;
      rt.dispose();
      pm.dispose();
      env.dispose();
    };
  }, [tex, gl, scene, photo, invalidate]);

  // Same cover crop as the CSS fallback image: object-position 35% 33%.
  useEffect(() => {
    const sx = aspect > PHOTO_ASPECT ? 1 : aspect / PHOTO_ASPECT;
    const sy = aspect > PHOTO_ASPECT ? PHOTO_ASPECT / aspect : 1;
    photo.uniforms.uScale.value.set(sx, sy);
    photo.uniforms.uOffset.value.set(0.35 * (1 - sx), 0.67 * (1 - sy));
    photo.uniforms.uAspect.value = aspect;
    invalidate();
  }, [aspect, photo, invalidate]);

  useEffect(() => {
    nightRef.current.target = night;
    if (!still) physics.current.forEach((p, i) => (p.w += i % 2 ? 0.16 : -0.14));
    invalidate();
  }, [night, still, invalidate]);

  useEffect(() => {
    if (still) return;
    const el = gl.domElement;
    let last = 0;
    const move = (e: PointerEvent) => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const dx = last ? (e.clientX - last) / r.width : 0;
      last = e.clientX;
      lamps.forEach((l, i) => {
        const near = Math.max(0, 1 - Math.abs(x - l.x) / 0.1);
        if (near) physics.current[i].v += THREE.MathUtils.clamp(dx * 14, -0.35, 0.35) * near;
      });
      invalidate();
    };
    const leave = () => (last = 0);
    let sy = window.scrollY;
    const scroll = () => {
      const d = THREE.MathUtils.clamp((window.scrollY - sy) / 900, -0.05, 0.05);
      sy = window.scrollY;
      if (sy > window.innerHeight) return;
      physics.current.forEach((p, i) => (p.w += d * (1 + i * 0.15)));
      invalidate();
    };
    physics.current.forEach((p, i) => (p.v = [0.5, -0.42, 0.36, -0.46][i]));
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    window.addEventListener("scroll", scroll, { passive: true });
    invalidate();
    return () => {
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      window.removeEventListener("scroll", scroll);
    };
  }, [gl, lamps, still, invalidate]);

  useEffect(
    () => () => {
      shade.dispose(); filament.dispose(); brass.dispose(); black.dispose(); halo.dispose(); photo.dispose();
      glass.forEach((m) => m.dispose());
      glow.forEach((m) => m.dispose());
    },
    [shade, filament, brass, black, halo, photo, glass, glow],
  );

  useFrame((_, delta) => {
    const dt = Math.min(delta, 1 / 30);
    const n = nightRef.current;
    n.clock += dt;
    let moving = false;
    const goal = n.target ? 1 : 0;
    n.value = still ? goal : THREE.MathUtils.damp(n.value, goal, 2.4, dt);
    if (Math.abs(n.value - goal) > 0.002) moving = true;
    photo.uniforms.uNight.value = n.value;

    lamps.forEach((l, i) => {
      const p = physics.current[i];
      const len = l.drop * viewH;
      const k = 22 / len;
      if (!still) {
        p.v += (-k * Math.sin(p.a) - 0.95 * p.v) * dt;
        p.a += p.v * dt;
        p.w += (-k * Math.sin(p.b) - 0.95 * p.w) * dt;
        p.b += p.w * dt;
        if (Math.abs(p.v) + Math.abs(p.w) + Math.abs(p.a) + Math.abs(p.b) > 0.005) moving = true;
      }
      const litGoal = n.clock > p.delay || still ? goal : 0;
      p.lit = still ? goal : THREE.MathUtils.damp(p.lit, litGoal, 5, dt);
      if (Math.abs(p.lit - goal) > 0.003) moving = true;

      // Lowered from the ceiling on its cord: y is how much of the cord is still wound in.
      const depth = (CAM_Z - l.z) / CAM_Z;
      if (p.y || p.vy) {
        if (n.clock > i * 0.14) {
          p.vy += (-34 * p.y - 8.6 * p.vy) * dt;
          p.y += p.vy * dt;
        }
        if (Math.abs(p.y) + Math.abs(p.vy) < 0.0015) p.y = p.vy = 0;
        moving = true;
      }
      const g = groups.current[i];
      if (g) {
        g.rotation.set(p.b, 0, p.a);
        g.position.y = (viewH * depth) / 2 + 0.6 + p.y * (len * depth + 0.8);
      }
      glass[i].emissiveIntensity = 0.09 + p.lit * 0.67;
      glow[i].color.setRGB(0.22 + p.lit * 2.2, 0.17 + p.lit * 1.55, 0.12 + p.lit * 0.8);
      const h = halos.current[i];
      if (h) h.material.opacity = p.lit * 0.85;
      const b = bulbs.current[i];
      if (b) {
        b.updateWorldMatrix(true, false);
        tmp.setFromMatrixPosition(b.matrixWorld).project(camera);
        photo.uniforms.uLamp.value[i].set(tmp.x * 0.5 + 0.5, tmp.y * 0.5 + 0.5, p.lit);
      }
    });
    if (moving) invalidate();
  });

  return (
    <>
      <directionalLight position={[-4, 3, 6]} intensity={1.1} color="#dfe8ee" />
      <mesh position={[0, 0, PHOTO_Z]} material={photo}>
        <planeGeometry args={[photoH * aspect, photoH]} />
      </mesh>
      {lamps.map((l, i) => {
        const depth = (CAM_Z - l.z) / CAM_Z;
        const vh = viewH * depth;
        const len = l.drop * vh - l.s;
        return (
          <group key={i} position={[l.x * vh * aspect, vh / 2 + 0.6, l.z]} ref={(g) => { groups.current[i] = g; }}>
            <mesh position={[0, -(len + 0.6) / 2, 0]} material={black}>
              <cylinderGeometry args={[0.014, 0.014, len + 0.6, 8]} />
            </mesh>
            <group position={[0, -(len + 0.6), 0]} scale={l.s}>
              <mesh material={brass} position={[0, 0.33, 0]}><cylinderGeometry args={[0.03, 0.05, 0.1, 24]} /></mesh>
              <mesh material={black} position={[0, 0.055, 0]}><sphereGeometry args={[0.245, 48, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /></mesh>
              <mesh material={black} position={[0, 0.005, 0]}><cylinderGeometry args={[0.245, 0.262, 0.1, 48]} /></mesh>
              <mesh material={brass} position={[0, -0.05, 0]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.258, 0.011, 12, 64]} /></mesh>
              <mesh material={brass} position={[0, -0.13, 0]}><cylinderGeometry args={[0.06, 0.06, 0.28, 24]} /></mesh>
              <mesh geometry={shade} material={glass[i]} />
              <mesh geometry={filament} material={glow[i]} position={[0, -0.42, 0]} scale={[1, 1.3, 1]} ref={(m) => { bulbs.current[i] = m; }} />
              <sprite position={[0, -0.46, 0.5]} scale={2.7} ref={(s) => { halos.current[i] = s; }}>
                <spriteMaterial map={halo} blending={THREE.AdditiveBlending} transparent depthWrite={false} depthTest={false} opacity={0} />
              </sprite>
            </group>
          </group>
        );
      })}
    </>
  );
}

export default function LampScene({ night, narrow, still, onReady }: { night: boolean; narrow: boolean; still: boolean; onReady: () => void }) {
  return (
    <Canvas
      key={narrow ? "narrow" : "wide"}
      frameloop="demand"
      dpr={[1, narrow ? 1.5 : 1.75]}
      camera={{ fov: FOV, position: [0, 0, CAM_Z], near: 1, far: 30 }}
      gl={{ antialias: true, alpha: false, powerPreference: "high-performance", toneMapping: THREE.NeutralToneMapping }}
      style={{ touchAction: "pan-y" }}
      aria-hidden="true"
      fallback={null}
    >
      <Scene night={night} narrow={narrow} still={still} />
      <Ready onReady={onReady} />
    </Canvas>
  );
}

/** Reveal the canvas only after the photo has loaded and a full frame has been drawn. */
function Ready({ onReady }: { onReady: () => void }) {
  const done = useRef(false);
  const frames = useRef(0);
  const { scene, invalidate } = useThree();
  useFrame(() => {
    if (done.current) return;
    if (scene.environment && ++frames.current > 1) {
      done.current = true;
      onReady();
    } else invalidate();
  });
  return null;
}
