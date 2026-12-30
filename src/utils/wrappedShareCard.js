/**
 * Renders a 1080 × 1920 (9:16 Instagram Story) PNG recap card for Jenovate Wrapped 2026
 * using pure Canvas 2D — zero external dependencies, zero private user data.
 */

function formatStat(value) {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value.toLocaleString("en-IN");
  }
  return "—";
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function clampText(ctx, text, maxWidth) {
  const str = String(text ?? "");
  if (ctx.measureText(str).width <= maxWidth) return str;
  let trimmed = str;
  while (trimmed.length > 1 && ctx.measureText(`${trimmed}…`).width > maxWidth) {
    trimmed = trimmed.slice(0, -1);
  }
  return `${trimmed}…`;
}

export async function generateWrappedShareCardBlob(wrappedData) {
  const width = 1080;
  const height = 1920;

  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) throw new Error("Canvas 2D context is not available.");

  const totals = wrappedData?.totals || {};
  const months = Array.isArray(wrappedData?.months) ? wrappedData.months : [];

  // Background deep navy cosmos gradient
  const bg = ctx.createLinearGradient(0, 0, width, height);
  bg.addColorStop(0, "#07132A");
  bg.addColorStop(0.42, "#0D2248");
  bg.addColorStop(0.76, "#0A1B3D");
  bg.addColorStop(1, "#050B1B");
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, width, height);

  // Soft electric blue & indigo radial glows
  const glowA = ctx.createRadialGradient(width * 0.82, height * 0.14, 30, width * 0.82, height * 0.14, 520);
  glowA.addColorStop(0, "rgba(3, 115, 255, 0.34)");
  glowA.addColorStop(1, "rgba(3, 115, 255, 0)");
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, width, height);

  const glowB = ctx.createRadialGradient(width * 0.16, height * 0.78, 40, width * 0.16, height * 0.78, 560);
  glowB.addColorStop(0, "rgba(109, 74, 255, 0.28)");
  glowB.addColorStop(1, "rgba(109, 74, 255, 0)");
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, width, height);

  // Subtle decorative concentric rings in corners matching the Wrapped identity
  ctx.save();
  ctx.strokeStyle = "rgba(96, 165, 250, 0.14)";
  ctx.lineWidth = 28;
  ctx.beginPath();
  ctx.arc(width + 40, 120, 260, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = "rgba(3, 115, 255, 0.16)";
  ctx.lineWidth = 24;
  ctx.beginPath();
  ctx.arc(-60, height - 100, 280, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // Subtle frosted outer border
  drawRoundedRect(ctx, 44, 44, width - 88, height - 88, 44);
  ctx.strokeStyle = "rgba(147, 197, 253, 0.22)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Header badge row
  drawRoundedRect(ctx, 88, 108, 286, 56, 28);
  ctx.fillStyle = "rgba(3, 115, 255, 0.22)";
  ctx.fill();
  ctx.strokeStyle = "rgba(96, 165, 250, 0.5)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#93C5FD";
  ctx.font = '700 22px "DM Mono", ui-monospace, monospace';
  ctx.textBaseline = "middle";
  ctx.fillText("[2026_WRAPPED]", 122, 137);

  ctx.fillStyle = "#FFFFFF";
  ctx.font = '800 30px "Manrope", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = "right";
  ctx.fillText("JENOVATE", width - 88, 137);
  ctx.textAlign = "left";

  // Hero Title
  ctx.fillStyle = "#93C5FD";
  ctx.font = '700 30px "Manrope", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("YEAR IN REVIEW", 88, 268);

  const titleGrad = ctx.createLinearGradient(88, 300, 920, 560);
  titleGrad.addColorStop(0, "#FFFFFF");
  titleGrad.addColorStop(0.55, "#BFDBFE");
  titleGrad.addColorStop(1, "#3B82F6");
  ctx.fillStyle = titleGrad;
  ctx.font = '800 132px "Manrope", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("2026", 82, 392);
  ctx.fillText("WRAPPED.", 82, 520);

  ctx.fillStyle = "rgba(226, 232, 240, 0.88)";
  ctx.font = '500 30px "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.fillText("One year. 12 months. Countless milestones.", 88, 608);

  // Highlight Stat Cards (2 columns × 3 rows)
  const cards = [
    { label: "REGISTRATIONS", value: formatStat(totals.totalRegistrations), accent: "#60A5FA" },
    { label: "ACTIVE STUDENTS", value: formatStat(totals.totalActiveStudents), accent: "#38BDF8" },
    { label: "COURSE ENROLLMENTS", value: formatStat(totals.totalCourseEnrollments), accent: "#818CF8" },
    { label: "LEARNING HOURS", value: formatStat(totals.totalLearningHours), accent: "#60A5FA" },
    { label: "SESSIONS CONDUCTED", value: formatStat(totals.totalSessionsConducted), accent: "#93C5FD" },
    { label: "CERTIFICATES ISSUED", value: formatStat(totals.totalCertificatesIssued), accent: "#A5B4FC" },
  ];

  const gridTop = 678;
  const gap = 24;
  const cardW = (width - 176 - gap) / 2;
  const cardH = 186;

  cards.forEach((card, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 88 + col * (cardW + gap);
    const y = gridTop + row * (cardH + gap);

    drawRoundedRect(ctx, x, y, cardW, cardH, 28);
    ctx.fillStyle = "rgba(255, 255, 255, 0.065)";
    ctx.fill();
    ctx.strokeStyle = "rgba(147, 197, 253, 0.24)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Accent bar
    drawRoundedRect(ctx, x + 32, y + 32, 48, 6, 3);
    ctx.fillStyle = card.accent;
    ctx.fill();

    ctx.fillStyle = "#93C5FD";
    ctx.font = '600 19px "DM Mono", ui-monospace, monospace';
    ctx.fillText(clampText(ctx, card.label, cardW - 64), x + 32, y + 72);

    ctx.fillStyle = "#FFFFFF";
    ctx.font = '800 58px "Manrope", "Plus Jakarta Sans", system-ui, sans-serif';
    ctx.fillText(clampText(ctx, card.value, cardW - 64), x + 32, y + 136);
  });

  // 12-Month Growth Bar Chart panel
  const chartX = 88;
  const chartY = 1326;
  const chartW = width - 176;
  const chartH = 310;

  drawRoundedRect(ctx, chartX, chartY, chartW, chartH, 32);
  ctx.fillStyle = "rgba(255, 255, 255, 0.055)";
  ctx.fill();
  ctx.strokeStyle = "rgba(96, 165, 250, 0.24)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.fillStyle = "#93C5FD";
  ctx.font = '600 20px "DM Mono", ui-monospace, monospace';
  ctx.fillText("[2026_MONTHLY_MOMENTUM]", chartX + 36, chartY + 48);

  const barValues = months.map((m) => {
    const v = typeof m.newRegistrations === "number" ? m.newRegistrations : m.courseEnrollments;
    return typeof v === "number" && v > 0 ? v : 0;
  });
  const maxVal = Math.max(1, ...barValues);
  const innerX = chartX + 36;
  const innerW = chartW - 72;
  const baseLineY = chartY + chartH - 64;
  const maxBarH = 152;
  const slotW = months.length > 0 ? innerW / months.length : innerW;
  const barW = Math.min(44, Math.max(18, slotW * 0.62));

  months.forEach((m, i) => {
    const val = barValues[i];
    const h = Math.max(14, (val / maxVal) * maxBarH);
    const bx = innerX + i * slotW + (slotW - barW) / 2;
    const by = baseLineY - h;

    drawRoundedRect(ctx, bx, by, barW, h, 10);
    const barGrad = ctx.createLinearGradient(0, by, 0, baseLineY);
    barGrad.addColorStop(0, "#60A5FA");
    barGrad.addColorStop(1, "#0373FF");
    ctx.fillStyle = barGrad;
    ctx.fill();

    ctx.fillStyle = "rgba(226, 232, 240, 0.78)";
    ctx.font = '600 17px "DM Mono", ui-monospace, monospace';
    ctx.textAlign = "center";
    ctx.fillText(String(m.shortName || "").slice(0, 3), bx + barW / 2, baseLineY + 28);
  });
  ctx.textAlign = "left";

  // Footer CTA & URL
  ctx.fillStyle = "#FFFFFF";
  ctx.font = '800 34px "Manrope", "Plus Jakarta Sans", system-ui, sans-serif';
  ctx.textAlign = "center";
  ctx.fillText("2026 WAS OUR YEAR. JUST GETTING STARTED.", width / 2, 1732);

  ctx.fillStyle = "#60A5FA";
  ctx.font = '600 24px "DM Mono", ui-monospace, monospace';
  ctx.fillText("jenovate.in/wrapped/2026", width / 2, 1790);

  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Could not encode Wrapped PNG image."));
      },
      "image/png",
      0.95,
    );
  });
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

export async function shareOrDownloadWrapped2026(wrappedData) {
  const filename = "jenovate-wrapped-2026.png";
  const blob = await generateWrappedShareCardBlob(wrappedData);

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
