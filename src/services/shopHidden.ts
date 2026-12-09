import { parseHidden, setRemoteHidden } from '../domain/hiddenItems';
import { createStore, useStore } from '../store/createStore';
import { withSession } from './account';
import { backend } from './backend';

/**
 * Artículos que un administrador ha retirado de la tienda sin desplegar (Supabase, tabla
 * app_config, clave «shop-hidden»: `{ version: 1, ids: [...] }`). Todos lo leen al arrancar;
 * solo un administrador lo puede cambiar (lo comprueba la base de datos). Se guarda en el
 * dispositivo para que sin conexión la tienda se vea igual.
 */
export const SHOP_HIDDEN_KEY = 'shop-hidden';
const CACHE = 'croac:shop-hidden';

export const shopHiddenStore = createStore<{ ids: string[] }>({ ids: [] });
export const useShopHidden = () => useStore(shopHiddenStore, (s) => s.ids);

function apply(ids: string[]) {
  setRemoteHidden(ids);
  shopHiddenStore.set({ ids });
}

function cache(ids: string[] | null) {
  try {
    if (ids?.length) localStorage.setItem(CACHE, JSON.stringify({ version: 1, ids }));
    else localStorage.removeItem(CACHE);
  } catch { /* sin almacenamiento */ }
}

export async function loadShopHidden() {
  try {
    const ids = parseHidden(JSON.parse(localStorage.getItem(CACHE) ?? 'null'));
    if (ids) apply(ids);
  } catch { /* nada */ }
  if (!backend.enabled) return;
  try {
    const r = await backend.getConfig(SHOP_HIDDEN_KEY);
    const ids = parseHidden(r?.value) ?? [];
    apply(ids);
    cache(ids);
  } catch {
    // Sin conexión: se queda lo guardado en el dispositivo.
  }
}

/** Solo administradores. Parte de lo que hay en el servidor para no pisar cambios de otro. */
export async function setItemHidden(id: string, hidden: boolean): Promise<string[]> {
  return withSession(async (s) => {
    const r = await backend.getConfig(SHOP_HIDDEN_KEY);
    const cur = new Set(parseHidden(r?.value) ?? []);
    if (hidden) cur.add(id);
    else cur.delete(id);
    const ids = [...cur].sort();
    const saved = await backend.setConfig(s, SHOP_HIDDEN_KEY, { version: 1, ids });
    const final = parseHidden(saved.value) ?? ids;
    apply(final);
    cache(final);
    return final;
  });
}
