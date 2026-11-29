type OpeningState = "waiting" | "answered" | "reed";

export function openingAtlas(
  canvas: HTMLCanvasElement,
): (state: OpeningState) => void {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas 2D is unavailable");
  let state: OpeningState = "waiting";
  let drawnKey = "";

  const draw = (): void => {
    const bounds = canvas.getBoundingClientRect();
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.round(bounds.width * dpr));
    const height = Math.max(1, Math.round(bounds.width * (560 / 1200) * dpr));
    const key = `${width}:${height}:${state}`;
    if (key === drawnKey) return;
    drawnKey = key;
    if (canvas.width !== width) canvas.width = width;
    if (canvas.height !== height) canvas.height = height;
    context.setTransform(width / 1200, 0, 0, height / 560, 0, 0);
    context.clearRect(0, 0, 1200, 560);

    const ink = "#0b1d2b";
    const vellum = "#f2e8d0";
    const copper = "#c27b4a";
    const muted = "#9fb2b4";
    context.fillStyle = ink;
    context.fillRect(0, 0, 1200, 560);

    // Fine screenprint registration and a measured vellum border.
    context.strokeStyle = "#3d5360";
    context.lineWidth = 1;
    context.strokeRect(22, 22, 1156, 516);
    for (let y = 38; y < 538; y += 18) {
      context.globalAlpha = 0.1;
      context.beginPath();
      context.moveTo(24, y);
      context.lineTo(1176, y);
      context.stroke();
    }
    context.globalAlpha = 1;

    // The shallow, cutaway earhouse is drawn as a room plan with a raised roof.
    context.lineWidth = 3;
    context.strokeStyle = vellum;
    context.fillStyle = "#102b3a";
    context.beginPath();
    context.moveTo(230, 190);
    context.lineTo(520, 91);
    context.lineTo(812, 190);
    context.lineTo(812, 407);
    context.lineTo(230, 407);
    context.closePath();
    context.fill();
    context.stroke();
    context.beginPath();
    context.moveTo(520, 91);
    context.lineTo(520, 407);
    context.moveTo(230, 190);
    context.lineTo(812, 190);
    context.stroke();

    // Stairwell, kettle table, and the small answering aperture.
    context.lineWidth = 2;
    context.strokeStyle = muted;
    for (let step = 0; step < 5; step += 1) {
      context.beginPath();
      context.moveTo(274 + step * 30, 365 - step * 18);
      context.lineTo(346 + step * 30, 365 - step * 18);
      context.lineTo(346 + step * 30, 347 - step * 18);
      context.stroke();
    }
    context.strokeRect(588, 300, 115, 58);
    context.beginPath();
    context.moveTo(606, 299);
    context.lineTo(616, 273);
    context.lineTo(675, 273);
    context.lineTo(686, 299);
    context.stroke();
    context.beginPath();
    context.arc(645, 272, 5, 0, Math.PI * 2);
    context.stroke();

    // Only the accepted Listen projection lays down the copper working route.
    if (state !== "waiting") {
      context.strokeStyle = copper;
      context.lineWidth = 5;
      context.setLineDash([]);
      context.beginPath();
      context.moveTo(648, 270);
      context.bezierCurveTo(810, 226, 910, 356, 1015, 333);
      context.stroke();
      context.fillStyle = copper;
      context.beginPath();
      context.arc(1015, 333, 8, 0, Math.PI * 2);
      context.fill();
      context.strokeStyle = vellum;
      context.lineWidth = 2;
      context.beginPath();
      context.arc(648, 270, 15, 0, Math.PI * 2);
      context.arc(648, 270, 29, 0, Math.PI * 2);
      context.stroke();
    }
    if (state === "reed") {
      context.lineWidth = 5;
      context.beginPath();
      context.moveTo(708, 330);
      context.lineTo(770, 330);
      context.moveTo(721, 321);
      context.lineTo(721, 339);
      context.moveTo(757, 321);
      context.lineTo(757, 339);
      context.stroke();
    }

    context.fillStyle = vellum;
    context.font = "600 19px Georgia, serif";
    context.fillText("EARHOUSE · CUTAWAY", 62, 79);
    context.font = "15px system-ui, sans-serif";
    context.fillStyle = muted;
    context.fillText("UNDERSTEP · stairwell", 268, 446);
    context.fillText("MARA · kettle table", 564, 446);
    context.fillStyle = state === "waiting" ? muted : copper;
    context.fillText(
      state === "waiting"
        ? "UNTRACED · FIRST KNOCK"
        : "ANSWERED ROOM · WORKING ROUTE",
      792,
      446,
    );
    context.fillStyle = vellum;
    context.font = "17px system-ui, sans-serif";
    context.fillText("Mara", 607, 249);
    context.strokeStyle = vellum;
    context.lineWidth = 1.5;
    context.beginPath();
    context.moveTo(636, 255);
    context.lineTo(643, 265);
    context.stroke();
    if (state !== "waiting") {
      context.fillText("the answering room", 860, 300);
      context.beginPath();
      context.moveTo(1014, 350);
      context.lineTo(1000, 369);
      context.stroke();
    }
    context.fillStyle = state === "reed" ? copper : muted;
    context.fillText(
      state === "reed" ? "REED FITTED" : "REED · NEXT",
      706,
      382,
    );
    context.fillStyle = muted;
    context.font = "13px system-ui, sans-serif";
    context.fillText("PLATE 01  /  THE FIRST KNOCK", 876, 505);
  };

  const resize = new ResizeObserver(draw);
  resize.observe(canvas);
  return (next: OpeningState): void => {
    if (state !== next) {
      state = next;
      drawnKey = "";
    }
    draw();
  };
}
