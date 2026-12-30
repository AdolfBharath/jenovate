import { story, displayValue, cardMetrics } from "../services/wrappedStory.js";

export async function generateWrappedShareCardBlob() {
  const canvas = document.createElement("canvas");
  canvas.width = 1080;
  canvas.height = 1350;
  const ctx = canvas.getContext("2d");
  const ink = "#10295f";
  const gold = "#ffda59";
  const text = (label, x, y, font, color) => {
    ctx.fillStyle = color;
    ctx.font = font;
    ctx.fillText(label, x, y);
  };
  ctx.fillStyle = "#0966ed";
  ctx.fillRect(0, 0, 1080, 1350);
  ctx.fillStyle = "#ffffff35";
  for (let x = 10; x < 1080; x += 32) {
    for (let y = 10; y < 1350; y += 32) ctx.fillRect(x, y, 3, 3);
  }
  text("Jenovate.", 65, 104, "900 56px Arial", "white");
  text("Wrapped", 60, 254, "bold 118px Arial", "white");
  text("2026", 60, 410, "italic bold 168px Georgia", gold);

  const cover = story[0];
  const photo = new Image();
  photo.src = cover.src;
  await photo.decode();
  const [x, y, w, h, angle] = cover.photo;
  ctx.save();
  ctx.translate(824, 260);
  ctx.rotate(.09);
  ctx.fillStyle = "white";
  ctx.fillRect(-190, -114, 380, 279);
  ctx.fillStyle = gold;
  ctx.fillRect(-68, -138, 136, 42);
  text(cover.caption, -140, 140, "italic bold 30px Georgia", ink);
  ctx.scale(2.2,2.2);
  ctx.beginPath();
  ctx.rect(-w/2,-h/2,w,h);
  ctx.clip();
  ctx.rotate(-angle * Math.PI / 180);
  ctx.drawImage(photo,-x,-y,240,300);
  ctx.restore();

  ctx.save();
  ctx.translate(540, 852);
  ctx.rotate(-.025);
  ctx.fillStyle = "#fffdf6";
  ctx.fillRect(-470,-352,940,704);
  ctx.fillStyle = gold;
  ctx.fillRect(-110,-378,220,52);
  ctx.textAlign = "center";

  cardMetrics.forEach((item, i) => {
    const column = i === 6 ? 0 : (i % 2 ? 224 : -224);
    const row = -220 + Math.floor(i / 2) * 156;
    text(displayValue(item), column, row, "900 82px Arial", ink);
    text(item.accent === "hours" ? "learning hours" : item.accent, column, row + 45, "italic bold 38px Georgia", "#0966ed");
  });
  ctx.restore();
  ctx.textAlign = "center";
  text("jenovate.in/wrapped/2026", 540, 1294, "bold 36px Arial", "white");
  return new Promise((resolve, reject) => canvas.toBlob(blob => {
    if (blob) resolve(blob);
    else reject(new Error("Could not encode Wrapped card"));
  }, "image/png"));
}

export function downloadWrappedBlob(blob, filename = "jenovate-wrapped-2026.png") {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.rel = "noopener";
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  window.setTimeout(() => URL.revokeObjectURL(url), 1500);
}

export async function shareOrDownloadWrapped2026() {
  const filename = "jenovate-wrapped-2026.png";
  const blob = await generateWrappedShareCardBlob();

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      const file = new File([blob], filename, { type: "image/png" });
      if (!navigator.canShare || navigator.canShare({ files: [file] })) {
        await navigator.share({
          title: "Jenovate Wrapped 2026",
          text: "One year. 12 months. Check out Jenovate Wrapped 2026!",
          files: [file],
        });
        return { mode: "shared", filename };
      }
    } catch (err) {
      // User cancelled share dialog — do not force an unwanted download
      if (err && err.name === "AbortError") {
        return { mode: "cancelled", filename };
      }
      // Fall through to reliable download fallback
    }
  }

  downloadWrappedBlob(blob, filename);
  return { mode: "downloaded", filename };
}
