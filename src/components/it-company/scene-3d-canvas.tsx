"use client";

import React, { useEffect, useRef } from "react";

export type SceneMode = "globe" | "prism" | "cube";

interface Scene3DCanvasProps {
  mode: SceneMode;
  className?: string;
}

interface Vec3 {
  x: number;
  y: number;
  z: number;
}

interface Edge {
  a: number;
  b: number;
}

function buildGlobeGeometry(): { vertices: Vec3[]; edges: Edge[]; nodes: Vec3[] } {
  const vertices: Vec3[] = [];
  const edges: Edge[] = [];
  const rings = 9;
  const segments = 18;
  const radius = 1.25;

  for (let i = 0; i <= rings; i++) {
    const phi = (i / rings) * Math.PI;
    const y = Math.cos(phi) * radius;
    const r = Math.sin(phi) * radius;
    for (let j = 0; j < segments; j++) {
      const theta = (j / segments) * Math.PI * 2;
      vertices.push({
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
      });
    }
  }

  for (let i = 0; i <= rings; i++) {
    for (let j = 0; j < segments; j++) {
      const idx = i * segments + j;
      const nextJ = i * segments + ((j + 1) % segments);
      if (i > 0 && i < rings) {
        edges.push({ a: idx, b: nextJ });
      }
      if (i < rings) {
        edges.push({ a: idx, b: (i + 1) * segments + j });
      }
    }
  }

  // Highlighted landmark nodes around the globe
  const nodes: Vec3[] = [
    { x: 0.9, y: 0.72, z: 0.55 },
    { x: -0.95, y: 0.4, z: 0.72 },
    { x: 0.15, y: -0.82, z: 0.92 },
    { x: -0.35, y: 0.98, z: -0.68 },
    { x: 0.78, y: -0.45, z: -0.88 },
  ];

  return { vertices, edges, nodes };
}

function buildIcosahedronGeometry(): { vertices: Vec3[]; edges: Edge[]; nodes: Vec3[] } {
  const phi = (1 + Math.sqrt(5)) / 2;
  const raw: Vec3[] = [
    { x: -1, y: phi, z: 0 },
    { x: 1, y: phi, z: 0 },
    { x: -1, y: -phi, z: 0 },
    { x: 1, y: -phi, z: 0 },
    { x: 0, y: -1, z: phi },
    { x: 0, y: 1, z: phi },
    { x: 0, y: -1, z: -phi },
    { x: 0, y: 1, z: -phi },
    { x: phi, y: 0, z: -1 },
    { x: phi, y: 0, z: 1 },
    { x: -phi, y: 0, z: -1 },
    { x: -phi, y: 0, z: 1 },
  ];

  const scale = 0.72;
  const outer = raw.map((v) => ({ x: v.x * scale, y: v.y * scale, z: v.z * scale }));
  const inner = raw.map((v) => ({ x: v.x * scale * 0.52, y: v.y * scale * 0.52, z: v.z * scale * 0.52 }));
  const vertices = [...outer, ...inner];
  const edges: Edge[] = [];

  for (let i = 0; i < outer.length; i++) {
    for (let j = i + 1; j < outer.length; j++) {
      const dx = outer[i].x - outer[j].x;
      const dy = outer[i].y - outer[j].y;
      const dz = outer[i].z - outer[j].z;
      const dist = Math.hypot(dx, dy, dz);
      if (dist < 1.55) {
        edges.push({ a: i, b: j });
        edges.push({ a: i + 12, b: j + 12 });
      }
    }
    edges.push({ a: i, b: i + 12 });
  }

  return { vertices, edges, nodes: outer.slice(0, 6) };
}

function buildCubeLatticeGeometry(): { vertices: Vec3[]; edges: Edge[]; nodes: Vec3[] } {
  const vertices: Vec3[] = [];
  const edges: Edge[] = [];
  const levels = [-0.95, 0, 0.95];

  const idxOf = (xi: number, yi: number, zi: number) => xi * 9 + yi * 3 + zi;

  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 0; z < 3; z++) {
        vertices.push({ x: levels[x], y: levels[y], z: levels[z] });
      }
    }
  }

  for (let x = 0; x < 3; x++) {
    for (let y = 0; y < 3; y++) {
      for (let z = 0; z < 3; z++) {
        const a = idxOf(x, y, z);
        if (x + 1 < 3) edges.push({ a, b: idxOf(x + 1, y, z) });
        if (y + 1 < 3) edges.push({ a, b: idxOf(x, y + 1, z) });
        if (z + 1 < 3) edges.push({ a, b: idxOf(x, y, z + 1) });
      }
    }
  }

  const nodes: Vec3[] = [
    { x: -0.95, y: -0.95, z: -0.95 },
    { x: 0.95, y: -0.95, z: 0.95 },
    { x: -0.95, y: 0.95, z: 0.95 },
    { x: 0.95, y: 0.95, z: -0.95 },
    { x: 0, y: 0, z: 0 },
  ];

  return { vertices, edges, nodes };
}

function rotatePoint(p: Vec3, rx: number, ry: number, rz = 0): Vec3 {
  // Rotate around Y
  const cosY = Math.cos(ry);
  const sinY = Math.sin(ry);
  const x1 = p.x * cosY - p.z * sinY;
  const z1 = p.x * sinY + p.z * cosY;

  // Rotate around X
  const cosX = Math.cos(rx);
  const sinX = Math.sin(rx);
  const y2 = p.y * cosX - z1 * sinX;
  const z2 = p.y * sinX + z1 * cosX;

  if (rz === 0) return { x: x1, y: y2, z: z2 };

  const cosZ = Math.cos(rz);
  const sinZ = Math.sin(rz);
  return {
    x: x1 * cosZ - y2 * sinZ,
    y: x1 * sinZ + y2 * cosZ,
    z: z2,
  };
}

function createStarfield(count: number): Array<Vec3 & { size: number; speed: number }> {
  const stars: Array<Vec3 & { size: number; speed: number }> = [];
  for (let i = 0; i < count; i++) {
    // Deterministic pseudo-random distribution using golden angle
    const t = i / count;
    const angle = i * 2.399963229728653;
    const r = 1.65 + (i % 7) * 0.24;
    const y = (t - 0.5) * 3.1;
    stars.push({
      x: Math.cos(angle) * r,
      y,
      z: Math.sin(angle) * r,
      size: 1.5 + (i % 4) * 0.85,
      speed: 0.4 + (i % 5) * 0.14,
    });
  }
  return stars;
}

const ORBITAL_RING_COUNT = 52;

function makeRing(radius: number, tiltX: number, tiltZ: number): Vec3[] {
  const pts: Vec3[] = [];
  for (let i = 0; i < ORBITAL_RING_COUNT; i++) {
    const a = (i / ORBITAL_RING_COUNT) * Math.PI * 2;
    const base = { x: Math.cos(a) * radius, y: 0, z: Math.sin(a) * radius };
    pts.push(rotatePoint(base, tiltX, 0, tiltZ));
  }
  return pts;
}

export function Scene3DCanvas({ mode, className = "" }: Scene3DCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const modeRef = useRef<SceneMode>(mode);
  const interactionRef = useRef({
    dragging: false,
    lastX: 0,
    lastY: 0,
    velX: 0,
    velY: 0.0045,
    rotX: 0.34,
    rotY: 0.6,
    targetTiltX: 0,
    targetTiltY: 0,
  });

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const prefersReduced = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const geometries: Record<SceneMode, { vertices: Vec3[]; edges: Edge[]; nodes: Vec3[] }> = {
      globe: buildGlobeGeometry(),
      prism: buildIcosahedronGeometry(),
      cube: buildCubeLatticeGeometry(),
    };

    const ringA = makeRing(1.62, 0.42, 0.25);
    const ringB = makeRing(1.86, -0.58, 0.92);
    const ringC = makeRing(2.08, 1.12, -0.45);
    const stars = createStarfield(46);

    let width = 0;
    let height = 0;
    let rafId = 0;
    let time = 0;

    function resize() {
      if (!canvas || !ctx) return;
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = Math.max(rect.width, 1);
      height = Math.max(rect.height, 1);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    function project(p: Vec3, fov: number, camZ: number) {
      const depth = camZ - p.z;
      const scale = fov / Math.max(depth, 0.5);
      return {
        x: width / 2 + p.x * scale,
        y: height / 2 + p.y * scale,
        z: p.z,
        scale,
      };
    }

    function drawFrame() {
      if (!ctx) return;
      ctx.clearRect(0, 0, width, height);

      const st = interactionRef.current;
      if (!st.dragging && !prefersReduced) {
        st.rotY += st.velY;
        st.rotX += st.velX;
        st.velX *= 0.95;
        st.velY = st.velY * 0.985 + 0.0045 * 0.015;
      }

      const rx = st.rotX + st.targetTiltX;
      const ry = st.rotY + st.targetTiltY;
      const unit = Math.min(width, height) * 0.42;
      const fov = unit * 2.55;
      const camZ = 4.65;

      // Ambient royal purple radial core aura
      const aura = ctx.createRadialGradient(
        width / 2,
        height / 2,
        unit * 0.06,
        width / 2,
        height / 2,
        unit * 1.15
      );
      aura.addColorStop(0, "rgba(167, 139, 250, 0.34)");
      aura.addColorStop(0.45, "rgba(124, 58, 237, 0.14)");
      aura.addColorStop(1, "rgba(91, 33, 182, 0)");
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(width / 2, height / 2, unit * 1.15, 0, Math.PI * 2);
      ctx.fill();

      // Orbiting lavender starfield particles
      for (let i = 0; i < stars.length; i++) {
        const s = stars[i];
        const rp = rotatePoint(s, rx * 0.4 + 0.2, ry * 0.55 + time * 0.08 * s.speed);
        const pp = project(rp, fov, camZ);
        const alpha = Math.max(0.18, Math.min(0.85, (pp.z + 2.2) / 4));
        ctx.fillStyle =
          i % 3 === 0
            ? `rgba(91, 33, 182, ${alpha * 0.72})`
            : `rgba(139, 92, 246, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, s.size * (0.65 + (pp.z + 2) * 0.15), 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw tilted 3D orbital rings
      const rings = [
        { pts: ringA, color: "91, 33, 182", speed: 0.45, width: 1.5, satColor: "#5B21B6" },
        { pts: ringB, color: "124, 58, 237", speed: -0.32, width: 1.15, satColor: "#7C3AED" },
        { pts: ringC, color: "167, 139, 250", speed: 0.22, width: 1, satColor: "#A78BFA" },
      ];

      for (const ring of rings) {
        const projPts = ring.pts.map((pt) =>
          project(rotatePoint(pt, rx * 0.72, ry * 0.82 + time * ring.speed * 0.2), fov, camZ)
        );
        ctx.beginPath();
        for (let i = 0; i < projPts.length; i++) {
          const p = projPts[i];
          if (i === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(${ring.color}, 0.28)`;
        ctx.lineWidth = ring.width;
        ctx.stroke();

        // Orbiting glowing satellite node on each ring
        const satIndex =
          Math.floor(((time * 9 * Math.abs(ring.speed)) % projPts.length + projPts.length) % projPts.length);
        const sat = projPts[satIndex];
        ctx.fillStyle = ring.satColor;
        ctx.shadowColor = "rgba(124, 58, 237, 0.75)";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(sat.x, sat.y, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw active 3D geometry wireframe with depth-sorted alpha
      const geo = geometries[modeRef.current];
      const transformed = geo.vertices.map((v) => rotatePoint(v, rx, ry));
      const projected = transformed.map((v) => project(v, fov, camZ));

      const sortedEdges = geo.edges
        .map((edge) => ({
          a: projected[edge.a],
          b: projected[edge.b],
          avgZ: (projected[edge.a].z + projected[edge.b].z) * 0.5,
        }))
        .sort((e1, e2) => e1.avgZ - e2.avgZ);

      for (const edge of sortedEdges) {
        const depthNorm = Math.max(0, Math.min(1, (edge.avgZ + 1.45) / 2.9));
        const alpha = 0.14 + depthNorm * 0.72;
        const r = Math.round(167 - depthNorm * 76);
        const g = Math.round(139 - depthNorm * 106);
        const b = Math.round(250 - depthNorm * 68);
        ctx.strokeStyle = `rgba(${r}, ${g}, ${b}, ${alpha})`;
        ctx.lineWidth = 0.75 + depthNorm * 1.15;
        ctx.beginPath();
        ctx.moveTo(edge.a.x, edge.a.y);
        ctx.lineTo(edge.b.x, edge.b.y);
        ctx.stroke();
      }

      // Draw glowing royal purple & lavender vertices
      for (const p of projected) {
        const depthNorm = Math.max(0, Math.min(1, (p.z + 1.45) / 2.9));
        if (depthNorm < 0.35 && modeRef.current === "globe") continue;
        ctx.fillStyle = `rgba(91, 33, 182, ${0.22 + depthNorm * 0.65})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 1.3 + depthNorm * 1.7, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw pulsing landmark beacon nodes
      for (let i = 0; i < geo.nodes.length; i++) {
        const rp = rotatePoint(geo.nodes[i], rx, ry);
        const pp = project(rp, fov, camZ);
        const pulse = 1 + Math.sin(time * 2.8 + i * 1.4) * 0.35;
        ctx.strokeStyle = "rgba(167, 139, 250, 0.7)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 6.5 * pulse, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = "#5B21B6";
        ctx.beginPath();
        ctx.arc(pp.x, pp.y, 3.6, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = "#FFFFFF";
        ctx.beginPath();
        ctx.arc(pp.x - 1, pp.y - 1, 1.1, 0, Math.PI * 2);
        ctx.fill();
      }

      time += 0.016;
      if (!prefersReduced) {
        rafId = window.requestAnimationFrame(drawFrame);
      }
    }

    drawFrame();

    return () => {
      window.cancelAnimationFrame(rafId);
      ro.disconnect();
    };
  }, []);

  function handlePointerDown(e: React.PointerEvent<HTMLCanvasElement>) {
    e.currentTarget.setPointerCapture(e.pointerId);
    interactionRef.current.dragging = true;
    interactionRef.current.lastX = e.clientX;
    interactionRef.current.lastY = e.clientY;
  }

  function handlePointerMove(e: React.PointerEvent<HTMLCanvasElement>) {
    const st = interactionRef.current;
    if (st.dragging) {
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.rotY += dx * 0.0085;
      st.rotX += dy * 0.0085;
      st.velY = dx * 0.0022;
      st.velX = dy * 0.0022;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    st.targetTiltY = nx * 0.25;
    st.targetTiltX = -ny * 0.22;
  }

  function handlePointerUp(e: React.PointerEvent<HTMLCanvasElement>) {
    interactionRef.current.dragging = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore if already released
    }
  }

  function handlePointerLeave() {
    interactionRef.current.dragging = false;
    interactionRef.current.targetTiltX = 0;
    interactionRef.current.targetTiltY = 0;
  }

  return (
    <canvas
      ref={canvasRef}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerLeave={handlePointerLeave}
      aria-label="Interactive 3D worldbuilding scene — drag to orbit"
      className={`h-full w-full cursor-grab touch-none active:cursor-grabbing ${className}`}
    />
  );
}
