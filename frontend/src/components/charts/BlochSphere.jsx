import { useEffect, useRef } from "react";

/* Interactive 3D-projected Bloch Sphere with drag rotation, smooth LERP,
   cardinal state labels, HiDPI retina rendering, and purity readout. */
export default function BlochSphere({ vector }) {
  const ref = useRef(null);
  const viewRef = useRef({ yaw: -0.58, pitch: 0.34 });
  const dragRef = useRef(null);
  const currVec = useRef({ x: 0, y: 0, z: 1 });
  const targetVec = useRef({ x: 0, y: 0, z: 1 });
  const drawRef = useRef(null);
  const x = Number.isFinite(vector?.x) ? vector.x : 0;
  const y = Number.isFinite(vector?.y) ? vector.y : 0;
  const z = Number.isFinite(vector?.z) ? vector.z : 1;

  useEffect(() => {
    targetVec.current = { x, y, z };
    drawRef.current?.();
  }, [x, y, z]);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    if (!ctx) return undefined;
    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches ?? false;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cssSize = 276;
    canvas.width = cssSize * dpr;
    canvas.height = cssSize * dpr;
    canvas.style.width = `${cssSize}px`;
    canvas.style.height = `${cssSize}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const cx = cssSize / 2;
    const cy = cssSize / 2;
    const R = cssSize / 2 - 34;

    const project = (x, y, z) => {
      const { yaw, pitch } = viewRef.current;
      // Rotate around Z (yaw), then tilt X (pitch)
      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const x1 = x * cosY - y * sinY;
      const y1 = x * sinY + y * cosY;
      const cosP = Math.cos(pitch), sinP = Math.sin(pitch);
      const z2 = z * cosP - y1 * sinP;
      const depth = z * sinP + y1 * cosP;
      return { px: cx + x1 * R, py: cy - z2 * R, depth };
    };

    const drawGreatCircle = (fn, color, dash = [], width = 1) => {
      ctx.save();
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.setLineDash(dash);
      ctx.beginPath();
      for (let i = 0; i <= 72; i++) {
        const t = (i / 72) * Math.PI * 2;
        const [x, y, z] = fn(t);
        const { px, py } = project(x, y, z);
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.stroke();
      ctx.restore();
    };

    let raf = 0;
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(render);
    };
    const render = () => {
      raf = 0;
      const c = currVec.current;
      const t = targetVec.current;
      if (reducedMotion) {
        c.x = t.x;
        c.y = t.y;
        c.z = t.z;
      } else {
        c.x += (t.x - c.x) * 0.14;
        c.y += (t.y - c.y) * 0.14;
        c.z += (t.z - c.z) * 0.14;
      }

      ctx.clearRect(0, 0, cssSize, cssSize);

      // Pale shell and blue axes match the flat light interface.
      const grad = ctx.createRadialGradient(cx - 24, cy - 28, 8, cx, cy, R);
      grad.addColorStop(0, "rgba(245, 245, 247, 0.12)");
      grad.addColorStop(0.6, "rgba(210, 210, 215, 0.1)");
      grad.addColorStop(1, "rgba(245, 245, 247, 0.35)");
      ctx.beginPath();
      ctx.arc(cx, cy, R, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();
      ctx.strokeStyle = "rgba(134, 134, 139, 0.52)";
      ctx.lineWidth = 1.4;
      ctx.stroke();

      // Wireframe latitude/meridians
      drawGreatCircle((a) => [Math.cos(a), Math.sin(a), 0], "rgba(0, 113, 227, 0.35)", [4, 4], 1.1);
      drawGreatCircle((a) => [Math.cos(a), 0, Math.sin(a)], "rgba(134, 134, 139, 0.3)", [3, 4], 0.9);
      drawGreatCircle((a) => [0, Math.cos(a), Math.sin(a)], "rgba(210, 210, 215, 0.9)", [3, 4], 0.9);

      // Axes + Cardinal labels
      const axes = [
        [0, 0, 1, "|0⟩"], [0, 0, -1, "|1⟩"],
        [1, 0, 0, "|+⟩"], [-1, 0, 0, "|−⟩"],
        [0, 1, 0, "|+i⟩"], [0, -1, 0, "|−i⟩"],
      ];
      ctx.font = "600 11px Inter, sans-serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      axes.forEach(([x, y, z, lbl]) => {
        const p = project(x, y, z);
        const lp = project(x * 1.18, y * 1.18, z * 1.18);
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(p.px, p.py);
         ctx.strokeStyle = "rgba(134, 134, 139, 0.35)";
        ctx.lineWidth = 0.9;
        ctx.stroke();
        ctx.fillStyle = z !== 0 ? "#1d1d1f" : "#6e6e73";
        ctx.fillText(lbl, lp.px, lp.py);
      });

      // Projection line down to equatorial plane
      const tip = project(c.x, c.y, c.z);
      const eq = project(c.x, c.y, 0);
      ctx.save();
      ctx.setLineDash([3, 3]);
      ctx.strokeStyle = "rgba(0, 113, 227, 0.48)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(tip.px, tip.py);
      ctx.lineTo(eq.px, eq.py);
      ctx.lineTo(cx, cy);
      ctx.stroke();
      ctx.restore();

      // Statevector ray and marked tip
      ctx.save();
      ctx.strokeStyle = "#0071e3";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(tip.px, tip.py);
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(tip.px, tip.py, 5.5, 0, Math.PI * 2);
      ctx.fillStyle = "#0071e3";
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();

      // Origin dot
      ctx.beginPath();
      ctx.arc(cx, cy, 2.5, 0, Math.PI * 2);
      ctx.fillStyle = "#6e6e73";
      ctx.fill();

      const remaining = Math.abs(t.x - c.x) + Math.abs(t.y - c.y) + Math.abs(t.z - c.z);
      if (!reducedMotion && remaining > 0.002) schedule();
    };

    drawRef.current = schedule;
    schedule();
    return () => cancelAnimationFrame(raf);
  }, []);

  const onPointerDown = (e) => {
    dragRef.current = { x: e.clientX, y: e.clientY, ...viewRef.current };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const onPointerMove = (e) => {
    if (!dragRef.current) return;
    const dx = e.clientX - dragRef.current.x;
    const dy = e.clientY - dragRef.current.y;
    viewRef.current.yaw = dragRef.current.yaw + dx * 0.01;
    viewRef.current.pitch = Math.max(-1.2, Math.min(1.2, dragRef.current.pitch + dy * 0.01));
    drawRef.current?.();
  };
  const onPointerUp = () => { dragRef.current = null; };

  const purity = Math.min(1, Math.hypot(x, y, z));

  return (
    <div className="bloch">
      <div className="card-head" style={{ width: "100%", marginBottom: 4 }}>
        <h3 style={{ margin: 0 }}>Bloch sphere · q0</h3>
        <span className="muted" style={{ fontSize: "0.74rem" }}>Drag to rotate</span>
      </div>
      <canvas
        ref={ref}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
        aria-label="Interactive 3D Bloch sphere for qubit 0"
      />
      <div className="bloch-readout">
        <div className="bloch-metric"><span>X</span><strong>{x.toFixed(2)}</strong></div>
        <div className="bloch-metric"><span>Y</span><strong>{y.toFixed(2)}</strong></div>
        <div className="bloch-metric"><span>Z</span><strong>{z.toFixed(2)}</strong></div>
        <div className="bloch-metric"><span>|r|</span><strong>{purity.toFixed(2)}</strong></div>
      </div>
      <p className="muted" style={{ fontSize: "0.8rem", margin: 0 }}>
        Pure states sit on the shell (|r| = 1). Entangled qubits shrink toward the centre.
      </p>
    </div>
  );
}
