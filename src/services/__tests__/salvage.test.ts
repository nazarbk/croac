import { describe, expect, it } from 'vitest';
import { salvageFit } from '../../components/frog/salvage';
import { layoutItem } from '../../components/frog/layout';
import { STAGE_ART } from '../../components/frog/art';

describe('ajustes publicados', () => {
  it('un complemento con un valor fuera de rango no tumba los demás', () => {
    const fit = salvageFit({
      version: 1,
      items: {
        'hat-cap': { base: { y: 0.5 } },
        'hat-s3-tree': { base: { y: 149 } },
      },
    });
    expect(fit).not.toBeNull();
    expect(Object.keys(fit!.items)).toEqual(['hat-cap']);
  });

  it('si todo es válido se queda igual', () => {
    const fit = salvageFit({ version: 1, items: { 'neck-tie': { base: { y: 7.5 } } } });
    expect(fit?.items['neck-tie']).toEqual({ base: { y: 7.5 } });
  });

  it('algo que no es un ajuste se descarta entero', () => {
    expect(salvageFit(null)).toBeNull();
    expect(salvageFit({ version: 1 })).toBeNull();
  });
});

describe('arbolito apoyado en el suelo', () => {
  it('su base queda a ras de la base de la rana en cada etapa', () => {
    for (const stage of Object.keys(STAGE_ART) as (keyof typeof STAGE_ART)[]) {
      const l = layoutItem('hat-s3-tree', stage, { version: 1, items: {} });
      const r = STAGE_ART[stage].rect;
      expect(l).not.toBeNull();
      expect(Math.abs(l!.visible.y + l!.visible.h * 0.98 - (r.y + r.h))).toBeLessThan(0.01);
    }
  });
});
