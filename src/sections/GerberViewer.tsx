import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  buildNormalizedBoard,
  generateSamplePCB,
  parseGerberText,
  type ParsedBoard,
  type SampleProjectKey,
} from '../lib/gerberParser';
import GerberCanvas2D from '../components/GerberCanvas2D';
import Gerber3D from '../components/Gerber3D';
import ProjectSelectorModal, { PROJECT_LIBRARY } from '../components/ProjectSelectorModal';

export default function GerberViewer() {
  const [activeProjectKey, setActiveProjectKey] = useState<SampleProjectKey>('drone-body');
  const [board, setBoard] = useState<ParsedBoard>(() => generateSamplePCB('drone-body'));
  const [viewMode, setViewMode] = useState<'2d' | '3d'>('2d');
  const [colorTheme, setColorTheme] = useState<'neon-purple' | 'classic-green' | 'matte-black' | 'royal-blue'>('neon-purple');
  const [exploded, setExploded] = useState(false);
  const [dragOver, setDragOver] = useState(false);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Switch pre-loaded PCB project from Modal or Dropdown.
  // Automatically loads real .gbr/.drl files from public/gerbers/<project-key>/ when present.
  const handleSelectProject = useCallback(async (sampleKey: SampleProjectKey) => {
    setActiveProjectKey(sampleKey);
    const projMeta = PROJECT_LIBRARY.find((p) => p.key === sampleKey);
    if (!projMeta) {
      setBoard(generateSamplePCB(sampleKey));
      return;
    }

    try {
      const loadedLayers = (
        await Promise.all(
          projMeta.files.map(async (fname) => {
            const res = await fetch(`/gerbers/${sampleKey}/${fname}`);
            const contentType = res.headers.get('content-type') || '';
            if (!res.ok || contentType.includes('text/html')) return null;
            const text = await res.text();
            if (!text || text.trimStart().startsWith('<!doctype') || text.trimStart().startsWith('<html')) {
              return null;
            }
            return parseGerberText(fname, text);
          })
        )
      ).filter((layer): layer is NonNullable<typeof layer> => layer !== null);

      if (loadedLayers.length > 0) {
        setBoard(buildNormalizedBoard(projMeta.title, loadedLayers));
        return;
      }
    } catch {
      // Fall back to sample generator if static files are not present
    }

    setBoard(generateSamplePCB(sampleKey));
  }, []);

  useEffect(() => {
    handleSelectProject('drone-body');
  }, [handleSelectProject]);

  // Handle uploaded Gerber / .grbr file
  const handleFileUpload = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const file = files[0];
    const reader = new FileReader();

    reader.onload = (e) => {
      const content = e.target?.result as string;
      if (content) {
        const parsedLayer = parseGerberText(file.name, content);
        setBoard((prev) => {
          const updatedLayers = [parsedLayer, ...prev.layers];
          return {
            ...prev,
            name: `Custom Board (${file.name})`,
            layers: updatedLayers,
            stats: {
              ...prev.stats,
              totalTraces: prev.stats.totalTraces + parsedLayer.drawOps.length,
              layersCount: updatedLayers.length,
            },
          };
        });
      }
    };

    reader.readAsText(file);
  };

  // Drag & drop handlers
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    handleFileUpload(e.dataTransfer.files);
  };

  // Toggle layer visibility
  const toggleLayer = (layerId: string) => {
    setBoard((prev) => ({
      ...prev,
      layers: prev.layers.map((l) => (l.id === layerId ? { ...l, enabled: !l.enabled } : l)),
    }));
  };

  // Change layer opacity
  const changeOpacity = (layerId: string, opacity: number) => {
    setBoard((prev) => ({
      ...prev,
      layers: prev.layers.map((l) => (l.id === layerId ? { ...l, opacity } : l)),
    }));
  };

  const currentProjectInfo = PROJECT_LIBRARY.find((p) => p.key === activeProjectKey);

  return (
    <section
      id="gerber-viewer"
      className="py-24 px-6 md:px-12 bg-[#06050a] border-b border-white/5 text-white relative z-10"
    >
      <div className="max-w-7xl mx-auto">
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-10 gap-6">
          <div>
            <div className="font-mono text-xs text-purple-400 tracking-[0.2em] uppercase mb-3 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-purple-500 animate-pulse" />
              KIBO PCB TOOLS
            </div>
            <h2 className="font-mono text-3xl md:text-5xl font-semibold text-white tracking-tight">
              .grbr Gerber File Viewer
            </h2>
            <p className="text-gray-400 font-sans text-sm md:text-base max-w-2xl mt-3 leading-relaxed">
              Inspect Gerber files (`.grbr`, `.gbr`, `.gtl`, `.drl`) for your PCB hardware projects.
              Toggle layers, measure trace clearances, and view 3D photorealistic board renders.
            </p>
          </div>

          {/* Action Buttons: Open Project Window & Upload */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Open Project Library Window Button */}
            <button
              onClick={() => setIsModalOpen(true)}
              className="bg-[#1a1429] hover:bg-purple-900/50 text-purple-200 border border-purple-500/40 font-mono text-xs px-5 py-2.5 rounded-lg transition-all flex items-center gap-2.5 shadow-lg shadow-purple-950/50 hover:scale-[1.02]"
            >
              <span className="text-base">📁</span>
              <span>Open Project Window</span>
              <span className="bg-purple-500/30 text-purple-300 text-[10px] px-2 py-0.5 rounded font-semibold border border-purple-400/30">
                {PROJECT_LIBRARY.length} Projects
              </span>
            </button>

            {/* Quick Dropdown */}
            <select
              value={activeProjectKey}
              onChange={(e) => handleSelectProject(e.target.value as SampleProjectKey)}
              className="bg-[#120e1e] text-purple-200 border border-purple-500/30 rounded-lg px-4 py-2.5 font-mono text-xs focus:outline-none focus:border-purple-400 cursor-pointer"
            >
              {PROJECT_LIBRARY.map((proj) => (
                <option key={proj.key} value={proj.key}>
                  {proj.icon} {proj.title}
                </option>
              ))}
            </select>

            {/* Upload File */}
            <button
              onClick={() => fileInputRef.current?.click()}
              className="bg-purple-600 hover:bg-purple-500 text-white font-mono text-xs px-5 py-2.5 rounded-lg transition-all shadow-lg shadow-purple-900/30 flex items-center gap-2 hover:scale-[1.02]"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
              </svg>
              Upload .grbr
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".grbr,.gbr,.gtl,.gbl,.gts,.gbs,.gto,.gbo,.drl,.txt"
              className="hidden"
              onChange={(e) => handleFileUpload(e.target.files)}
            />
          </div>
        </div>

        {/* Currently Active Project Banner */}
        <div className="mb-6 p-4 rounded-xl bg-gradient-to-r from-purple-950/30 via-[#100b21] to-[#0a0814] border border-purple-500/20 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="text-2xl">{currentProjectInfo?.icon || '📟'}</span>
            <div>
              <div className="font-mono text-xs text-purple-300 font-semibold flex items-center gap-2">
                ACTIVE PCB PROJECT: {board.name}
                <span className="px-2 py-0.5 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30 text-[10px]">
                  {currentProjectInfo?.layers || 'Custom Board'}
                </span>
              </div>
              <p className="text-xs text-gray-400 font-sans mt-0.5">
                {currentProjectInfo?.description || 'Loaded Gerber layers for custom user design.'}
              </p>
            </div>
          </div>

          <button
            onClick={() => setIsModalOpen(true)}
            className="text-xs font-mono text-purple-400 hover:text-purple-300 underline flex items-center gap-1"
          >
            Change Project in Window →
          </button>
        </div>

        {/* Drag & Drop Zone */}
        <div
          onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onDrop={handleDrop}
          className={`mb-8 border-2 border-dashed rounded-xl p-3.5 text-center transition-all ${
            dragOver
              ? 'border-purple-400 bg-purple-950/30 scale-[1.01]'
              : 'border-white/10 bg-white/[0.02] hover:border-purple-500/40'
          }`}
        >
          <span className="font-mono text-xs text-gray-400">
            💡 Drag & Drop your Gerber (<code className="text-purple-300">.grbr</code>, <code className="text-purple-300">.gbr</code>, <code className="text-purple-300">.drl</code>) file here to load custom PCB layers.
          </span>
        </div>

        {/* Main Inspector Window */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Left 3 Columns: Viewer Display */}
          <div className="lg:col-span-3 bg-[#0c0a14] border border-white/10 rounded-xl overflow-hidden shadow-2xl flex flex-col">
            {/* Viewer Header Controls Bar */}
            <div className="bg-[#120e1e] border-b border-white/10 px-5 py-3 flex flex-wrap items-center justify-between gap-4">
              {/* 2D / 3D Mode Toggle */}
              <div className="flex items-center bg-black/40 p-1 rounded-lg border border-white/10">
                <button
                  onClick={() => setViewMode('2d')}
                  className={`px-4 py-1.5 font-mono text-xs rounded-md transition-all ${
                    viewMode === '2d'
                      ? 'bg-purple-600 text-white font-medium shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  2D Layer View
                </button>
                <button
                  onClick={() => setViewMode('3d')}
                  className={`px-4 py-1.5 font-mono text-xs rounded-md transition-all ${
                    viewMode === '3d'
                      ? 'bg-purple-600 text-white font-medium shadow'
                      : 'text-gray-400 hover:text-white'
                  }`}
                >
                  3D PCB View
                </button>
              </div>

              {/* Theme & Explode Options */}
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs text-gray-400">Theme:</span>
                  <select
                    value={colorTheme}
                    onChange={(e) => setColorTheme(e.target.value as any)}
                    className="bg-[#1a1429] text-white border border-white/10 rounded px-2.5 py-1 font-mono text-xs"
                  >
                    <option value="neon-purple">💜 Kibo Neon</option>
                    <option value="classic-green">🟢 Classic Green</option>
                    <option value="matte-black">🖤 Matte Black</option>
                    <option value="royal-blue">💙 Royal Blue</option>
                  </select>
                </div>

                {viewMode === '3d' && (
                  <button
                    onClick={() => setExploded(!exploded)}
                    className={`px-3 py-1 font-mono text-xs border rounded transition-all ${
                      exploded
                        ? 'bg-purple-500/20 border-purple-400 text-purple-200'
                        : 'border-white/10 text-gray-400 hover:text-white'
                    }`}
                  >
                    {exploded ? 'Collapse 3D' : 'Explode Layers'}
                  </button>
                )}
              </div>
            </div>

            {/* Viewer Canvas Render */}
            {viewMode === '2d' ? (
              <GerberCanvas2D board={board} colorTheme={colorTheme} />
            ) : (
              <Gerber3D board={board} colorTheme={colorTheme} exploded={exploded} />
            )}

            {/* DFM Stats Footer */}
            <div className="bg-[#0e0b17] border-t border-white/10 p-4 grid grid-cols-2 md:grid-cols-5 gap-4 text-center">
              <div>
                <div className="text-[11px] font-mono text-gray-400 uppercase">Board Size</div>
                <div className="font-mono text-sm font-semibold text-purple-300">
                  {board.width} × {board.height} mm
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-gray-400 uppercase">Total Traces</div>
                <div className="font-mono text-sm font-semibold text-purple-300">
                  {board.stats.totalTraces}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-gray-400 uppercase">Min Clearance</div>
                <div className="font-mono text-sm font-semibold text-purple-300">
                  {board.stats.minTraceWidth} mm
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-gray-400 uppercase">Drill Holes</div>
                <div className="font-mono text-sm font-semibold text-purple-300">
                  {board.stats.totalDrills}
                </div>
              </div>
              <div>
                <div className="text-[11px] font-mono text-gray-400 uppercase">Total Layers</div>
                <div className="font-mono text-sm font-semibold text-purple-300">
                  {board.layers.length} Layers
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Layer Visibility & Opacity Controls */}
          <div className="bg-[#0c0a14] border border-white/10 rounded-xl p-5 shadow-2xl flex flex-col justify-between">
            <div>
              <div className="font-mono text-xs font-semibold text-gray-300 uppercase tracking-wider mb-4 pb-2 border-b border-white/10 flex items-center justify-between">
                <span>Gerber Layers</span>
                <span className="text-[10px] text-purple-400">{board.layers.length} Total</span>
              </div>

              <div className="space-y-3 overflow-y-auto max-h-[380px] pr-1">
                {board.layers.map((layer) => (
                  <div
                    key={layer.id}
                    className="p-2.5 rounded bg-white/[0.02] border border-white/5 hover:border-purple-500/30 transition-all"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <label className="flex items-center gap-2.5 cursor-pointer text-xs font-mono text-gray-200">
                        <input
                          type="checkbox"
                          checked={layer.enabled}
                          onChange={() => toggleLayer(layer.id)}
                          className="accent-purple-500 rounded cursor-pointer w-4 h-4"
                        />
                        <span
                          className="w-3 h-3 rounded-full inline-block border border-white/20"
                          style={{ backgroundColor: layer.color }}
                        />
                        <span className="truncate max-w-[140px]" title={layer.name}>
                          {layer.name}
                        </span>
                      </label>
                    </div>

                    {/* Opacity slider */}
                    {layer.enabled && (
                      <div className="flex items-center gap-2 pl-6">
                        <span className="text-[10px] font-mono text-gray-500">Opacity:</span>
                        <input
                          type="range"
                          min="0.1"
                          max="1.0"
                          step="0.05"
                          value={layer.opacity}
                          onChange={(e) => changeOpacity(layer.id, parseFloat(e.target.value))}
                          className="w-full h-1 accent-purple-500 bg-white/10 rounded cursor-pointer"
                        />
                        <span className="text-[10px] font-mono text-gray-400 min-w-[28px]">
                          {Math.round(layer.opacity * 100)}%
                        </span>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Quick Export Summary */}
            <div className="mt-6 pt-4 border-t border-white/10">
              <button
                onClick={() => alert(`Gerber inspection summary generated for ${board.name}.\nSize: ${board.width}x${board.height}mm\nLayers: ${board.layers.length}`)}
                className="w-full bg-white/5 hover:bg-white/10 border border-white/10 text-white font-mono text-xs py-2 rounded transition-colors"
              >
                Export Gerber Metrics
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Project Selector Window Modal */}
      <ProjectSelectorModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSelectProject={handleSelectProject}
        currentProjectKey={activeProjectKey}
      />
    </section>
  );
}
