/**
 * Tolerant data-extraction utilities for normalizing unknown backend response shapes.
 * Handles common .NET / Node / REST wrappers ({ data, result, items, value, records })
 * and mixed camelCase / PascalCase / snake_case keys without throwing.
 */

export type UnknownRecord = Record<string, unknown>;

export function isRecord(val: unknown): val is UnknownRecord {
  return typeof val === 'object' && val !== null && !Array.isArray(val);
}

/**
 * Unwraps common API envelope wrappers such as { data: ... }, { result: ... }, { value: ... }.
 */
export function unwrapEnvelope(raw: unknown, depth = 0): unknown {
  if (depth > 3 || !isRecord(raw)) return raw;
  const wrapperKeys = ['data', 'result', 'value', 'payload', 'response'];
  for (const key of wrapperKeys) {
    if (key in raw && raw[key] !== undefined && raw[key] !== null) {
      // Only unwrap if there are few sibling keys (typical envelope like { success, message, data })
      const keys = Object.keys(raw);
      if (keys.length <= 5) {
        return unwrapEnvelope(raw[key], depth + 1);
      }
    }
  }
  return raw;
}

/**
 * Extracts an array from either a direct array or nested list containers
 * (items, records, rows, list, results, data).
 */
export function extractArray(raw: unknown, extraKeys: string[] = []): UnknownRecord[] {
  const unwrapped = unwrapEnvelope(raw);
  if (Array.isArray(unwrapped)) {
    return unwrapped.filter(isRecord);
  }
  if (!isRecord(unwrapped)) return [];

  const candidateKeys = [
    ...extraKeys,
    'items',
    'Items',
    'records',
    'Records',
    'rows',
    'Rows',
    'list',
    'List',
    'results',
    'Results',
    'data',
    'Data',
  ];

  for (const key of candidateKeys) {
    const val = unwrapped[key];
    if (Array.isArray(val)) {
      return val.filter(isRecord);
    }
  }
  return [];
}

/**
 * Picks the first defined non-null property matching any of the candidate keys,
 * automatically checking exact, camelCase, and PascalCase forms.
 */
export function pickRaw(obj: UnknownRecord | null | undefined, keys: string[]): unknown {
  if (!obj) return undefined;
  for (const key of keys) {
    if (key in obj && obj[key] !== undefined && obj[key] !== null) {
      return obj[key];
    }
    const pascal = key.charAt(0).toUpperCase() + key.slice(1);
    if (pascal in obj && obj[pascal] !== undefined && obj[pascal] !== null) {
      return obj[pascal];
    }
    const camel = key.charAt(0).toLowerCase() + key.slice(1);
    if (camel in obj && obj[camel] !== undefined && obj[camel] !== null) {
      return obj[camel];
    }
  }
  return undefined;
}

export function toNumber(val: unknown, fallback = 0): number {
  if (typeof val === 'number') {
    return Number.isFinite(val) ? val : fallback;
  }
  if (typeof val === 'string') {
    const cleaned = val.replace(/[₹,\s]/g, '');
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function pickNumber(
  obj: UnknownRecord | null | undefined,
  keys: string[],
  fallback = 0
): number {
  return toNumber(pickRaw(obj, keys), fallback);
}

export function pickOptionalNumber(
  obj: UnknownRecord | null | undefined,
  keys: string[]
): number | undefined {
  const raw = pickRaw(obj, keys);
  if (raw === undefined || raw === null || raw === '') return undefined;
  const parsed = toNumber(raw, Number.NaN);
  return Number.isFinite(parsed) ? parsed : undefined;
}

export function pickString(
  obj: UnknownRecord | null | undefined,
  keys: string[],
  fallback = ''
): string {
  const raw = pickRaw(obj, keys);
  if (typeof raw === 'string') return raw.trim();
  if (typeof raw === 'number' || typeof raw === 'boolean') return String(raw);
  return fallback;
}

export function pickBoolean(
  obj: UnknownRecord | null | undefined,
  keys: string[],
  fallback = false
): boolean {
  const raw = pickRaw(obj, keys);
  if (typeof raw === 'boolean') return raw;
  if (typeof raw === 'number') return raw !== 0;
  if (typeof raw === 'string') {
    const lower = raw.toLowerCase().trim();
    if (['true', '1', 'yes', 'active'].includes(lower)) return true;
    if (['false', '0', 'no', 'inactive'].includes(lower)) return false;
  }
  return fallback;
}

export function asRecord(raw: unknown): UnknownRecord {
  const unwrapped = unwrapEnvelope(raw);
  return isRecord(unwrapped) ? unwrapped : {};
}
