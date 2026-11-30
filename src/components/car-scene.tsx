"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/examples/jsm/loaders/DRACOLoader.js";
import { KTX2Loader } from "three/examples/jsm/loaders/KTX2Loader.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";
import { HDRLoader } from "three/examples/jsm/loaders/HDRLoader.js";
import { GroundedSkybox } from "three/examples/jsm/objects/GroundedSkybox.js";

/* The home-page film, in daylight. A photo-real cab parked on a sunlit road (Poly Haven "Sunny Country
   Road", CC0, projected onto the ground). Scroll progress 0–1 moves the camera around the cab, opens the
   driver's door and settles it in the driver's seat, where real driving footage plays outside.
   World frame: cab front faces +z, its right (driver's, RHD) side is -x, ground at y = 0. */

// Everything model-specific lives here, so a different cab model is a one-place change.
// Model: "Hyundai Creta" by Milan_reVel1 (Sketchfab, CC Attribution), via the pedrosoandre/carros library.
// In its own frame the nose points to -x, the driver's (right-hand-drive) side is -z, and the tyres
// touch y = -0.33; we lift it so the ground is y = 0 and keep its axes as the world's.
export const CAB = {
  url: "/models/cab/cab.glb",
  lift: 0.33,
  // each front door: parts inside this outline (car frame) are hinged together at its front edge
  doors: [
    { x: [0.4, 1.62], z: [-1.1, -0.58], hinge: [0.43, -0.8], open: 1.05 }, // driver's (front right)
    { x: [0.4, 1.62], z: [0.58, 1.1], hinge: [0.43, 0.8], open: -1.05 }, // front left
  ],
  paint: ["carpaint"],
  glass: ["Windows"], // made clear-tinted so the road shows through from inside
  plate: "LicensePlate",
  screen: "display_texture_1_display_0",
  mirrors: ["mirror_non_texture_Chrome_0", "SIDEMIRRORR_006_Chrome_0", "SIDEMIRRORL_006_Chrome_0"],
  rearMirror: "mirror_non_texture_Chrome_0",
  // steering wheel: parts inside this box (car frame, after the lift) turn together about the column
  wheel: { x: [0.74, 1.04], y: [0.85, 1.3], z: [-0.62, -0.1], axis: [0.893, 0.449, 0] as [number, number, number], center: [0.873, 1.066, -0.36] as [number, number, number] }, // measured from the rim // centre touchscreen: it lights up and anchors the "Where to?" panel
  center: [1.27, 0.6, 0] as [number, number, number],
  eye: [1.42, 1.3, -0.36] as [number, number, number], // behind the steering wheel
};
const SKY_TURN = 0.6; // turns the photographed road to run under the cab
const SKY_SHIFT = 2.4; // slides the photographed ground so the road sits under the cab (metres, +z)

const C = CAB.center;
const SHOTS: { at: number; pos: [number, number, number]; look: [number, number, number]; fov: number }[] = [
  { at: 0.0, pos: [C[0] - 9, 2.1, -7.5], look: C, fov: 30 }, // far: the cab on the green, framed by the letters
  { at: 0.16, pos: [C[0] - 5, 1.6, -4.4], look: C, fov: 34 }, // flown in through the name
  { at: 0.3, pos: [C[0] - 0.6, 1.8, -6.2], look: [1.0, 0.75, 0], fov: 36 }, // alongside the driver's side
  { at: 0.42, pos: [0.95, 1.55, -3.4], look: [1.0, 1.0, -0.6], fov: 42 },
  { at: 0.54, pos: [1.15, 1.45, -2.2], look: [1.0, 1.2, -0.6], fov: 50 }, // doors swinging open
  { at: 0.62, pos: [1.3, 1.4, -1.15], look: [0.7, 1.3, -0.45], fov: 58 }, // through the doorway
  { at: 0.72, pos: CAB.eye, look: [-8, 0.75, CAB.eye[2]], fov: 66 }, // driver's seat, looking ahead at the road
];

const smooth = (a: number, b: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

function plateTexture() {
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 256;
  const g = c.getContext("2d")!;
  g.fillStyle = "#111";
  g.beginPath();
  g.roundRect(0, 0, 1024, 256, 36);
  g.fill();
  g.fillStyle = "#ffc72c";
  g.beginPath();
  g.roundRect(14, 14, 996, 228, 26);
  g.fill();
  g.fillStyle = "#111";
  g.font = "900 150px Impact, 'Arial Black', sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("MH12 APEKSHA", 512, 136);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.flipY = false; // glTF UV convention
  t.anisotropy = 8;
  return t;
}

function contactShadow() {
  const c = document.createElement("canvas");
  c.width = c.height = 256;
  const g = c.getContext("2d")!;
  const grad = g.createRadialGradient(128, 128, 10, 128, 128, 128);
  grad.addColorStop(0, "rgba(0,0,0,0.75)");
  grad.addColorStop(0.55, "rgba(0,0,0,0.35)");
  grad.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(5.6, 2.7), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(1.27, 0.005, 0);
  m.renderOrder = 1;
  return m;
}

// fullSky: after the cab is in, swap the 512px sky for the 6.4 MB 2k one. By default only on screens
// 768px and wider: on a phone the small sky looks the same and saves 6 MB of data.
export function CarScene({ progress, className, onReady, screenAnchor, fullSky }: { progress: React.RefObject<number>; className?: string; onReady?: (cabLoaded: boolean) => void; screenAnchor?: React.RefObject<HTMLElement | null>; fullSky?: boolean }) {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current!;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.0;
    el.appendChild(renderer.domElement);
    renderer.domElement.style.cssText = "width:100%;height:100%;display:block";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.05, 500);
    let disposed = false;
    const disposables: { dispose: () => void }[] = [];

    // sky + ground from the HDRI; the same image lights the car. A 512px copy (0.4 MB) shows first,
    // then the full 2k one (6.4 MB) replaces it once the cab is in. See scripts/downsample-hdr.mjs.
    const applyHdr = (hdr: THREE.DataTexture) => {
      if (disposed) return hdr.dispose();
      hdr.mapping = THREE.EquirectangularReflectionMapping;
      const old = scene.environment;
      scene.environment = hdr;
      mirror.envMap = hdr;
      mirror.needsUpdate = true;
      scene.environmentRotation.y = SKY_TURN;
      if (skybox) {
        const mat = skybox.material as THREE.MeshBasicMaterial;
        mat.map = hdr;
        mat.needsUpdate = true;
      } else {
        const sky = new GroundedSkybox(hdr, 2.2, 60);
        sky.position.set(0, 2.2 - 0.01, SKY_SHIFT);
        sky.rotation.y = SKY_TURN;
        scene.add(sky);
        skybox = sky;
      }
      old?.dispose();
      disposables.push(hdr);
      render();
    };
    let fullHdr = false;
    new HDRLoader().load("/models/env/sunny_country_road_512.hdr", (hdr) => (fullHdr ? hdr.dispose() : applyHdr(hdr)));
    const wantFullSky = fullSky ?? window.matchMedia("(min-width: 768px)").matches;
    const loadFullHdr = () =>
      wantFullSky &&
      new HDRLoader().load("/models/env/sunny_country_road_2k.hdr", (hdr) => {
        fullHdr = true;
        applyHdr(hdr);
      });

    // the car
    const draco = new DRACOLoader().setDecoderPath("/decoders/draco/");
    const ktx2 = new KTX2Loader().setTranscoderPath("/decoders/basis/").detectSupport(renderer);
    disposables.push(draco, ktx2);
    const loader = new GLTFLoader().setDRACOLoader(draco).setKTX2Loader(ktx2).setMeshoptDecoder(MeshoptDecoder);
    const doors: { node: THREE.Object3D; axis: "x" | "y" | "z"; open: number }[] = [];
    let car: THREE.Object3D | null = null;
    let screenMesh: THREE.Mesh | null = null;
    let wheelPivot: THREE.Object3D | null = null;
    const mirrorMeshes: THREE.Mesh[] = [];

    // Mirror glass faces backwards, so its plane is spanned by y (up) and z (across): give it clean UVs
    // across that plane, so the road footage fills each mirror without distortion.
    const mirrorUVs = (mesh: THREE.Mesh) => {
      const pos = mesh.geometry.attributes.position;
      const v = new THREE.Vector3();
      const pts: THREE.Vector3[] = [];
      for (let i = 0; i < pos.count; i++) pts.push(v.fromBufferAttribute(pos, i).applyMatrix4(mesh.matrixWorld).clone());
      const b = new THREE.Box3().setFromPoints(pts);
      const uv = new Float32Array(pos.count * 2);
      pts.forEach((q, i) => {
        uv[i * 2] = (b.max.z - q.z) / (b.max.z - b.min.z || 1);
        uv[i * 2 + 1] = (q.y - b.min.y) / (b.max.y - b.min.y || 1);
      });
      mesh.geometry.setAttribute("uv", new THREE.BufferAttribute(uv, 2));
    };

    // The mirrors show the road footage, flipped like a reflection and cropped to the road surface.
    const roadVideo = document.createElement("video");
    Object.assign(roadVideo, { muted: true, loop: true, playsInline: true, preload: "none", crossOrigin: "anonymous" });
    roadVideo.src = roadVideo.canPlayType('video/mp4; codecs="avc1.4d401f"') ? "/videos/drive.mp4" : "/videos/drive.webm";
    const mirrorTex = (repeatX: number, repeatY: number, offX: number, offY: number) => {
      const t = new THREE.VideoTexture(roadVideo);
      t.colorSpace = THREE.SRGBColorSpace;
      t.wrapS = THREE.RepeatWrapping;
      t.repeat.set(-repeatX, repeatY); // negative = flipped, as in a mirror
      t.offset.set(offX + repeatX, offY);
      disposables.push(t);
      return new THREE.MeshBasicMaterial({ map: t, color: 0xdcdcdc, toneMapped: false });
    };
    const rearMat = mirrorTex(0.62, 0.24, 0.19, 0.2); // wide rear-view: a strip of road and verge
    const sideMat = mirrorTex(0.36, 0.5, 0.58, 0.0); // side mirror: the road edge and shoulder
    disposables.push(rearMat, sideMat);
    let mirrorsLive = false;
    const wheelAxis = new THREE.Vector3(...CAB.wheel.axis).normalize();
    let steer = 0;
    const screenTop = new THREE.Vector3();
    const glow = new THREE.Color(0x5a7da8);

    const paint = new THREE.MeshPhysicalMaterial({ color: 0xf1f1ec, metalness: 0.35, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 }); // pearl white
    const glass = new THREE.MeshPhysicalMaterial({ color: 0x1a1f24, metalness: 0, roughness: 0.05, transparent: true, opacity: 0.22, depthWrite: false, side: THREE.DoubleSide, envMapIntensity: 1.4 });
    // mirror glass: reflects the sunlit road (the HDR) and slides as you drive
    const mirror = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 1, roughness: 0.02 });
    disposables.push(paint, glass, mirror);

    loader.load(CAB.url, (gltf) => {
      if (disposed) return;
      car = gltf.scene;
      car.position.y = CAB.lift;
      car.updateMatrixWorld(true);
      const plate = plateTexture();
      disposables.push(plate);

      // gather each front door's loose parts onto a hinge so the whole door swings as one piece
      const root = car.getObjectByName("RootNode") ?? car;
      const box = new THREE.Box3();
      for (const d of CAB.doors) {
        const pivot = new THREE.Object3D();
        pivot.position.set(d.hinge[0], 0, d.hinge[1]);
        car.add(pivot);
        pivot.updateMatrixWorld(true);
        for (const part of [...root.children]) {
          box.setFromObject(part);
          if (box.isEmpty()) continue;
          const inside = box.min.x >= d.x[0] && box.max.x <= d.x[1] && box.min.z >= d.z[0] && box.max.z <= d.z[1] && box.min.y > CAB.lift + 0.03;
          if (inside) pivot.attach(part);
        }
        doors.push({ node: pivot, axis: "y", open: d.open });
      }

      // steering wheel: gather its parts onto a pivot at the wheel's centre
      {
        const w = CAB.wheel;
        const parts: THREE.Object3D[] = [];
        for (const part of [...root.children]) {
          box.setFromObject(part);
          if (box.isEmpty()) continue;
          if (box.min.x >= w.x[0] && box.max.x <= w.x[1] && box.min.y >= w.y[0] && box.max.y <= w.y[1] && box.min.z >= w.z[0] && box.max.z <= w.z[1]) {
            parts.push(part);
          }
        }
        if (parts.length) {
          wheelPivot = new THREE.Object3D();
          wheelPivot.position.set(...w.center); // world coords → the car's frame
          car.worldToLocal(wheelPivot.position);
          car.add(wheelPivot);
          wheelPivot.updateMatrixWorld(true);
          for (const part of parts) wheelPivot.attach(part);
        }
      }

      car.traverse((o) => {
        const mesh = o as THREE.Mesh;
        if (!mesh.isMesh) return;
        mesh.castShadow = true;
        if (CAB.mirrors.includes(mesh.name)) {
          mirrorUVs(mesh);
          mesh.material = mirror;
          mirrorMeshes.push(mesh);
          return;
        }
        const mat = mesh.material as THREE.MeshPhysicalMaterial;
        if (!mat?.name) return;
        if (CAB.paint.includes(mat.name)) mesh.material = paint;
        else if (CAB.glass.includes(mat.name)) mesh.material = glass;
        else if (mat.name === CAB.plate) {
          mat.map = plate;
          mat.color?.setHex(0xffffff);
          mat.needsUpdate = true;
        }
      });
      screenMesh = (car.getObjectByName(CAB.screen) as THREE.Mesh) ?? null;
      if (screenMesh) screenMesh.material = (screenMesh.material as THREE.Material).clone(); // light only this screen
      scene.add(car, contactShadow());
      if (process.env.NODE_ENV !== "production") (window as unknown as Record<string, unknown>).__apk = { THREE, car, camera };
      onReady?.(true);
      loadFullHdr();
      render();
    }, undefined, () => {
      onReady?.(false);
      loadFullHdr();
    }); // no cab file yet: the hero shows the cab photo instead

    let skybox: THREE.Mesh | null = null;

    // camera path
    const posCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.pos)));
    const lookCurve = new THREE.CatmullRomCurve3(SHOTS.map((s) => new THREE.Vector3(...s.look)));
    const shotAt = (p: number) => {
      const last = SHOTS.length - 1;
      if (p >= SHOTS[last].at) return { u: 1, fov: SHOTS[last].fov };
      let i = 0;
      while (p > SHOTS[i + 1].at) i++;
      const t = smooth(SHOTS[i].at, SHOTS[i + 1].at, p);
      return { u: (i + t) / last, fov: SHOTS[i].fov + (SHOTS[i + 1].fov - SHOTS[i].fov) * t };
    };
    const look = new THREE.Vector3();
    const centre = new THREE.Vector3(...CAB.center);
    const up = new THREE.Vector3(0, 1, 0);

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const onMove = (e: PointerEvent) => {
      mouse.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    let p = 0;
    let narrow = false;
    let idle = 0;

    function frame(dt: number) {
      p += ((progress.current ?? 0) - p) * Math.min(1, dt * 6);
      if (dt === 0) p = progress.current ?? 0;
      idle += dt;
      mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3);
      mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);

      const { u, fov } = shotAt(p);
      const outside = 1 - smooth(0.58, 0.72, p);
      camera.position.copy(posCurve.getPoint(u));
      lookCurve.getPoint(u, look);
      // a slow drift while parked, plus a little pointer parallax
      const orbit = Math.sin(idle * 0.15) * 0.25 * outside + mouse.sx * 0.35 * outside;
      camera.position.sub(centre).applyAxisAngle(up, orbit * 0.15).add(centre);
      camera.position.y -= mouse.sy * 0.15 * outside;
      look.z += steer * 1.4 * (1 - outside);
      look.y -= mouse.sy * 0.4 * (1 - outside);
      if (narrow) camera.position.multiplyScalar(1 + 0.6 * outside);
      camera.lookAt(look);
      camera.fov = fov + (narrow ? 10 : 0);
      camera.updateProjectionMatrix();

      // seated: the road rumbles through the cabin, and the footage takes over the view
      const seated = smooth(0.66, 0.74, p);
      if (seated > 0) {
        camera.position.y += (Math.sin(idle * 23) * 0.0015 + Math.sin(idle * 7.3) * 0.002) * seated;
        camera.rotation.z += Math.sin(idle * 1.7) * 0.004 * seated;
      }
      // seated: the sky and ground switch off and the page's driving video shows through the glass
      if (skybox) skybox.visible = seated < 0.5;

      // the touchscreen wakes up, and the page's menu panel is pinned to it
      if (screenMesh) {
        const m = screenMesh.material as THREE.MeshStandardMaterial;
        m.emissive?.copy(glow).multiplyScalar(seated * 1.6);
        const anchor = screenAnchor?.current;
        if (anchor) {
          const b = new THREE.Box3().setFromObject(screenMesh);
          screenTop.set((b.min.x + b.max.x) / 2, b.max.y, (b.min.z + b.max.z) / 2).project(camera);
          anchor.style.setProperty("--sx", `${((screenTop.x + 1) / 2) * 100}%`);
          anchor.style.setProperty("--sy", `${((1 - screenTop.y) / 2) * 100}%`);
        }
      }

      // the wheel follows the winding ghat road, and the pointer: move left/right to steer
      const target = seated * (Math.sin(idle * 0.5) * 0.35 + Math.sin(idle * 0.17 + 1) * 0.25 + mouse.sx * 0.65);
      steer += (target - steer) * Math.min(1, dt * 3);
      if (wheelPivot) wheelPivot.quaternion.setFromAxisAngle(wheelAxis, -steer);
      camera.rotation.z += steer * 0.025; // body roll into the curve
      mirror.envMapRotation.y = SKY_TURN + idle * 0.25 * seated;
      // once seated, the mirrors switch to the moving road
      const wantLive = seated > 0.3;
      if (wantLive !== mirrorsLive) {
        mirrorsLive = wantLive;
        for (const m of mirrorMeshes) m.material = wantLive ? (m.name === CAB.rearMirror ? rearMat : sideMat) : mirror;
        if (wantLive) {
          roadVideo.preload = "auto";
          roadVideo.play().catch(() => {});
        } else roadVideo.pause();
      }

      const open = smooth(0.4, 0.56, p) * (1 - smooth(0.72, 0.8, p));
      for (const d of doors) d.node.rotation[d.axis] = d.open * open;
      render();
    }

    function render() {
      renderer.render(scene, camera);
    }

    const resize = () => {
      const { width, height } = el.getBoundingClientRect();
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / height;
      narrow = width / height < 0.8;
      frame(0);
    };
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();

    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(el);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (visible && !document.hidden) frame(reduced ? 0 : dt);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      disposed = true;
      roadVideo.pause();
      roadVideo.removeAttribute("src");
      roadVideo.load();
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        m.geometry?.dispose();
        (Array.isArray(m.material) ? m.material : [m.material]).forEach((mat) => mat?.dispose());
      });
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} aria-hidden className={className} />;
}
