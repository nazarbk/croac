import { useEffect, useRef } from 'react';

/**
 * Nieve cayendo dentro de un contenedor (la charca). Un <canvas> ligero:
 * - se ajusta al tamaño del contenedor y a la densidad de píxeles;
 * - se para cuando la pestaña no se ve o el contenedor sale de pantalla;
 * - con «reducir movimiento» se queda quieta (unos copos fijos, sin animación).
 */
export function Snowfall({ density = 1, className }: { density?: number; className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext('2d');
    if (!canvas || !ctx) return;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    let w = 0;
    let h = 0;
    let flakes: { x: number; y: number; r: number; vy: number; vx: number; phase: number; a: number }[] = [];
    let raf = 0;
    let visible = true;
    let last = performance.now();

    // Un copo prerenderizado (borde suave + sombra azulada) que se escala:
    // se ve sobre el cielo claro de día y es más barato que dibujar sombras por copo.
    const sprite = document.createElement('canvas');
    sprite.width = sprite.height = 32;
    const sc = sprite.getContext('2d');
    if (sc) {
      sc.shadowColor = 'rgba(40, 75, 120, 0.55)';
      sc.shadowBlur = 3;
      sc.shadowOffsetY = 1;
      const g = sc.createRadialGradient(16, 15, 0, 16, 15, 10);
      g.addColorStop(0, '#ffffff');
      g.addColorStop(0.65, 'rgba(255,255,255,0.95)');
      g.addColorStop(1, 'rgba(255,255,255,0)');
      sc.fillStyle = g;
      sc.beginPath();
      sc.arc(16, 15, 10, 0, Math.PI * 2);
      sc.fill();
    }

    const make = (top = false) => {
      // Profundidad: los copos cercanos son más grandes, más rápidos y más opacos.
      const z = Math.random();
      return {
        x: Math.random() * w,
        y: top ? -10 : Math.random() * h,
        r: 1.6 + z * z * 3.8,
        vy: 16 + z * 38,
        vx: -6 + Math.random() * 12,
        phase: Math.random() * Math.PI * 2,
        a: 0.6 + z * 0.4,
      };
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      w = rect.width;
      h = rect.height;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.round(((w * h) / 4200) * density);
      flakes = Array.from({ length: Math.min(220, target) }, () => make());
      if (reduce) draw(0);
    };

    const draw = (dt: number) => {
      ctx.clearRect(0, 0, w, h);
      for (const f of flakes) {
        if (dt) {
          f.phase += dt * 1.4;
          f.y += f.vy * dt;
          f.x += (f.vx + Math.sin(f.phase) * 10) * dt;
          if (f.y > h + 6) Object.assign(f, make(true));
          if (f.x < -6) f.x = w + 6;
          else if (f.x > w + 6) f.x = -6;
        }
        ctx.globalAlpha = f.a;
        const s = f.r * 3.2;
        ctx.drawImage(sprite, f.x - s / 2, f.y - s / 2, s, s);
      }
      ctx.globalAlpha = 1;
    };

    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      draw(dt);
      raf = requestAnimationFrame(tick);
    };
    const start = () => {
      if (reduce || raf || !visible || document.hidden) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (visible) start();
      else stop();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener('visibilitychange', onVis);
    start();
    return () => {
      stop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener('visibilitychange', onVis);
    };
  }, [density]);

  return <canvas ref={ref} aria-hidden="true" className={className ?? 'absolute inset-0 w-full h-full pointer-events-none'} />;
}
