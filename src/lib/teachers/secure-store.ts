import * as SecureStore from 'expo-secure-store';

const TOKEN_KEY = 'teacher_token';
const PROFILE_KEY = 'teacher_profile';

// In-memory session token. It is intentionally NOT persisted: a module-level
// variable resets to null every time the app process starts, so the teacher
// must log in again on each app launch.
let memoryToken: string | null = null;

export async function saveToken(token: string): Promise<void> {
  memoryToken = token;
  await SecureStore.setItemAsync(TOKEN_KEY, token);
}

export function loadToken(): Promise<string | null> {
  return Promise.resolve(memoryToken);
}

export async function clearToken(): Promise<void> {
  memoryToken = null;
  await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function saveProfile(profile: unknown): Promise<void> {
  await SecureStore.setItemAsync(PROFILE_KEY, JSON.stringify(profile));
}

export async function loadProfile<T = unknown>(): Promise<T | null> {
  const raw = await SecureStore.getItemAsync(PROFILE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

export async function clearProfile(): Promise<void> {
  await SecureStore.deleteItemAsync(PROFILE_KEY);
}

export async function clearSession(): Promise<void> {
  await Promise.all([clearToken(), clearProfile()]);
}
