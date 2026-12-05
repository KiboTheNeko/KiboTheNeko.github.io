import React, { useRef, useEffect, useState, useCallback } from 'react';
import type { ParsedBoard } from '../lib/gerberParser';

interface GerberCanvas2DProps {
  board: ParsedBoard;
  colorTheme: 'neon-purple' | 'classic-green' | 'matte-black' | 'royal-blue';
}

export default function GerberCanvas2D({ board, colorTheme }: GerberCanvas2DProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Pan & Zoom state
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Mouse coordinate readout
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Measurement mode
  const [measuring, setMeasuring] = useState(false);
  const [measureStart, setMeasureStart] = useState<{ x: number; y: number } | null>(null);
  const [measureEnd, setMeasureEnd] = useState<{ x: number; y: number } | null>(null);

  // Background & substrate colors based on theme
  const getThemeColors = () => {
    switch (colorTheme) {
      case 'neon-purple':
        return { bg: '#080511', pcb: '#1e0c38', grid: 'rgba(192, 132, 252, 0.08)', outline: '#c084fc' };
      case 'classic-green':
        return { bg: '#031008', pcb: '#0b3d1f', grid: 'rgba(34, 197, 94, 0.08)', outline: '#22c55e' };
      case 'matte-black':
        return { bg: '#050505', pcb: '#141414', grid: 'rgba(255, 255, 255, 0.06)', outline: '#d4a574' };
      case 'royal-blue':
        return { bg: '#040b17', pcb: '#0d254c', grid: 'rgba(59, 130, 246, 0.08)', outline: '#60a5fa' };
    }
  };

  const themeColors = getThemeColors();

  // Reset view to fit canvas
  const resetView = useCallback(() => {
    if (!containerRef.current) return;
    const cw = containerRef.current.clientWidth;
    const ch = containerRef.current.clientHeight;
    
    // Fit board in canvas with padding
    const scaleX = (cw * 0.75) / board.width;
    const scaleY = (ch * 0.75) / board.height;
    const newZoom = Math.min(scaleX, scaleY);

    setZoom(newZoom);
    setPan({
      x: (cw - board.width * newZoom) / 2,
      y: (ch - board.height * newZoom) / 2,
    });
    setMeasureStart(null);
    setMeasureEnd(null);
  }, [board]);

  useEffect(() => {
    resetView();
  }, [board, resetView]);

  // Render Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !containerRef.current) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = containerRef.current.clientWidth;
    const height = containerRef.current.clientHeight;
    canvas.width = width * window.devicePixelRatio;
    canvas.height = height * window.devicePixelRatio;

    ctx.save();
    ctx.scale(window.devicePixelRatio, window.devicePixelRatio);

    // 1. Clear background
    ctx.fillStyle = themeColors.bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw grid lines
    const gridSize = 20 * (zoom / 5);
    if (gridSize > 8) {
      ctx.strokeStyle = themeColors.grid;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (let x = pan.x % gridSize; x < width; x += gridSize) {
        ctx.moveTo(x, 0); ctx.lineTo(x, height);
      }
      for (let y = pan.y % gridSize; y < height; y += gridSize) {
        ctx.moveTo(0, y); ctx.lineTo(width, y);
      }
      ctx.stroke();
    }

    // Transform coordinate system for board (Origin top-left of board)
    ctx.save();
    ctx.translate(pan.x, pan.y);
    ctx.scale(zoom, zoom);

    // 3. Draw PCB Substrate Board Body
    ctx.fillStyle = themeColors.pcb;
    ctx.fillRect(0, 0, board.width, board.height);
    ctx.strokeStyle = themeColors.outline;
    ctx.lineWidth = 0.5;
    ctx.strokeRect(0, 0, board.width, board.height);

    // 4. Render Layers in Order
    board.layers.forEach((layer) => {
      if (!layer.enabled) return;

      ctx.save();
      ctx.globalAlpha = layer.opacity;

      // Select color based on layer type & theme
      let drawColor = layer.color;
      if (colorTheme === 'neon-purple') {
        if (layer.type === 'top_copper') drawColor = '#f43f5e';
        if (layer.type === 'top_mask') drawColor = '#a855f7';
        if (layer.type === 'bottom_copper') drawColor = '#3b82f6';
      }

      ctx.strokeStyle = drawColor;
      ctx.fillStyle = drawColor;

      layer.drawOps.forEach((op) => {
        const ap = op.apertureId !== undefined ? layer.apertures.get(op.apertureId) : undefined;
        const apW = ap?.params?.[0] && ap.params[0] > 0 ? ap.params[0] : 0.3;
        const apH = ap?.params?.[1] && ap.params[1] > 0 ? ap.params[1] : apW;

        if (op.type === 'line') {
          ctx.beginPath();
          ctx.lineCap = 'round';
          ctx.lineWidth = Math.max(0.15, Math.min(apW, 1.5));
          ctx.moveTo(op.x1, op.y1);
          ctx.lineTo(op.x2, op.y2);
          ctx.stroke();
        } else if (op.type === 'flash') {
          if (ap?.type === 'R' || ap?.type === 'MACRO') {
            const rw = Math.max(0.25, Math.min(apW, 4));
            const rh = Math.max(0.25, Math.min(apH, 4));
            ctx.fillRect(op.x1 - rw / 2, op.y1 - rh / 2, rw, rh);
          } else {
            const radius = Math.max(0.2, Math.min(apW / 2, 2.2));
            ctx.beginPath();
            ctx.arc(op.x1, op.y1, radius, 0, Math.PI * 2);
            ctx.fill();
          }
        } else if (op.type === 'polygon' && op.points) {
          ctx.beginPath();
          op.points.forEach((pt, i) => {
            if (i === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.fill();
        }
      });

      ctx.restore();
    });

    // 5. Draw Measurement Line if active
    if (measureStart) {
      const end = measureEnd || mousePos;
      ctx.save();
      ctx.strokeStyle = '#f59e0b'; // Amber yellow
      ctx.lineWidth = 1.5 / zoom;
      ctx.beginPath();
      ctx.moveTo(measureStart.x, measureStart.y);
      ctx.lineTo(end.x, end.y);
      ctx.stroke();

      // Measurement dots
      ctx.fillStyle = '#f59e0b';
      ctx.beginPath();
      ctx.arc(measureStart.x, measureStart.y, 3 / zoom, 0, Math.PI * 2);
      ctx.arc(end.x, end.y, 3 / zoom, 0, Math.PI * 2);
      ctx.fill();

      // Distance Text
      const dx = end.x - measureStart.x;
      const dy = end.y - measureStart.y;
      const dist = Math.sqrt(dx * dx + dy * dy).toFixed(2);
      const midX = (measureStart.x + end.x) / 2;
      const midY = (measureStart.y + end.y) / 2;

      ctx.font = `${12 / zoom}px 'GeistMono', monospace`;
      ctx.fillStyle = '#ffffff';
      ctx.fillText(`${dist} mm`, midX + 5 / zoom, midY - 5 / zoom);
      ctx.restore();
    }

    ctx.restore(); // board scale transform
    ctx.restore(); // devicePixelRatio
  }, [board, pan, zoom, colorTheme, themeColors, measureStart, measureEnd, mousePos]);

  // Event handlers: Wheel Zoom
  const handleWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const zoomFactor = e.deltaY < 0 ? 1.15 : 0.85;
    const newZoom = Math.min(Math.max(zoom * zoomFactor, 0.5), 25);

    if (containerRef.current) {
      const rect = containerRef.current.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;

      setPan((prev) => ({
        x: mouseX - (mouseX - prev.x) * (newZoom / zoom),
        y: mouseY - (mouseY - prev.y) * (newZoom / zoom),
      }));
      setZoom(newZoom);
    }
  };

  // Mouse Drag / Pan / Measure
  const handleMouseDown = (e: React.MouseEvent) => {
    if (e.button === 0) {
      const rect = containerRef.current?.getBoundingClientRect();
      if (!rect) return;
      const mx = (e.clientX - rect.left - pan.x) / zoom;
      const my = (e.clientY - rect.top - pan.y) / zoom;

      if (measuring) {
        if (!measureStart) {
          setMeasureStart({ x: mx, y: my });
        } else if (!measureEnd) {
          setMeasureEnd({ x: mx, y: my });
        } else {
          setMeasureStart({ x: mx, y: my });
          setMeasureEnd(null);
        }
      } else {
        setIsDragging(true);
        setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
      }
    }
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (rect) {
      const mx = (e.clientX - rect.left - pan.x) / zoom;
      const my = (e.clientY - rect.top - pan.y) / zoom;
      setMousePos({ x: mx, y: my });
    }

    if (isDragging) {
      setPan({
        x: e.clientX - dragStart.x,
        y: e.clientY - dragStart.y,
      });
    }
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full h-[540px] overflow-hidden select-none"
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      style={{ cursor: measuring ? 'crosshair' : isDragging ? 'grabbing' : 'grab' }}
    >
      <canvas ref={canvasRef} className="w-full h-full block" />

      {/* Floating Toolbar Controls */}
      <div className="absolute top-4 right-4 flex items-center gap-2 bg-[#0d0d12]/90 backdrop-blur-md p-2 border border-white/10 rounded">
        <button
          onClick={() => setZoom((z) => Math.min(z * 1.25, 25))}
          className="px-2.5 py-1 text-xs font-mono text-white/80 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-colors"
          title="Zoom In"
        >
          +
        </button>
        <button
          onClick={() => setZoom((z) => Math.max(z * 0.8, 0.5))}
          className="px-2.5 py-1 text-xs font-mono text-white/80 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-colors"
          title="Zoom Out"
        >
          -
        </button>
        <button
          onClick={resetView}
          className="px-2.5 py-1 text-xs font-mono text-white/80 hover:text-white bg-white/5 hover:bg-white/10 rounded transition-colors"
          title="Reset View"
        >
          Reset
        </button>
        <div className="w-px h-4 bg-white/10 mx-1" />
        <button
          onClick={() => {
            setMeasuring(!measuring);
            setMeasureStart(null);
            setMeasureEnd(null);
          }}
          className={`px-3 py-1 text-xs font-mono rounded transition-colors ${
            measuring
              ? 'bg-purple-600 text-white font-semibold'
              : 'bg-white/5 text-white/80 hover:bg-white/10'
          }`}
        >
          {measuring ? 'Ruler Active' : 'Measure'}
        </button>
      </div>

      {/* Mouse Position HUD */}
      <div className="absolute bottom-4 left-4 bg-[#0d0d12]/90 backdrop-blur-md px-3 py-1.5 border border-white/10 text-[11px] font-mono text-white/70 flex gap-4">
        <span>X: {mousePos.x.toFixed(2)} mm</span>
        <span>Y: {mousePos.y.toFixed(2)} mm</span>
        <span className="text-purple-400">Zoom: {(zoom * 10).toFixed(0)}%</span>
      </div>
    </div>
  );
}
