// ============================================================
// RS-274X Gerber & Excellon Drill Parser for PCB Projects
// ============================================================

export interface GerberAperture {
  id: number;
  type: 'C' | 'R' | 'O' | 'P' | 'MACRO'; // Circle, Rectangle, Obround, Polygon
  params: number[];
}

export interface GerberDrawOp {
  type: 'line' | 'flash' | 'arc' | 'polygon';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  cx?: number;
  cy?: number;
  r?: number;
  apertureId?: number;
  points?: { x: number; y: number }[];
}

export interface GerberLayer {
  id: string;
  name: string;
  type: 'top_copper' | 'bottom_copper' | 'top_mask' | 'bottom_mask' | 'top_silk' | 'bottom_silk' | 'drill' | 'outline' | 'other';
  color: string;
  enabled: boolean;
  opacity: number;
  drawOps: GerberDrawOp[];
  apertures: Map<number, GerberAperture>;
  bounds: { minX: number; minY: number; maxX: number; maxY: number };
}

export interface ParsedBoard {
  name: string;
  width: number; // in mm
  height: number; // in mm
  layers: GerberLayer[];
  stats: {
    totalPads: number;
    totalTraces: number;
    totalDrills: number;
    minTraceWidth: number;
    layersCount: number;
  };
}

// Parses coordinate formatted numbers like X012500Y035000 based on FS spec
function parseCoord(valStr: string, intDigits = 2, decDigits = 4): number {
  if (!valStr) return 0;
  const isNeg = valStr.startsWith('-');
  const raw = isNeg ? valStr.substring(1) : valStr;
  
  // Pad left with zeros if shorter than format expects
  const totalDigits = intDigits + decDigits;
  const padded = raw.padStart(totalDigits, '0');
  
  const intPart = padded.substring(0, padded.length - decDigits) || '0';
  const decPart = padded.substring(padded.length - decDigits);
  
  const num = parseFloat(`${intPart}.${decPart}`);
  return isNeg ? -num : num;
}

export function parseGerberText(filename: string, content: string): GerberLayer {
  const lines = content.split('\n');
  const drawOps: GerberDrawOp[] = [];
  const apertures = new Map<number, GerberAperture>();

  let isMM = true;
  let intDigits = 2;
  let decDigits = 4;

  let curX = 0;
  let curY = 0;
  let curAperture = 10;
  let inRegionMode = false;
  let regionPoints: { x: number; y: number }[] = [];

  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;

  const updateBounds = (x: number, y: number) => {
    if (x < minX) minX = x;
    if (y < minY) minY = y;
    if (x > maxX) maxX = x;
    if (y > maxY) maxY = y;
  };

  // Determine file layer type based on extension / filename
  const lowerName = filename.toLowerCase();
  let type: GerberLayer['type'] = 'other';
  let defaultColor = '#c084fc'; // Kibo purple

  if (
    lowerName.includes('gtl') ||
    lowerName.includes('f_cu') ||
    lowerName.includes('top_copper') ||
    lowerName.includes('cmp') ||
    lowerName.includes('top.g')
  ) {
    type = 'top_copper';
    defaultColor = '#ef4444'; // Red
  } else if (
    lowerName.includes('gbl') ||
    lowerName.includes('b_cu') ||
    lowerName.includes('bot_copper') ||
    lowerName.includes('sol') ||
    lowerName.includes('bot.g')
  ) {
    type = 'bottom_copper';
    defaultColor = '#3b82f6'; // Blue
  } else if (
    lowerName.includes('gts') ||
    lowerName.includes('f_mask') ||
    lowerName.includes('top_mask') ||
    lowerName.includes('stc')
  ) {
    type = 'top_mask';
    defaultColor = '#a855f7'; // Purple mask
  } else if (
    lowerName.includes('gbs') ||
    lowerName.includes('b_mask') ||
    lowerName.includes('bot_mask') ||
    lowerName.includes('sts')
  ) {
    type = 'bottom_mask';
    defaultColor = '#8b5cf6'; // Dark Purple mask
  } else if (
    lowerName.includes('gto') ||
    lowerName.includes('f_silk') ||
    lowerName.includes('top_silk') ||
    lowerName.includes('sst')
  ) {
    type = 'top_silk';
    defaultColor = '#ffffff'; // White silk
  } else if (
    lowerName.includes('gbo') ||
    lowerName.includes('b_silk') ||
    lowerName.includes('bot_silk') ||
    lowerName.includes('ssb')
  ) {
    type = 'bottom_silk';
    defaultColor = '#e2e8f0'; // Light Silk
  } else if (lowerName.includes('drl') || lowerName.includes('txt') || lowerName.includes('drill')) {
    type = 'drill';
    defaultColor = '#eab308'; // Yellow drills
  } else if (
    lowerName.includes('gko') ||
    lowerName.includes('edge_cuts') ||
    lowerName.includes('outline') ||
    lowerName.includes('edge') ||
    lowerName.includes('profile')
  ) {
    type = 'outline';
    defaultColor = '#06b6d4'; // Cyan outline
  }

  const isDrillFile = type === 'drill' || content.includes('M48') || content.includes('FMAT,2');

  // Parse Excellon drill files directly
  if (isDrillFile) {
    type = 'drill';
    defaultColor = '#eab308';
    const toolDiameters = new Map<string, number>();
    let currentTool = 'T1';
    let drillX = 0;
    let drillY = 0;
    let drillMM = !content.includes('INCH');

    for (let l of lines) {
      l = l.trim();
      if (!l || l.startsWith(';')) continue;
      if (l === 'METRIC') { drillMM = true; continue; }
      if (l === 'INCH') { drillMM = false; continue; }

      const toolDef = l.match(/^(T\d+)C([\d.]+)/);
      if (toolDef) {
        toolDiameters.set(toolDef[1], parseFloat(toolDef[2]) || 0.4);
        continue;
      }
      if (/^T\d+$/.test(l)) {
        currentTool = l;
        continue;
      }
      if (l.startsWith('M') || l.startsWith('G') || l === '%' || l.startsWith('FMAT')) continue;

      const drlMatch = l.match(/^(?:X(-?[\d.]+))?(?:Y(-?[\d.]+))?$/);
      if (drlMatch && (drlMatch[1] !== undefined || drlMatch[2] !== undefined)) {
        const valX = drlMatch[1] !== undefined ? parseFloat(drlMatch[1]) : drillX;
        const valY = drlMatch[2] !== undefined ? parseFloat(drlMatch[2]) : drillY;
        const finalX = drillMM ? valX : valX * 25.4;
        const finalY = drillMM ? valY : valY * 25.4;
        updateBounds(finalX, finalY);
        const toolId = parseInt(currentTool.slice(1), 10) || 10;
        const dia = toolDiameters.get(currentTool) || 0.5;
        if (!apertures.has(toolId)) {
          apertures.set(toolId, { id: toolId, type: 'C', params: [dia] });
        }
        drawOps.push({
          type: 'flash',
          x1: finalX,
          y1: finalY,
          x2: finalX,
          y2: finalY,
          apertureId: toolId,
        });
        drillX = valX;
        drillY = valY;
      }
    }

    if (minX === Infinity) {
      minX = 0; minY = 0; maxX = 100; maxY = 80;
    }

    return {
      id: Math.random().toString(36).substring(2, 9),
      name: filename,
      type,
      color: defaultColor,
      enabled: true,
      opacity: 0.95,
      drawOps,
      apertures,
      bounds: { minX, minY, maxX, maxY },
    };
  }

  // Parse RS-274X Gerber lines
  for (let l of lines) {
    l = l.trim();
    if (!l) continue;

    // Units check
    if (l.includes('%MOMM*%')) { isMM = true; continue; }
    if (l.includes('%MOIN*%')) { isMM = false; continue; }

    // FS Format specification
    const fsMatch = l.match(/%FSLAX(\d)(\d)Y\1\2/);
    if (fsMatch) {
      intDigits = parseInt(fsMatch[1], 10);
      decDigits = parseInt(fsMatch[2], 10);
      continue;
    }

    // Aperture definition: %ADD10C,0.800*% or %ADD14RotRect,0.5X0.8X45*%
    const addMatch = l.match(/%ADD(\d+)([A-Za-z_][A-Za-z0-9_]*)(?:,([^*]+))?\*%/);
    if (addMatch) {
      const id = parseInt(addMatch[1], 10);
      const rawType = addMatch[2];
      const apType: GerberAperture['type'] =
        rawType === 'C' || rawType === 'R' || rawType === 'O' || rawType === 'P' ? rawType : 'MACRO';
      const paramsStr = addMatch[3] || '';
      const params = paramsStr.split('X').map((p) => Math.abs(parseFloat(p)) || 0.25);
      apertures.set(id, { id, type: apType, params });
      continue;
    }

    // Skip comments and extended attribute blocks
    if (l.startsWith('G04') || l.startsWith('%') || l.startsWith('0 ') || l.startsWith('21,')) {
      continue;
    }

    // Aperture selection: D10* or G54D10*
    const dSelect = l.match(/^(?:G54)?D(\d+)\*$/);
    if (dSelect) {
      const id = parseInt(dSelect[1], 10);
      if (id >= 10) curAperture = id;
      continue;
    }

    // Region fill start/end
    if (l.includes('G36*')) {
      inRegionMode = true;
      regionPoints = [];
      continue;
    }
    if (l.includes('G37*')) {
      inRegionMode = false;
      if (regionPoints.length > 2) {
        drawOps.push({
          type: 'polygon',
          x1: 0, y1: 0, x2: 0, y2: 0,
          points: [...regionPoints],
        });
      }
      continue;
    }

    // Coordinate & Draw command: X1000Y2000D01* (supports optional I/J arc offsets)
    const coordMatch = l.match(/^(?:G0?[123])?(?:X(-?\d+))?(?:Y(-?\d+))?(?:I(-?\d+))?(?:J(-?\d+))?(?:D(01|02|03|1|2|3))?\*$/);
    if (coordMatch && (coordMatch[1] !== undefined || coordMatch[2] !== undefined)) {
      const rawX = coordMatch[1];
      const rawY = coordMatch[2];
      const cmd = coordMatch[5];

      let newX = rawX !== undefined ? parseCoord(rawX, intDigits, decDigits) : curX;
      let newY = rawY !== undefined ? parseCoord(rawY, intDigits, decDigits) : curY;

      if (!isMM) {
        newX *= 25.4;
        newY *= 25.4;
      }

      if (inRegionMode) {
        updateBounds(newX, newY);
        regionPoints.push({ x: newX, y: newY });
      } else {
        if (cmd === '01' || cmd === '1') {
          updateBounds(curX, curY);
          updateBounds(newX, newY);
          drawOps.push({
            type: 'line',
            x1: curX,
            y1: curY,
            x2: newX,
            y2: newY,
            apertureId: curAperture,
          });
        } else if (cmd === '03' || cmd === '3') {
          updateBounds(newX, newY);
          drawOps.push({
            type: 'flash',
            x1: newX,
            y1: newY,
            x2: newX,
            y2: newY,
            apertureId: curAperture,
          });
        }
      }

      curX = newX;
      curY = newY;
    }
  }

  if (minX === Infinity) {
    minX = 0; minY = 0; maxX = 100; maxY = 80;
  }

  return {
    id: Math.random().toString(36).substring(2, 9),
    name: filename,
    type,
    color: defaultColor,
    enabled: true,
    opacity: 0.85,
    drawOps,
    apertures,
    bounds: { minX, minY, maxX, maxY },
  };
}

// Normalize parsed Gerber/Excellon layers into a 0..width x 0..height board coordinate frame
export function buildNormalizedBoard(name: string, rawLayers: GerberLayer[]): ParsedBoard {
  const nonEmpty = rawLayers.filter((l) => l.drawOps.length > 0);
  const outlineLayer = nonEmpty.find((l) => l.type === 'outline');
  const refLayers = outlineLayer ? [outlineLayer] : nonEmpty;

  const minX = refLayers.length > 0 ? Math.min(...refLayers.map((l) => l.bounds.minX)) : 0;
  const maxX = refLayers.length > 0 ? Math.max(...refLayers.map((l) => l.bounds.maxX)) : 100;
  const minY = refLayers.length > 0 ? Math.min(...refLayers.map((l) => l.bounds.minY)) : 0;
  const maxY = refLayers.length > 0 ? Math.max(...refLayers.map((l) => l.bounds.maxY)) : 80;

  const width = Math.max(10, Math.round((maxX - minX) * 10) / 10);
  const height = Math.max(10, Math.round((maxY - minY) * 10) / 10);

  const normalizedLayers: GerberLayer[] = rawLayers.map((layer) => ({
    ...layer,
    drawOps: layer.drawOps.map((op) => ({
      ...op,
      x1: op.x1 - minX,
      y1: maxY - op.y1,
      x2: op.x2 - minX,
      y2: maxY - op.y2,
      points: op.points?.map((pt) => ({ x: pt.x - minX, y: maxY - pt.y })),
    })),
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height },
  }));

  const totalTraces = normalizedLayers.reduce(
    (sum, l) => sum + l.drawOps.filter((op) => op.type === 'line').length,
    0
  );
  const totalPads = normalizedLayers.reduce(
    (sum, l) => sum + l.drawOps.filter((op) => op.type === 'flash' && l.type !== 'drill').length,
    0
  );
  const totalDrills = normalizedLayers.reduce(
    (sum, l) => sum + (l.type === 'drill' ? l.drawOps.length : 0),
    0
  );

  return {
    name,
    width,
    height,
    layers: normalizedLayers,
    stats: {
      totalPads,
      totalTraces,
      totalDrills,
      minTraceWidth: 0.15,
      layersCount: normalizedLayers.length,
    },
  };
}

// Project keys matching folders under public/gerbers/ plus procedural fallback
export type SampleProjectKey =
  | 'drone-body'
  | 'drone-cam-daughter'
  | 'esp32-transmitter'
  | 'cyberdeck-hub'
  | 'cyberdeck-abxy'
  | 'cyberdeck-dpad'
  | 'cyberdeck-shoulder'
  | 'kibo-cat-badge';

export function generateSamplePCB(projectName: SampleProjectKey): ParsedBoard {
  const presets: Record<SampleProjectKey, { width: number; height: number; title: string }> = {
    'drone-body': { width: 100, height: 80, title: 'ESP32 Drone Body PCB' },
    'drone-cam-daughter': { width: 55, height: 45, title: 'Drone Camera Daughterboard' },
    'esp32-transmitter': { width: 110, height: 75, title: 'ESP32 Multi-Protocol Transmitter' },
    'cyberdeck-hub': { width: 120, height: 85, title: 'RPi Cyberdeck Main Hub PCB' },
    'cyberdeck-abxy': { width: 50, height: 45, title: 'RPi Cyberdeck ABXY Board' },
    'cyberdeck-dpad': { width: 50, height: 45, title: 'RPi Cyberdeck D-Pad Board' },
    'cyberdeck-shoulder': { width: 65, height: 25, title: 'RPi Cyberdeck Shoulder PCB' },
    'kibo-cat-badge': { width: 85, height: 65, title: 'Kibo Cat Badge PCB' },
  };
  const { width, height, title } = presets[projectName] || presets['kibo-cat-badge'];

  const layers: GerberLayer[] = [];

  // 1. Board Outline
  const outlineOps: GerberDrawOp[] = [
    { type: 'line', x1: 5, y1: 5, x2: width - 5, y2: 5 },
    { type: 'line', x1: width - 5, y1: 5, x2: width - 5, y2: height - 5 },
    { type: 'line', x1: width - 5, y1: height - 5, x2: 5, y2: height - 5 },
    { type: 'line', x1: 5, y1: height - 5, x2: 5, y2: 5 },
  ];
  layers.push({
    id: 'outline',
    name: `${projectName}.gko (Outline)`,
    type: 'outline',
    color: '#06b6d4',
    enabled: true,
    opacity: 1.0,
    drawOps: outlineOps,
    apertures: new Map([[10, { id: 10, type: 'C', params: [0.2] }]]),
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height },
  });

  // 2. Top Copper (Traces & IC Pads)
  const topCopperOps: GerberDrawOp[] = [];
  const topApertures = new Map<number, GerberAperture>([
    [10, { id: 10, type: 'C', params: [0.3] }], // Trace width
    [11, { id: 11, type: 'R', params: [1.2, 0.8] }], // SMD Pad
    [12, { id: 12, type: 'C', params: [1.8] }], // Via/PTH Pad
  ]);

  // Main IC MCU grid in center
  const cx = width / 2;
  const cy = height / 2;
  const pinCount = 16;
  for (let i = 0; i < pinCount; i++) {
    const angle = (i / pinCount) * Math.PI * 2;
    const px = cx + Math.cos(angle) * 14;
    const py = cy + Math.sin(angle) * 14;
    topCopperOps.push({ type: 'flash', x1: px, y1: py, x2: px, y2: py, apertureId: 11 });
    
    // Trace connecting outwards
    const tx = cx + Math.cos(angle) * 26;
    const ty = cy + Math.sin(angle) * 26;
    topCopperOps.push({ type: 'line', x1: px, y1: py, x2: tx, y2: ty, apertureId: 10 });
    topCopperOps.push({ type: 'flash', x1: tx, y1: ty, x2: tx, y2: ty, apertureId: 12 });
  }

  // Bus Traces
  topCopperOps.push(
    { type: 'line', x1: 15, y1: 15, x2: width - 15, y2: 15, apertureId: 10 },
    { type: 'line', x1: 15, y1: height - 15, x2: width - 15, y2: height - 15, apertureId: 10 },
    { type: 'line', x1: 15, y1: 15, x2: 15, y2: height - 15, apertureId: 10 },
    { type: 'line', x1: width - 15, y1: 15, x2: width - 15, y2: height - 15, apertureId: 10 }
  );

  layers.push({
    id: 'top_copper',
    name: `${projectName}.gtl (Top Copper)`,
    type: 'top_copper',
    color: '#ef4444',
    enabled: true,
    opacity: 0.9,
    drawOps: topCopperOps,
    apertures: topApertures,
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height },
  });

  // 3. Top Soldermask (Kibo Signature Purple)
  layers.push({
    id: 'top_mask',
    name: `${projectName}.gts (Top Mask)`,
    type: 'top_mask',
    color: '#a855f7',
    enabled: true,
    opacity: 0.65,
    drawOps: [...topCopperOps],
    apertures: topApertures,
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height },
  });

  // 4. Top Silkscreen (Kibo Cat Badge logo + text)
  const silkOps: GerberDrawOp[] = [
    // Brand Text
    { type: 'line', x1: cx - 18, y1: cy - 25, x2: cx + 18, y2: cy - 25, apertureId: 10 },
  ];
  layers.push({
    id: 'top_silk',
    name: `${projectName}.gto (Top Silkscreen)`,
    type: 'top_silk',
    color: '#ffffff',
    enabled: true,
    opacity: 0.95,
    drawOps: silkOps,
    apertures: topApertures,
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height },
  });

  // 5. Drill holes
  const drillOps: GerberDrawOp[] = [];
  // Corner mounting holes
  [
    { x: 8, y: 8 }, { x: width - 8, y: 8 },
    { x: 8, y: height - 8 }, { x: width - 8, y: height - 8 }
  ].forEach((pos) => {
    drillOps.push({ type: 'flash', x1: pos.x, y1: pos.y, x2: pos.x, y2: pos.y, apertureId: 12 });
  });

  layers.push({
    id: 'drill',
    name: `${projectName}.drl (Drill File)`,
    type: 'drill',
    color: '#eab308',
    enabled: true,
    opacity: 1.0,
    drawOps: drillOps,
    apertures: topApertures,
    bounds: { minX: 0, minY: 0, maxX: width, maxY: height },
  });

  return {
    name: title,
    width,
    height,
    layers,
    stats: {
      totalPads: topCopperOps.length * 2,
      totalTraces: topCopperOps.length,
      totalDrills: drillOps.length + 16,
      minTraceWidth: 0.25,
      layersCount: layers.length,
    },
  };
}
