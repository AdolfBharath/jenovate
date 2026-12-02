import { createClient } from "@supabase/supabase-js";

export const SUPABASE_URL =
  import.meta.env?.VITE_SUPABASE_URL || "https://bcoucbaeaclyldqfdkma.supabase.co";
export const SUPABASE_ANON_KEY =
  import.meta.env?.VITE_SUPABASE_ANON_KEY || "sb_publishable_bAubBz2URpP17-6ekisD9w_uvvFz1zQ";
export const AUTH_STORAGE_KEY = "jenovate-supabase-auth";

const PRIVATE_BUCKETS = ["support-attachments", "assignment-submissions", "study-materials"];
const assetCache = new Map();

let clientInstance = null;

export function getLmsPlatformClient() {
  if (clientInstance) return clientInstance;
  clientInstance = createClient(SUPABASE_URL, SUPABASE_ANON_KEY, {
    auth: {
      autoRefreshToken: true,
      detectSessionInUrl: true,
      persistSession: true,
      storageKey: AUTH_STORAGE_KEY,
    },
  });
  return clientInstance;
}

export const supabase = getLmsPlatformClient();

export async function createLmsSignedAssetUrl(bucket, pathOrUrl, expiresIn = 60 * 60) {
  const value = String(pathOrUrl || "").trim();
  if (!value) return "";

  const publicMarker = `/storage/v1/object/public/${bucket}/`;
  const signedMarker = `/storage/v1/object/sign/${bucket}/`;
  let path = "";
  if (value.includes(publicMarker)) {
    path = decodeURIComponent(value.split(publicMarker)[1].split("?")[0] || "");
  } else if (value.includes(signedMarker)) {
    path = decodeURIComponent(value.split(signedMarker)[1].split("?")[0] || "");
  } else if (/^https?:\/\//i.test(value)) {
    return value;
  } else {
    path = value.replace(new RegExp(`^${bucket}:`), "");
  }

  const client = getLmsPlatformClient();
  if (!client?.storage || !path) return value;

  const { data, error } = await client.storage.from(bucket).createSignedUrl(path, expiresIn);
  if (error || !data?.signedUrl) return value;
  return data.signedUrl;
}

export async function resolveLmsAssetUrl(value) {
  const raw = String(value || "").trim();
  const bucketPattern = PRIVATE_BUCKETS.join("|");
  const bareStudyMaterial =
    !/^[a-z][a-z0-9+.-]*:/i.test(raw) && /\.(pdf|docx?|pptx?|xlsx?|zip|txt)(?:$|\?|#)/i.test(raw);
  const match = raw.match(new RegExp(`^(${bucketPattern}):(.*)$`));
  const urlMatch = raw.match(new RegExp(`/storage/v1/object/(?:public|sign)/(${bucketPattern})/([^?]+)`));
  const bucket = match?.[1] || urlMatch?.[1] || (bareStudyMaterial ? "study-materials" : "");
  const path =
    match?.[2] ||
    (urlMatch?.[2] ? decodeURIComponent(urlMatch[2]) : "") ||
    (bareStudyMaterial ? raw.replace(/^\/+/, "") : "");
  if (!bucket || !path) return value;
  const cacheKey = `${bucket}:${path}`;
  if (!assetCache.has(cacheKey)) {
    assetCache.set(cacheKey, createLmsSignedAssetUrl(bucket, path));
  }
  return assetCache.get(cacheKey);
}

export async function resolveLmsAssetsDeep(value, seen = new WeakSet()) {
  if (typeof value === "string") return resolveLmsAssetUrl(value);
  if (!value || typeof value !== "object" || seen.has(value)) return value;
  seen.add(value);
  if (Array.isArray(value)) {
    const next = [...value];
    for (let index = 0; index < next.length; index += 1) {
      next[index] = await resolveLmsAssetsDeep(next[index], seen);
    }
    return next;
  }
  const next = { ...value };
  for (const key of Object.keys(next)) {
    next[key] = await resolveLmsAssetsDeep(next[key], seen);
  }
  return next;
}

export async function uploadPrivateStorageFile(bucket, file, folderPrefix = "") {
  if (!file) return "";
  const client = getLmsPlatformClient();
  const safeName = String(file.name || "attachment")
    .replace(/[^a-zA-Z0-9._-]+/g, "-")
    .replace(/-+/g, "-");
  const prefix = folderPrefix ? `${folderPrefix.replace(/\/+$/, "")}/` : "";
  const path = `${prefix}${Date.now()}-${Math.random().toString(36).slice(2, 8)}-${safeName}`;
  const { error } = await client.storage.from(bucket).upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });
  if (error) throw error;
  return `${bucket}:${path}`;
}
