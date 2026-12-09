import { useShownSeason } from '../../store/seasonPreview';

/** Ambiente de la temporada que se está viendo (o de la vista previa). */
export function useSeasonDecor() {
  return useShownSeason().season?.decor ?? null;
}

/** Clase para poner nieve acumulada encima de un elemento (vacía fuera de temporada). */
export function useSnowcap(size: 'sm' | 'lg' | 'fab' = 'sm') {
  if (useSeasonDecor() !== 'snow') return '';
  return size === 'sm' ? 'snowcap' : `snowcap snowcap-${size}`;
}
