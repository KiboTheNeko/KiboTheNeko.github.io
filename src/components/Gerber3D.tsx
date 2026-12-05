import { useRef, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Box, Cylinder } from '@react-three/drei';
import * as THREE from 'three';
import type { ParsedBoard } from '../lib/gerberParser';

interface Gerber3DProps {
  board: ParsedBoard;
  colorTheme: 'neon-purple' | 'classic-green' | 'matte-black' | 'royal-blue';
  exploded: boolean;
}

function PCBModel3D({ board, colorTheme, exploded }: Gerber3DProps) {
  const groupRef = useRef<THREE.Group>(null);

  // Normalize board dimensions to 3D scene units
  const maxDim = Math.max(board.width, board.height);
  const scale = 3.5 / maxDim;
  const boardW = board.width * scale;
  const boardH = board.height * scale;
  const thickness = 0.08;

  // Colors based on theme
  const getColors = () => {
    switch (colorTheme) {
      case 'neon-purple':
        return {
          mask: '#a855f7',
          fr4: '#1e0c38',
          copper: '#fb7185',
          silk: '#ffffff',
          gold: '#eab308',
        };
      case 'classic-green':
        return {
          mask: '#16a34a',
          fr4: '#052e16',
          copper: '#f59e0b',
          silk: '#ffffff',
          gold: '#eab308',
        };
      case 'matte-black':
        return {
          mask: '#171717',
          fr4: '#0a0a0a',
          copper: '#fbbf24',
          silk: '#e5e5e5',
          gold: '#f59e0b',
        };
      case 'royal-blue':
        return {
          mask: '#2563eb',
          fr4: '#0f172a',
          copper: '#f43f5e',
          silk: '#ffffff',
          gold: '#eab308',
        };
    }
  };

  const colors = getColors();
  const gap = exploded ? 0.35 : 0;

  // Find top copper layer ops
  const topCopperLayer = board.layers.find((l) => l.type === 'top_copper');
  const drillLayer = board.layers.find((l) => l.type === 'drill');

  return (
    <group ref={groupRef} position={[0, 0, 0]}>
      {/* 1. FR4 Core Substrate */}
      <Box args={[boardW, thickness, boardH]} position={[0, 0, 0]}>
        <meshStandardMaterial color={colors.fr4} roughness={0.7} metalness={0.2} />
      </Box>

      {/* 2. Top Soldermask Layer */}
      <Box args={[boardW * 0.99, 0.01, boardH * 0.99]} position={[0, thickness / 2 + 0.005 + gap, 0]}>
        <meshStandardMaterial
          color={colors.mask}
          roughness={0.3}
          metalness={0.1}
          transparent
          opacity={0.88}
        />
      </Box>

      {/* 3. Top Copper Traces & Pads */}
      <group position={[0, thickness / 2 + 0.012 + gap * 1.5, 0]}>
        {topCopperLayer?.drawOps.slice(0, 350).map((op, i) => {
          const px = (op.x1 - board.width / 2) * scale;
          const pz = (op.y1 - board.height / 2) * scale;

          if (op.type === 'flash') {
            return (
              <Box key={i} args={[0.06, 0.01, 0.06]} position={[px, 0, pz]}>
                <meshStandardMaterial color={colors.gold} metalness={0.9} roughness={0.2} />
              </Box>
            );
          }
          if (op.type === 'line') {
            const px2 = (op.x2 - board.width / 2) * scale;
            const pz2 = (op.y2 - board.height / 2) * scale;
            const dx = px2 - px;
            const dz = pz2 - pz;
            const len = Math.sqrt(dx * dx + dz * dz);
            const rot = Math.atan2(dx, dz);

            return (
              <Box
                key={i}
                args={[0.02, 0.008, len || 0.05]}
                position={[(px + px2) / 2, 0, (pz + pz2) / 2]}
                rotation={[0, rot, 0]}
              >
                <meshStandardMaterial color={colors.copper} metalness={0.85} roughness={0.2} />
              </Box>
            );
          }
          return null;
        })}
      </group>

      {/* 4. Top Silkscreen Lines & Branding */}
      <group position={[0, thickness / 2 + 0.02 + gap * 2, 0]}>
        <Box args={[boardW * 0.95, 0.005, 0.01]} position={[0, 0, -boardH * 0.4]}>
          <meshStandardMaterial color={colors.silk} roughness={0.9} />
        </Box>
        <Box args={[boardW * 0.95, 0.005, 0.01]} position={[0, 0, boardH * 0.4]}>
          <meshStandardMaterial color={colors.silk} roughness={0.9} />
        </Box>
      </group>

      {/* 5. Bottom Soldermask Layer */}
      <Box args={[boardW * 0.99, 0.01, boardH * 0.99]} position={[0, -thickness / 2 - 0.005 - gap, 0]}>
        <meshStandardMaterial
          color={colors.mask}
          roughness={0.3}
          metalness={0.1}
          transparent
          opacity={0.88}
        />
      </Box>

      {/* 6. Drill Hole Cutouts */}
      {drillLayer?.drawOps.slice(0, 30).map((op, i) => {
        const hx = (op.x1 - board.width / 2) * scale;
        const hz = (op.y1 - board.height / 2) * scale;
        return (
          <Cylinder key={i} args={[0.04, 0.04, thickness * 1.5 + gap * 4, 12]} position={[hx, 0, hz]}>
            <meshStandardMaterial color="#000000" roughness={1.0} />
          </Cylinder>
        );
      })}
    </group>
  );
}

export default function Gerber3D({ board, colorTheme, exploded }: Gerber3DProps) {
  return (
    <div className="w-full h-[540px] bg-[#09080e] relative">
      <Canvas camera={{ position: [3, 2.5, 3.5], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.6} />
        <directionalLight position={[5, 8, 5]} intensity={1.2} color="#ffffff" />
        <directionalLight position={[-5, -4, -5]} intensity={0.4} color="#a855f7" />
        <pointLight position={[0, 4, 0]} intensity={0.8} color="#c084fc" />

        <Suspense fallback={null}>
          <PCBModel3D board={board} colorTheme={colorTheme} exploded={exploded} />
        </Suspense>

        <OrbitControls
          enableDamping
          dampingFactor={0.05}
          autoRotate={!exploded}
          autoRotateSpeed={1.2}
          minDistance={1.5}
          maxDistance={10}
        />
      </Canvas>

      <div className="absolute bottom-4 left-4 bg-[#0d0d12]/90 backdrop-blur-md px-3 py-1.5 border border-white/10 text-[11px] font-mono text-white/70">
        Left-click + drag to rotate 360° | Right-click + drag to pan | Scroll to zoom
      </div>
    </div>
  );
}
