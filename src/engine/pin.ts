export async function hashPin(pin: string, salt: string): Promise<string> {
  const data = new TextEncoder().encode(`${salt}:${pin}`);
  if (typeof crypto !== "undefined" && crypto.subtle) {
    const buf = await crypto.subtle.digest("SHA-256", data);
    return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
  }
  let h = 2166136261;
  for (const b of data) {
    h ^= b;
    h = Math.imul(h, 16777619);
  }
  return `fnv-${(h >>> 0).toString(16)}`;
}

export function makeSalt(): string {
  const bytes = new Uint8Array(16);
  crypto.getRandomValues(bytes);
  return [...bytes].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export function weakPin(pin: string): boolean {
  return ["0000", "1111", "1234", "2222", "1212", "2580", "4321", "9999"].includes(pin);
}

const waitUntil = new Map<string, number>();

export function pinWaitLeft(key = "parent"): number {
  const until = waitUntil.get(key) || 0;
  return Math.max(0, until - Date.now());
}

export function registerPinFail(fails: number, key = "parent"): number {
  if (fails >= 5) {
    waitUntil.set(key, Date.now() + 30_000);
    return 30_000;
  }
  return 0;
}

export function clearPinFails(key = "parent"): void {
  waitUntil.delete(key);
}
