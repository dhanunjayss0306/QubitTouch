import { useEffect, useRef } from "react";

export default function BlochSphere({ vector }) {
  const ref = useRef(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    const size = canvas.width;
    const centre = size / 2;
    const radius = size / 2 - 24;
    ctx.clearRect(0, 0, size, size);

    ctx.strokeStyle = "#D2D2D7";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(centre, centre, radius, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.ellipse(centre, centre, radius, radius * 0.32, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(centre, centre - radius);
    ctx.lineTo(centre, centre + radius);
    ctx.stroke();

    ctx.fillStyle = "#1D1D1F";
    ctx.font = "600 13px Inter, sans-serif";
    ctx.fillText("|0⟩", centre - 10, centre - radius - 6);
    ctx.fillText("|1⟩", centre - 10, centre + radius + 16);

    const { x = 0, y = 0, z = 1 } = vector || {};
    // Simple projection: x right, z up, y into a slight diagonal.
    const px = centre + (x + y * 0.35) * radius;
    const py = centre - (z - y * 0.18) * radius;
    ctx.strokeStyle = "#0071E3";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(centre, centre);
    ctx.lineTo(px, py);
    ctx.stroke();
    ctx.fillStyle = "#0071E3";
    ctx.beginPath();
    ctx.arc(px, py, 5, 0, Math.PI * 2);
    ctx.fill();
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
