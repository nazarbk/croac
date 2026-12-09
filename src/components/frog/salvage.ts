import type { FitConfig } from './fit-schema';
import { validateFit } from './fit-schema.js';

/**
 * Si algún complemento trae un valor no válido, se descarta solo ese y se quedan los demás
 * (antes se descartaba todo y la app volvía a los ajustes del proyecto).
 */
export function salvageFit(value: unknown): FitConfig | null {
  const v = validateFit(value);
  if (v.ok) return v.value;
  if (!value || typeof value !== 'object') return null;
  const { version, items } = value as { version?: unknown; items?: unknown };
  if (!items || typeof items !== 'object') return null;
  const kept: Record<string, unknown> = {};
  for (const [id, item] of Object.entries(items)) {
    if (validateFit({ version, items: { [id]: item } }).ok) kept[id] = item;
  }
  const r = validateFit({ version, items: kept });
  if (!r.ok) return null;
  console.warn('[croac] Se ignoran ajustes publicados no válidos:', v.errors);
  return r.value;
}
