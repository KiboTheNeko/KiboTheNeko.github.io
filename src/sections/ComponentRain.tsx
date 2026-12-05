import { useEffect, useRef } from 'react';

function initComponentRain(canvas: HTMLCanvasElement) {
  const ctx = canvas.getContext('2d')!;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let animationFrameId = 0;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const FALL_SPEED = 0.85;
  const COLUMN_DENSITY = 0.75;
  const FONT_SIZE = 15;
  const WAVE_RESOLUTION = 4;
  const MAX_RIPPLES = 40;

  // Electronics-themed glyphs
  const resistorChars = '\u03A9\u2571\u2572\u25AD\u238D';
  const capacitorChars = '\u2524\u251C\u2502\u25EF';
  const icChars = '\u25AD\u25A2\u25EB\u22A1';
  const transistorChars = '\u25B7\u25C1\u25BC\u25B2';
  const sparkChars = '*\u00B7\u2726\u2727';
  const allChars = resistorChars + capacitorChars + icChars + transistorChars + sparkChars;
  const randomChar = () => allChars[Math.floor(Math.random() * allChars.length)];

  interface CharState {
    char: string;
    cycleTimer: number;
    cycleRate: number;
  }

  interface Column {
    x: number;
    y: number;
    speed: number;
    length: number;
    chars: CharState[];
    active: boolean;
    restartDelay: number;
    opacity: number;
    hitWater: boolean;
  }

  interface Ripple {
    x: number;
    y: number;
    radius: number;
    maxRadius: number;
    speed: number;
    life: number;
    decay: number;
  }

  interface WavePoint {
    y: number;
    vy: number;
  }

  let columns: Column[] = [];
  let waterSurface = 0;
  let ripples: Ripple[] = [];
  let wavePoints: WavePoint[] = [];

  function rainColor(_brightness: number, type: string): { r: number; g: number; b: number } {
    if (type === 'head') return { r: 255, g: 235, b: 200 };
    if (type === 'bright') return { r: 212, g: 165, b: 116 };
    if (type === 'mid') return { r: 160, g: 120, b: 80 };
    return { r: 107, g: 91, b: 79 };
  }

  function createColumn(index: number, scatter: boolean): Column {
    const length = 12 + Math.floor(Math.random() * 20);
    const chars: CharState[] = Array.from({ length: length + 5 }, () => ({
      char: randomChar(),
      cycleTimer: Math.random() * 3,
      cycleRate: 0.5 + Math.random() * 2,
    }));

    let y: number;
    if (scatter) {
      if (Math.random() < COLUMN_DENSITY) {
        y = Math.random() * (waterSurface + length * FONT_SIZE) - length * FONT_SIZE * 0.3;
      } else {
        y = -length * FONT_SIZE - Math.random() * height * 0.5;
      }
    } else {
      y = -length * FONT_SIZE * Math.random() * 0.3;
    }

    return {
      x: index * FONT_SIZE,
      y,
      speed: 1.0 + Math.random() * 2.0,
      length,
      chars,
      active: scatter ? Math.random() < (COLUMN_DENSITY + 0.2) : Math.random() < COLUMN_DENSITY,
      restartDelay: 0,
      opacity: 0.5 + Math.random() * 0.5,
      hitWater: false,
    };
  }

  function initSystems() {
    waterSurface = height * 0.82;
    const colCount = Math.floor(width / FONT_SIZE);
    columns = Array.from({ length: colCount }, (_, i) => createColumn(i, true));
    const waveCount = Math.ceil(width / WAVE_RESOLUTION) + 1;
    wavePoints = Array.from({ length: waveCount }, () => ({ y: 0, vy: 0 }));
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    canvas.style.width = width + 'px';
    canvas.style.height = height + 'px';
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    initSystems();
  }

  function spawnRipple(x: number, y: number) {
    if (ripples.length >= MAX_RIPPLES) ripples.shift();
    ripples.push({
      x,
      y,
      radius: 0,
      maxRadius: 30 + Math.random() * 50,
      speed: 20 + Math.random() * 30,
      life: 1.0,
      decay: 0.3 + Math.random() * 0.2,
    });
  }

  function disturbWave(x: number, force: number) {
    const idx = Math.floor(x / WAVE_RESOLUTION);
    const spread = 3;
    for (let i = -spread; i <= spread; i++) {
      const wi = idx + i;
      if (wi >= 0 && wi < wavePoints.length) {
        wavePoints[wi].vy += force * (1 - Math.abs(i) / (spread + 1));
      }
    }
  }

  let lastTime = 0;

  function render(timestamp: number) {
    const dt = Math.min((timestamp - lastTime) / 1000, 0.05);
    lastTime = timestamp;
    const time = timestamp / 1000;

    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = '#050505';
    ctx.fillRect(0, 0, width, height);

    if (!prefersReduced) {
      // Update columns
      for (const col of columns) {
        if (!col.active) {
          col.restartDelay -= dt;
          if (col.restartDelay <= 0) {
            if (Math.random() < COLUMN_DENSITY) {
              Object.assign(col, createColumn(Math.floor(col.x / FONT_SIZE), false), { active: true });
            } else {
              col.restartDelay = 0.3 + Math.random() * 1.5;
            }
          }
          continue;
        }

        const prevY = col.y;
        col.y += col.speed * FALL_SPEED * dt * 60;

        for (const c of col.chars) {
          c.cycleTimer -= dt;
          if (c.cycleTimer <= 0) {
            c.char = randomChar();
            c.cycleTimer = c.cycleRate;
          }
        }

        if (!col.hitWater && col.y >= waterSurface && prevY < waterSurface) {
          col.hitWater = true;
          spawnRipple(col.x + FONT_SIZE * 0.5, waterSurface);
          disturbWave(col.x + FONT_SIZE * 0.5, -2 - Math.random() * 3);
        }

        if (col.y - col.length * FONT_SIZE > waterSurface + 30) {
          col.active = false;
          col.restartDelay = 0.2 + Math.random() * 2;
        }
      }

      // Update ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i];
        r.radius += r.speed * dt;
        r.life -= r.decay * dt;
        if (r.life <= 0 || r.radius > r.maxRadius) {
          ripples.splice(i, 1);
        }
      }

      // Update wave physics
      for (const p of wavePoints) {
        p.vy += -0.03 * p.y;
        p.vy *= 0.97;
        p.y += p.vy;
      }

      // Neighbor propagation - 3 passes
      for (let pass = 0; pass < 3; pass++) {
        for (let i = 0; i < wavePoints.length; i++) {
          if (i > 0) {
            wavePoints[i].vy += 0.25 * (wavePoints[i - 1].y - wavePoints[i].y);
          }
          if (i < wavePoints.length - 1) {
            wavePoints[i].vy += 0.25 * (wavePoints[i + 1].y - wavePoints[i].y);
          }
        }
      }
    }

    // Draw columns
    ctx.font = `${FONT_SIZE}px "GeistMono", "Fira Code", "SF Mono", monospace`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';

    for (const col of columns) {
      if (!col.active) continue;
      for (let j = 0; j < col.length; j++) {
        const charY = col.y - j * FONT_SIZE;
        if (charY > waterSurface || charY < -FONT_SIZE) continue;

        let brightness: number;
        if (j === 0) brightness = 1.0;
        else if (j === 1) brightness = 0.9;
        else if (j < 4) brightness = 0.75 - (j - 2) * 0.08;
        else brightness = Math.max(0, 0.6 * (1 - j / col.length));

        const distToWater = waterSurface - charY;
        if (distToWater < FONT_SIZE * 3) {
          brightness *= Math.max(0, distToWater / (FONT_SIZE * 3));
        }
        brightness *= col.opacity;
        if (brightness < 0.02) continue;

        let colorType: string;
        if (j === 0) colorType = 'head';
        else if (j < 3) colorType = 'bright';
        else if (j < 6) colorType = 'mid';
        else colorType = 'tail';

        const { r, g, b } = rainColor(brightness, colorType);

        ctx.fillStyle = `rgba(${r},${g},${b},${brightness})`;
        if (j === 0) {
          ctx.shadowColor = 'rgba(212, 165, 116, 0.5)';
          ctx.shadowBlur = 8;
        }
        ctx.fillText(col.chars[j % col.chars.length].char, col.x + FONT_SIZE * 0.5, charY);
        if (j === 0) {
          ctx.shadowBlur = 0;
        }
      }
    }

    // Draw water surface
    const waterGrad = ctx.createLinearGradient(0, waterSurface, 0, height);
    waterGrad.addColorStop(0, 'rgba(5, 5, 5, 0.6)');
    waterGrad.addColorStop(1, 'rgba(5, 5, 5, 0.95)');
    ctx.fillStyle = waterGrad;
    ctx.fillRect(0, waterSurface - 2, width, height - waterSurface + 2);

    // Draw waterline path
    ctx.beginPath();
    for (let x = 0; x <= width; x += WAVE_RESOLUTION) {
      const idx = Math.floor(x / WAVE_RESOLUTION);
      const waveY = idx < wavePoints.length ? wavePoints[idx].y : 0;
      const ambient = Math.sin(x * 0.01 + time * 0.8) * 1.5 + Math.sin(x * 0.023 + time * 0.5);
      const py = waterSurface + waveY + ambient;
      if (x === 0) ctx.moveTo(x, py);
      else ctx.lineTo(x, py);
    }
    ctx.strokeStyle = 'rgba(160, 120, 80, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    // Draw ripple rings
    for (const r of ripples) {
      const alpha = r.life * 0.3;
      for (let ring = 0; ring < 3; ring++) {
        const ringRadius = r.radius - ring * 8;
        if (ringRadius <= 0) continue;
        ctx.beginPath();
        ctx.ellipse(r.x, r.y + ring * 2, ringRadius, ringRadius * 0.3, 0, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(160, 120, 80, ${alpha * (1 - ring * 0.3)})`;
        ctx.lineWidth = 1 - ring * 0.2;
        ctx.stroke();
      }
    }

    animationFrameId = requestAnimationFrame(render);
  }

  function handleInteract(e: MouseEvent | TouchEvent) {
    const touch = 'touches' in e ? e.touches[0] : null;
    const x = touch ? touch.clientX : (e as MouseEvent).clientX;
    const y = touch ? touch.clientY : (e as MouseEvent).clientY;

    disturbWave(x, -4 - Math.random() * 3);
    spawnRipple(x, waterSurface);

    const colIdx = Math.floor(x / FONT_SIZE);
    for (let di = -1; di <= 1; di++) {
      if (columns[colIdx + di]) {
        Object.assign(columns[colIdx + di], {
          active: true,
          y: y,
          speed: 2.5 + Math.random() * 2,
          hitWater: false,
        });
      }
    }
  }

  window.addEventListener('resize', resize);
  canvas.addEventListener('click', handleInteract);
  canvas.addEventListener('touchstart', handleInteract as EventListener, { passive: false });

  resize();
  animationFrameId = requestAnimationFrame(render);

  return () => {
    window.removeEventListener('resize', resize);
    canvas.removeEventListener('click', handleInteract);
    canvas.removeEventListener('touchstart', handleInteract as EventListener);
    cancelAnimationFrame(animationFrameId);
  };
}

export default function ComponentRain() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const cleanup = initComponentRain(canvasRef.current);
    return cleanup;
  }, []);

  return (
    <canvas
      ref={canvasRef}
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 1,
      }}
    />
  );
}
