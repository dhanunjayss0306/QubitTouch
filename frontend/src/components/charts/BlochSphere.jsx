import { useEffect, useRef } from "react";

export default function BlochSphere({ vector }) {
  const ref = useRef(null);
  const current = useRef({ x: 0, y: 0, z: 1 });

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return undefined;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const centre = size / 2;
    const radius = size / 2 - 24;
    const target = { x: vector?.x || 0, y: vector?.y || 0, z: vector?.z ?? 1 };
    let frame;

    const draw = () => {
      const c = current.current;
      // Animate only while moving; stop RAF once converged (idle = no CPU).
      c.x += (target.x - c.x) * 0.18;
      c.y += (target.y - c.y) * 0.18;
      c.z += (target.z - c.z) * 0.18;
      const moving =
        Math.abs(target.x - c.x) + Math.abs(target.y - c.y) +
          Math.abs(target.z - c.z) > 1e-4;

      ctx.clearRect(0, 0, size, size);
      ctx.strokeStyle = "#D2D2D7";
      ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(centre, centre, radius, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(centre, centre, radius, radius * 0.32, 0, 0, Math.PI * 2); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(centre, centre - radius); ctx.lineTo(centre, centre + radius); ctx.stroke();
      ctx.fillStyle = "#1D1D1F";
      ctx.font = "600 13px Inter, sans-serif";
      ctx.fillText("|0⟩", centre - 10, centre - radius - 6);
      ctx.fillText("|1⟩", centre - 10, centre + radius + 16);
      const px = centre + (c.x + c.y * 0.35) * radius;
      const py = centre - (c.z - c.y * 0.18) * radius;
      ctx.strokeStyle = "#0071E3"; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(centre, centre); ctx.lineTo(px, py); ctx.stroke();
      ctx.fillStyle = "#0071E3";
      ctx.beginPath(); ctx.arc(px, py, 5, 0, Math.PI * 2); ctx.fill();

      if (moving) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [vector]);

  return (
    <div className="bloch">
      <h3>Bloch sphere, q0</h3>
      <canvas ref={ref} width={240} height={240} />
      <p className="muted">
        Entangled qubits have no single pure state, so the arrow shrinks
        toward the centre.
      </p>
    </div>
  );
}
