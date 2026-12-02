import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";

import {
  averagePercent,
  courseProgress,
  percentage,
  pooledPerformance,
  scaledPassMark,
  weightedScore,
} from "../src/lms/services/academicMetrics.js";
import { createReferralCode } from "../src/lms/services/referralService.js";
import {
  directProviderContentUrl,
  getEmbeddableMediaUrl,
  providerFileId,
  providerPreviewUrl,
} from "../src/lms/services/contentService.js";

const readSrc = (rel) => fs.readFileSync(path.resolve("src", rel), "utf8");

test("academicMetrics calculates percentages, pass marks, and weighted course progress", () => {
  assert.equal(percentage(18, 20), 90);
  assert.equal(percentage(5, 0), null);
  assert.equal(averagePercent([80, 90, 100]), 90);
  assert.equal(pooledPerformance([{ earned: 15, maximum: 20 }, { earned: 25, maximum: 30 }]), 80);
  assert.equal(scaledPassMark(60, 100, 10), 6);
  assert.equal(
    weightedScore([
      { value: 100, weight: 60 },
      { value: 50, weight: 40 },
    ]),
    80
  );
  assert.equal(
    courseProgress({
      content: { value: 100, available: true },
      assignments: { value: 50, available: true },
      quizzes: { value: 50, available: true },
    }),
    80
  );
});

test("referralService generates deterministic codes and ignores placeholder codes", () => {
  assert.equal(createReferralCode({ referral_key: "jnv-0000" }), "");
  const code = createReferralCode({ id: "user-123", email: "learner@jenovate.in" });
  assert.match(code, /^JNV-[A-Z0-9]{7}$/);
  assert.equal(createReferralCode({ id: "user-123", email: "learner@jenovate.in" }), code);
  assert.equal(createReferralCode({ referral_key: "custom_ref" }), "CUSTOM_REF");
});

test("contentService parses Google Drive, YouTube, and MP4 URLs safely", () => {
  const driveUrl = "https://drive.google.com/file/d/1AbCDefGhIjK/view?usp=sharing";
  assert.equal(providerFileId(driveUrl), "1AbCDefGhIjK");
  assert.equal(providerPreviewUrl(driveUrl), "https://drive.google.com/file/d/1AbCDefGhIjK/preview");
  assert.equal(directProviderContentUrl(driveUrl), "https://drive.google.com/uc?export=download&id=1AbCDefGhIjK");

  const yt = getEmbeddableMediaUrl("https://www.youtube.com/watch?v=dQw4w9WgXcQ");
  assert.equal(yt.kind, "iframe");
  assert.match(yt.embedUrl, /youtube-nocookie\.com\/embed\/dQw4w9WgXcQ/);

  const mp4 = getEmbeddableMediaUrl("https://cdn.example.com/lesson.mp4");
  assert.equal(mp4.kind, "video");
});

test("security invariants: Supabase auth storageKey, no secrets in frontend, server-side purchase verification", () => {
  const supabaseClientSrc = readSrc("lms/services/supabaseClient.js");
  assert.match(supabaseClientSrc, /https:\/\/bcoucbaeaclyldqfdkma\.supabase\.co/);
  assert.match(supabaseClientSrc, /AUTH_STORAGE_KEY\s*=\s*"jenovate-supabase-auth"/);
  assert.match(supabaseClientSrc, /storageKey:\s*AUTH_STORAGE_KEY/);
  assert.doesNotMatch(supabaseClientSrc, /service_role/i);

  const authServiceSrc = readSrc("lms/services/authService.js");
  assert.match(authServiceSrc, /signInWithPassword/);
  assert.match(authServiceSrc, /auth\.getUser\(\)/);
  assert.match(authServiceSrc, /requireRole/);

  const purchaseServiceSrc = readSrc("lms/services/purchaseService.js");
  assert.match(purchaseServiceSrc, /functions\.invoke\(PURCHASE_FUNCTION/);
  assert.doesNotMatch(purchaseServiceSrc, /from\("user_courses"\)\.insert/);
  assert.doesNotMatch(purchaseServiceSrc, /cashfree.*secret/i);

  const protectedRouteSrc = readSrc("lms/components/ProtectedRoute.jsx");
  assert.match(protectedRouteSrc, /allowedRoles/);
  assert.match(protectedRouteSrc, /\/lms\/unauthorized/);
});
