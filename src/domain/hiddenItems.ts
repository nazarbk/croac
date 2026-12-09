/**
 * Artículos retirados de la venta. Dos fuentes:
 * - `hidden: true` en el catálogo (código), para lo que todavía no está listo.
 * - Los que un administrador oculta desde la tienda sin desplegar (app_config «shop-hidden»,
 *   ver services/shopHidden.ts), que se cargan aquí al arrancar.
 * Ocultar solo quita el artículo de la tienda: quien ya lo tenga lo conserva y lo puede llevar.
 */
let remote: ReadonlySet<string> = new Set();

export function setRemoteHidden(ids: Iterable<string>) {
  remote = new Set(ids);
}

export const isRemoteHidden = (id: string) => remote.has(id);

export const isHidden = (item: { id: string; hidden?: boolean }) => !!item.hidden || remote.has(item.id);

const ID = /^[a-z0-9-]{1,60}$/;

/** Solo se acepta una lista de identificadores; cualquier otra cosa se ignora. */
export function parseHidden(value: unknown): string[] | null {
  if (!value || typeof value !== 'object') return null;
  const { version, ids } = value as { version?: unknown; ids?: unknown };
  if (version !== 1 || !Array.isArray(ids)) return null;
  return [...new Set(ids.filter((id): id is string => typeof id === 'string' && ID.test(id)))].sort();
}
