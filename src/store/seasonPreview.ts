/**
 * Vista previa de la próxima temporada (solo administradores y `npm run dev`).
 *
 * Al activarla en la tienda, TODA la app se ve como el día del estreno para quien la activa:
 * el cartel y los artículos de la tienda, la charca de temporada y el ambiente (la nieve).
 * Nadie más la ve y no cambia ningún dato; se desactiva sola al recargar.
 */
import { currentSeason, upcomingSeason, type Season } from '../domain/seasons';
import { useIsAdmin } from '../services/admin';
import { useToday } from './appStore';
import { createStore, useStore } from './createStore';

export const seasonPreviewStore = createStore<{ on: boolean }>({ on: false });

export const setSeasonPreview = (on: boolean) => seasonPreviewStore.set({ on });

/** La próxima temporada si quien mira puede previsualizarla. */
export function usePreviewableSeason(): Season | undefined {
  const today = useToday();
  const isAdmin = useIsAdmin();
  return isAdmin || import.meta.env.DEV ? upcomingSeason(today) : undefined;
}

/** La temporada que se enseña: la de hoy o, con la vista previa activa, la próxima. */
export function useShownSeason(): { season: Season | undefined; preview: boolean } {
  const today = useToday();
  const upcoming = usePreviewableSeason();
  const on = useStore(seasonPreviewStore, (s) => s.on);
  const preview = on && !!upcoming;
  return { season: preview ? upcoming : currentSeason(today), preview };
}
