const providerHost = "drive.google.com";

function safeUrlHost(url) {
  try {
    return new URL(String(url || ""), window.location.href).hostname;
  } catch {
    return "";
  }
}

export function isProviderUrl(url) {
  return (
    /(?:^|\.)drive\.google\.com$/i.test(safeUrlHost(url)) ||
    String(url || "").toLowerCase().includes(providerHost)
  );
}

export function providerFileId(url) {
  const text = String(url || "").trim();
  const file = text.match(/drive\.google\.com\/file\/d\/([^/?#]+)/i);
  if (file?.[1]) return decodeURIComponent(file[1]);
  const open = text.match(/[?&]id=([^&#]+)/i);
  if (isProviderUrl(text) && open?.[1]) return decodeURIComponent(open[1]);
  return "";
}

export function providerFolderId(url) {
  const text = String(url || "").trim();
  const folder = text.match(/drive\.google\.com\/drive\/folders\/([^/?#]+)/i);
  return folder?.[1] ? decodeURIComponent(folder[1]) : "";
}

export function directProviderContentUrl(url) {
  const fileId = providerFileId(url);
  return fileId ? `https://drive.google.com/uc?export=download&id=${encodeURIComponent(fileId)}` : "";
}

export function providerPreviewUrl(url) {
  const fileId = providerFileId(url);
  if (fileId) return `https://drive.google.com/file/d/${encodeURIComponent(fileId)}/preview`;
  const folderId = providerFolderId(url);
  return folderId
    ? `https://drive.google.com/embeddedfolderview?id=${encodeURIComponent(folderId)}#grid`
    : "";
}

export function getEmbeddableMediaUrl(url) {
  const raw = String(url || "").trim();
  if (!raw) return { kind: "none", embedUrl: "", rawUrl: "" };

  const drivePreview = providerPreviewUrl(raw);
  if (drivePreview) {
    return { kind: "iframe", embedUrl: drivePreview, rawUrl: raw };
  }

  const ytMatch = raw.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{6,})/i
  );
  if (ytMatch?.[1]) {
    return {
      kind: "iframe",
      embedUrl: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0`,
      rawUrl: raw,
    };
  }

  const vimeoMatch = raw.match(/vimeo\.com\/(?:video\/)?(\d+)/i);
  if (vimeoMatch?.[1]) {
    return {
      kind: "iframe",
      embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}`,
      rawUrl: raw,
    };
  }

  if (/\.(mp4|webm|ogg)(?:$|\?|#)/i.test(raw)) {
    return { kind: "video", embedUrl: raw, rawUrl: raw };
  }

  return { kind: "iframe", embedUrl: raw, rawUrl: raw };
}
