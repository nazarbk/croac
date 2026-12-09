import { describe, expect, it } from 'vitest';
import { salvageFit } from '../../components/frog/salvage';

describe('ajustes publicados', () => {
  it('un complemento con un valor fuera de rango no tumba los demás', () => {
    const fit = salvageFit({
      version: 1,
      items: {
        'hat-cap': { base: { y: 0.5 } },
        'hat-party': { base: { y: 149 } },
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
