import { useState } from 'react';
import type { SampleProjectKey } from '../lib/gerberParser';

export interface PCBProjectItem {
  key: SampleProjectKey;
  title: string;
  category: 'Drones & UAV' | 'Wireless & RF' | 'Cyberdeck Hardware' | 'Badges & Audio';
  layers: string;
  finish: string;
  dimensions: string;
  fileCount: number;
  description: string;
  files: string[];
  gradient: string;
  icon: string;
}

export const PROJECT_LIBRARY: PCBProjectItem[] = [
  {
    key: 'drone-body',
    title: 'ESP32 Drone Body Mainboard',
    category: 'Drones & UAV',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Flight controller & power distribution mainboard for Kibo ESP32 drone platform with PTH/NPTH drill files.',
    files: [
      'esp32_dron-Edge_Cuts.gbr',
      'esp32_dron-F_Cu.gbr',
      'esp32_dron-B_Cu.gbr',
      'esp32_dron-F_Mask.gbr',
      'esp32_dron-B_Mask.gbr',
      'esp32_dron-F_Silkscreen.gbr',
      'esp32_dron-B_Silkscreen.gbr',
      'esp32_dron-PTH.drl',
      'esp32_dron-NPTH.drl',
    ],
    gradient: 'from-purple-600/30 to-pink-600/30 border-purple-500/40',
    icon: '🚁',
  },
  {
    key: 'drone-cam-daughter',
    title: 'Drone Camera Daughterboard',
    category: 'Drones & UAV',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Compact camera interface daughterboard designed to mount on the ESP32 Drone Body.',
    files: [
      'camera_daughter-Edge_Cuts.gbr',
      'camera_daughter-F_Cu.gbr',
      'camera_daughter-B_Cu.gbr',
      'camera_daughter-F_Mask.gbr',
      'camera_daughter-B_Mask.gbr',
      'camera_daughter-F_Silkscreen.gbr',
      'camera_daughter-B_Silkscreen.gbr',
      'camera_daughter-PTH.drl',
      'camera_daughter-NPTH.drl',
    ],
    gradient: 'from-cyan-600/30 to-blue-600/30 border-cyan-500/40',
    icon: '📷',
  },
  {
    key: 'esp32-transmitter',
    title: 'ESP32 Multi-Protocol Transmitter',
    category: 'Wireless & RF',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Custom ESP32 multi-protocol RC & telemetry transmitter mainboard with high-density routing.',
    files: [
      'Transmitter_KiCad-Edge_Cuts.gbr',
      'Transmitter_KiCad-F_Cu.gbr',
      'Transmitter_KiCad-B_Cu.gbr',
      'Transmitter_KiCad-F_Mask.gbr',
      'Transmitter_KiCad-B_Mask.gbr',
      'Transmitter_KiCad-F_Silkscreen.gbr',
      'Transmitter_KiCad-B_Silkscreen.gbr',
      'Transmitter_KiCad-PTH.drl',
      'Transmitter_KiCad-NPTH.drl',
    ],
    gradient: 'from-emerald-600/30 to-cyan-600/30 border-emerald-500/40',
    icon: '📡',
  },
  {
    key: 'cyberdeck-hub',
    title: 'RPi Cyberdeck Main Hub PCB',
    category: 'Cyberdeck Hardware',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Central USB/power/interconnect hub board for the custom Raspberry Pi Cyberdeck build.',
    files: [
      'hub-Edge_Cuts.gbr',
      'hub-F_Cu.gbr',
      'hub-B_Cu.gbr',
      'hub-F_Mask.gbr',
      'hub-B_Mask.gbr',
      'hub-F_Silkscreen.gbr',
      'hub-B_Silkscreen.gbr',
      'hub-PTH.drl',
      'hub-NPTH.drl',
    ],
    gradient: 'from-[#d4a574]/30 to-amber-600/30 border-[#d4a574]/40',
    icon: '💻',
  },
  {
    key: 'cyberdeck-abxy',
    title: 'RPi Cyberdeck ABXY Control PCB',
    category: 'Cyberdeck Hardware',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Right-hand ABXY tactile action button breakout PCB for the Raspberry Pi Cyberdeck.',
    files: [
      'abxy-Edge_Cuts.gbr',
      'abxy-F_Cu.gbr',
      'abxy-B_Cu.gbr',
      'abxy-F_Mask.gbr',
      'abxy-B_Mask.gbr',
      'abxy-F_Silkscreen.gbr',
      'abxy-B_Silkscreen.gbr',
      'abxy-PTH.drl',
      'abxy-NPTH.drl',
    ],
    gradient: 'from-violet-600/30 to-fuchsia-600/30 border-violet-500/40',
    icon: '🎮',
  },
  {
    key: 'cyberdeck-dpad',
    title: 'RPi Cyberdeck D-Pad Control PCB',
    category: 'Cyberdeck Hardware',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Left-hand directional pad PCB module for the Raspberry Pi Cyberdeck.',
    files: [
      'dpad-Edge_Cuts.gbr',
      'dpad-F_Cu.gbr',
      'dpad-B_Cu.gbr',
      'dpad-F_Mask.gbr',
      'dpad-B_Mask.gbr',
      'dpad-F_Silkscreen.gbr',
      'dpad-B_Silkscreen.gbr',
      'dpad-PTH.drl',
      'dpad-NPTH.drl',
    ],
    gradient: 'from-blue-600/30 to-indigo-600/30 border-blue-500/40',
    icon: '🕹️',
  },
  {
    key: 'cyberdeck-shoulder',
    title: 'RPi Cyberdeck Shoulder Trigger PCB',
    category: 'Cyberdeck Hardware',
    layers: '2-Layer KiCad PCB',
    finish: 'Real Gerber Files',
    dimensions: 'KiCad Edge Cuts',
    fileCount: 9,
    description: 'Ergonomic shoulder-button daughterboard for the Raspberry Pi Cyberdeck enclosure.',
    files: [
      'shoulder-Edge_Cuts.gbr',
      'shoulder-F_Cu.gbr',
      'shoulder-B_Cu.gbr',
      'shoulder-F_Mask.gbr',
      'shoulder-B_Mask.gbr',
      'shoulder-F_Silkscreen.gbr',
      'shoulder-B_Silkscreen.gbr',
      'shoulder-PTH.drl',
      'shoulder-NPTH.drl',
    ],
    gradient: 'from-amber-600/30 to-red-600/30 border-amber-500/40',
    icon: '🎛️',
  },
  {
    key: 'kibo-cat-badge',
    title: 'Kibo Cat Badge PCB v1.2 (Demo)',
    category: 'Badges & Audio',
    layers: '2-Layer Demo PCB',
    finish: 'ENIG Gold Finish',
    dimensions: '85.0 × 65.0 mm',
    fileCount: 5,
    description: 'Procedural demo board for the Kibo neon purple cat badge with capacitive touch and RGB LEDs.',
    files: ['badge.gko', 'badge.gtl', 'badge.gts', 'badge.gto', 'badge.drl'],
    gradient: 'from-purple-600/20 to-pink-600/20 border-purple-500/30',
    icon: '🐱',
  },
];

interface ProjectSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectProject: (key: SampleProjectKey) => void;
  currentProjectKey: SampleProjectKey;
}

export default function ProjectSelectorModal({
  isOpen,
  onClose,
  onSelectProject,
  currentProjectKey,
}: ProjectSelectorModalProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  if (!isOpen) return null;

  const categories = ['All', 'Drones & UAV', 'Wireless & RF', 'Cyberdeck Hardware', 'Badges & Audio'];

  const filteredProjects = PROJECT_LIBRARY.filter((proj) => {
    const matchesSearch =
      proj.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      proj.layers.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesCategory = selectedCategory === 'All' || proj.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fadeIn">
      {/* Modal Container */}
      <div
        className="bg-[#0b0914] border border-white/15 rounded-2xl w-full max-w-4xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-5 bg-[#120e1e] border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-purple-600/20 border border-purple-500/40 flex items-center justify-center text-xl">
              📂
            </div>
            <div>
              <h3 className="font-mono text-lg font-semibold text-white">
                PCB Project Library
              </h3>
              <p className="text-xs text-gray-400 font-sans">
                Select an existing PCB project to load its Gerber (<code className="text-purple-300">.grbr</code>) layers into the inspector.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors font-mono text-sm"
          >
            ✕
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-6 bg-[#0e0b18] border-b border-white/10 space-y-4">
          <div className="relative">
            <input
              type="text"
              placeholder="Search projects by name, layer count, MCU, or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#161126] border border-white/10 rounded-xl px-4 py-2.5 pl-10 text-sm font-mono text-white placeholder-gray-500 focus:outline-none focus:border-purple-500 transition-colors"
            />
            <span className="absolute left-3.5 top-3 text-gray-400 text-sm">🔍</span>
          </div>

          {/* Categories */}
          <div className="flex flex-wrap gap-2">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-mono transition-all ${
                  selectedCategory === cat
                    ? 'bg-purple-600 text-white font-medium shadow-md shadow-purple-900/40'
                    : 'bg-white/5 text-gray-400 hover:text-white hover:bg-white/10 border border-white/5'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>

        {/* Project Cards Grid */}
        <div className="p-6 overflow-y-auto grid grid-cols-1 md:grid-cols-2 gap-4 flex-1">
          {filteredProjects.length === 0 ? (
            <div className="col-span-full py-12 text-center text-gray-500 font-mono text-sm">
              No PCB projects found matching "{searchQuery}".
            </div>
          ) : (
            filteredProjects.map((proj) => {
              const isSelected = currentProjectKey === proj.key;
              return (
                <div
                  key={proj.key}
                  onClick={() => {
                    onSelectProject(proj.key);
                    onClose();
                  }}
                  className={`p-5 rounded-xl border bg-gradient-to-br transition-all cursor-pointer group flex flex-col justify-between ${
                    proj.gradient
                  } ${
                    isSelected
                      ? 'ring-2 ring-purple-400 border-purple-400 bg-purple-950/40'
                      : 'hover:border-purple-400/80 hover:scale-[1.01]'
                  }`}
                >
                  <div>
                    {/* Top Row: Icon, Title & Badge */}
                    <div className="flex items-start justify-between gap-3 mb-3">
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{proj.icon}</span>
                        <div>
                          <h4 className="font-mono text-sm font-semibold text-white group-hover:text-purple-200 transition-colors">
                            {proj.title}
                          </h4>
                          <span className="text-[10px] font-mono text-purple-300/80">
                            {proj.category}
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-1 bg-white/10 border border-white/10 rounded text-[10px] font-mono text-gray-300">
                        {proj.layers}
                      </span>
                    </div>

                    <p className="text-xs text-gray-400 font-sans leading-relaxed mb-4">
                      {proj.description}
                    </p>
                  </div>

                  <div>
                    {/* File Pills */}
                    <div className="flex flex-wrap gap-1.5 mb-4">
                      {proj.files.map((file) => (
                        <span
                          key={file}
                          className="px-2 py-0.5 bg-black/40 border border-white/10 rounded text-[10px] font-mono text-gray-400"
                        >
                          {file}
                        </span>
                      ))}
                    </div>

                    {/* Card Footer */}
                    <div className="flex items-center justify-between pt-3 border-t border-white/10 text-[11px] font-mono">
                      <span className="text-gray-400">Dim: {proj.dimensions}</span>
                      <button
                        className={`px-3 py-1.5 rounded transition-all font-mono text-xs ${
                          isSelected
                            ? 'bg-purple-600 text-white font-medium'
                            : 'bg-white/10 hover:bg-purple-600 text-white'
                        }`}
                      >
                        {isSelected ? '✓ Currently Loaded' : 'Load Gerber PCB →'}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-[#0e0b18] border-t border-white/10 flex items-center justify-between text-xs font-mono text-gray-400">
          <span>{filteredProjects.length} Projects Available</span>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-white/5 hover:bg-white/10 text-gray-300 rounded-lg transition-colors"
          >
            Close Library
          </button>
        </div>
      </div>
    </div>
  );
}
