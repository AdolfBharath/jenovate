import { getLmsPlatformClient } from "./supabaseClient.js";

export const APP_SESSION_KEY = "jenovateCurrentUser";
export const MUST_CHANGE_PWD_KEY = "jenovateMustChangePassword";
export const DEFAULT_PASSWORDS = new Set(["12345678", "123456789", "password", "jenovate123"]);
export const ROLE_SESSION_KEYS = {
  admin: "jenovateAdminSession",
  mentor: "jenovateMentorSession",
  student: "jenovateStudentSession",
};

export const ROLE_ROUTES = {
  admin: "/lms/admin",
  mentor: "/lms/mentor",
  student: "/lms/student",
};

export function normalizeRole(role) {
  const value = String(role || "student").trim().toLowerCase();
  return ROLE_ROUTES[value] ? value : "student";
}

function safeJsonList(value) {
  if (Array.isArray(value)) return value;
  if (!value) return [];
  if (typeof value === "string") {
    try {
      const parsed = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
    }
  }
  return [];
}

export function withTimeout(value, timeoutMs, message) {
  let timer;
  const timeout = new Promise((_, reject) => {
    timer = window.setTimeout(() => reject(new Error(message)), timeoutMs);
  });
  return Promise.race([Promise.resolve(value), timeout]).finally(() => window.clearTimeout(timer));
}

export async function retryTransient(operation, attempts = 2, delayMs = 400) {
  let lastError;
  for (let attempt = 0; attempt < attempts; attempt += 1) {
    try {
      return await operation();
    } catch (error) {
      lastError = error;
      if (!/timed out|failed to fetch|network|abort/i.test(String(error?.message || "")) || attempt === attempts - 1) {
        break;
      }
      await new Promise((resolve) => window.setTimeout(resolve, delayMs * (attempt + 1)));
    }
  }
  throw lastError;
}

export function clearStoredSessions(keepPasswordFlag = false) {
  sessionStorage.removeItem(APP_SESSION_KEY);
  if (!keepPasswordFlag) {
    sessionStorage.removeItem(MUST_CHANGE_PWD_KEY);
  }
  Object.values(ROLE_SESSION_KEYS).forEach((key) => sessionStorage.removeItem(key));
}

export function readStoredSession(expectedRole) {
  const keys = expectedRole
    ? [ROLE_SESSION_KEYS[expectedRole], APP_SESSION_KEY]
    : [APP_SESSION_KEY, ...Object.values(ROLE_SESSION_KEYS)];
  for (const key of keys) {
    try {
      const profile = JSON.parse(sessionStorage.getItem(key) || "null");
      const role = normalizeRole(profile?.role);
      if (profile?.email && (!expectedRole || role === expectedRole)) {
        return { ...profile, role };
      }
    } catch {
      sessionStorage.removeItem(key);
    }
  }
  return null;
}

export function storeSession(profile, authUser, authMode = "lms_auth") {
  const role = normalizeRole(profile?.role || authUser?.app_metadata?.role);
  const sessionProfile = {
    id: profile?.id || authUser?.id,
    auth_user_id: authUser?.id || profile?.auth_user_id || profile?.id,
    name: profile?.name || profile?.username || authUser?.user_metadata?.name || authUser?.email,
    email: profile?.email || authUser?.email,
    role,
    username: profile?.username || "",
    phone: profile?.phone || "",
    batch_id: profile?.batch_id || "",
    course_ids: safeJsonList(profile?.course_ids),
    expertise: safeJsonList(profile?.expertise),
    coins: Math.max(Number(profile?.coins || 0), Number(profile?.coin_balance || 0)),
    streak_count: Number(profile?.streak_count || 0),
    last_active_date: profile?.last_active_date || "",
    referral_key: profile?.referral_key || "",
    status: profile?.status || "active",
    auth_mode: authMode,
  };

  clearStoredSessions(true);
  sessionStorage.setItem(APP_SESSION_KEY, JSON.stringify(sessionProfile));
  sessionStorage.setItem(ROLE_SESSION_KEYS[role], JSON.stringify(sessionProfile));
  return sessionProfile;
}

export async function fetchProfile(authUser) {
  const client = getLmsPlatformClient();
  if (!authUser?.id || !client?.from) return null;

  const columns =
    "id,auth_user_id,name,email,role,username,phone,batch_id,expertise,course_ids,coins,coin_balance,streak_count,last_active_date,last_login_reward_date,referral_key,status,deleted_at,created_at";
  let response = await withTimeout(
    client.from("users").select(columns).or(`id.eq.${authUser.id},auth_user_id.eq.${authUser.id}`).maybeSingle(),
    6000,
    "Profile loading timed out. Check your connection and try again."
  );

  if (response.error && /column|schema cache|could not find/i.test(response.error.message || "")) {
    response = await withTimeout(
      client
        .from("users")
        .select(
          "id,name,email,role,username,phone,batch_id,expertise,course_ids,coins,streak_count,last_active_date,last_login_reward_date,status,deleted_at,created_at"
        )
        .or(`id.eq.${authUser.id},auth_user_id.eq.${authUser.id}`)
        .maybeSingle(),
      6000,
      "Profile loading timed out. Check your connection and try again."
    );
  }

  if (!response.data) {
    response = await withTimeout(
      client
        .from("users")
        .select(
          "id,name,email,role,username,phone,batch_id,expertise,course_ids,coins,streak_count,last_active_date,last_login_reward_date,status,deleted_at,created_at"
        )
        .ilike("email", authUser.email || "")
        .maybeSingle(),
      6000,
      "Profile loading timed out. Check your connection and try again."
    );
  }

  if (response.error) throw response.error;
  return response.data;
}

export function assertUsableProfile(profile) {
  if (!profile?.email) throw new Error("No LMS profile is linked to this login.");
  if (String(profile.deleted_at || "")) throw new Error("This account has been archived.");
  if (["archived", "disabled", "blocked"].includes(String(profile.status || "").toLowerCase())) {
    throw new Error("This account is not active.");
  }
}

export async function profileFromCurrentAuth() {
  const client = getLmsPlatformClient();
  const { data, error } = await retryTransient(
    () =>
      withTimeout(
        client.auth.getUser(),
        10000,
        "Session verification timed out. Check your connection and try again."
      ),
    3,
    500
  );
  if (error || !data?.user) return null;
  const profile = await fetchProfile(data.user);
  assertUsableProfile(profile);
  return storeSession(profile, data.user, "lms_auth");
}

export function friendlyAuthError(error) {
  const message = String(error?.message || "").trim();
  if (/invalid login credentials/i.test(message)) {
    return "Invalid email or password. If this is an older LMS account, ask an admin to open Users, edit this user, enter a Reset Login Password, and save.";
  }
  if (/email not confirmed/i.test(message)) {
    return "This email is not confirmed yet. Please confirm the account or request a password reset link.";
  }
  return message || "Invalid email or password.";
}

export async function signInWithPassword(email, password) {
  const client = getLmsPlatformClient();
  if (!client?.auth?.signInWithPassword) {
    throw new Error("Login is temporarily unavailable. Check your internet connection and refresh.");
  }
  const { data, error } = await withTimeout(
    client.auth.signInWithPassword({ email: String(email || "").trim(), password }),
    8000,
    "Login timed out. Check your connection and try again."
  );
  if (!error) {
    const isDefault =
      DEFAULT_PASSWORDS.has(String(password || "").trim().toLowerCase()) ||
      data.user?.user_metadata?.must_change_password === true;
    if (isDefault) {
      sessionStorage.setItem(MUST_CHANGE_PWD_KEY, "1");
    } else {
      sessionStorage.removeItem(MUST_CHANGE_PWD_KEY);
    }
    const profile = await fetchProfile(data.user);
    assertUsableProfile(profile);
    return storeSession(profile, data.user, "lms_auth");
  }
  throw new Error(friendlyAuthError(error));
}

export async function signUpStudent({ name, email, phone, password, referralSource = "" }) {
  const client = getLmsPlatformClient();
  const cleanEmail = String(email || "").trim().toLowerCase();
  const { data, error } = await client.auth.signUp({
    email: cleanEmail,
    password,
    options: {
      data: {
        name: String(name || "").trim(),
        phone: String(phone || "").trim(),
        role: "student",
        referral_source: referralSource || null,
      },
    },
  });
  if (error) throw error;
  if (!data?.session) {
    const login = await client.auth.signInWithPassword({ email: cleanEmail, password });
    if (login.error) {
      throw new Error("Account created, but automatic login is unavailable. Please log in to continue.");
    }
  }
  const { data: fnData, error: fnError } = await client.functions.invoke("course-purchase", {
    body: {
      action: "create_student_profile",
      profile: {
        name: String(name || "").trim(),
        email: cleanEmail,
        phone: String(phone || "").trim(),
        referral_source: referralSource || null,
      },
    },
  });
  if (fnError) throw fnError;
  return profileFromCurrentAuth() || fnData?.profile;
}

export async function resetPasswordForEmail(email) {
  const client = getLmsPlatformClient();
  const redirectTo = `${window.location.origin}/lms/reset-password`;
  const { error } = await client.auth.resetPasswordForEmail(String(email || "").trim(), { redirectTo });
  if (error) throw error;
}

export async function updatePassword(newPassword) {
  const client = getLmsPlatformClient();
  const { error } = await client.auth.updateUser({
    password: newPassword,
    data: { must_change_password: false },
  });
  if (error) throw error;
  sessionStorage.removeItem(MUST_CHANGE_PWD_KEY);
}

export async function requireRole(expectedRole) {
  // sessionStorage is a display cache only. Authorization always requires a
  // valid Supabase session and a fresh protected profile lookup.
  const profile = await profileFromCurrentAuth();
  const role = normalizeRole(profile?.role);
  if (!profile || role !== expectedRole) {
    return null;
  }
  return profile;
}

export async function signOut() {
  const client = getLmsPlatformClient();
  try {
    await withTimeout(client?.auth?.signOut?.(), 3000, "Sign out timed out.");
  } finally {
    clearStoredSessions();
  }
}

export function routeForRole(profileOrRole) {
  const raw = typeof profileOrRole === "string" ? profileOrRole : profileOrRole?.role;
  return ROLE_ROUTES[normalizeRole(raw)] || "/lms/student";
}
