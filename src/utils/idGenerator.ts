/**
 * Generates collision-resistant identifiers without Math.random().
 * Uses crypto.randomUUID / crypto.getRandomValues plus monotonic counter checks.
 */

let monotonicCounter = 0;

function randomHexFragment(length: number): string {
  const bytes = new Uint8Array(Math.ceil(length / 2));
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    crypto.getRandomValues(bytes);
  } else {
    // Deterministic monotonic fallback if Web Crypto is unavailable
    monotonicCounter = (monotonicCounter + 1) % 0xffff;
    const now = Date.now();
    for (let i = 0; i < bytes.length; i++) {
      bytes[i] = ((now >> (i * 4)) ^ (monotonicCounter + i * 31)) & 0xff;
    }
  }
  return Array.from(bytes, (b) => b.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase()
    .slice(0, length);
}

export function generateOrderId(
  prefix: 'SC' | 'KIO',
  existingIds: Iterable<string>
): string {
  const used = new Set(existingIds);
  const now = new Date();
  const datePart = `${String(now.getMonth() + 1).padStart(2, '0')}${String(
    now.getDate()
  ).padStart(2, '0')}`;

  for (let attempt = 0; attempt < 20; attempt++) {
    const fragment = randomHexFragment(4);
    const candidate = `${prefix}-${datePart}-${fragment}`;
    if (!used.has(candidate)) {
      return candidate;
    }
  }

  monotonicCounter += 1;
  return `${prefix}-${datePart}-${Date.now().toString(36).toUpperCase().slice(-4)}${monotonicCounter}`;
}

export function generateEntityId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID().slice(0, 8)}`;
  }
  monotonicCounter += 1;
  return `${prefix}-${Date.now().toString(36)}-${randomHexFragment(4)}-${monotonicCounter}`;
}
