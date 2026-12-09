import { setSeasonPreview, useShownSeason } from '../../store/seasonPreview';
import { Icon } from '../ui/Icon';

/** Recordatorio (solo para quien la activó) de que está viendo la próxima temporada. */
export function SeasonPreviewChip() {
  const { season, preview } = useShownSeason();
  if (!preview || !season) return null;
  return (
    <div className="fixed z-50 left-4 lg:left-[18.25rem] bottom-[calc(5.75rem+env(safe-area-inset-bottom))] lg:bottom-5 whitespace-nowrap flex items-center gap-2 pl-3 pr-1 py-1 rounded-full bg-pro text-white text-[12.5px] sm:text-[13px] font-semibold shadow-lg">
      <Icon name="eye" size={15} />
      <span>Vista previa · <span className="sm:hidden">T{season.number}</span><span className="hidden sm:inline">Temporada {season.number}</span></span>
      <button type="button" onClick={() => setSeasonPreview(false)} className="ml-1 h-7 px-2.5 rounded-full bg-white/20 hover:bg-white/30">Volver a hoy</button>
    </div>
  );
}
