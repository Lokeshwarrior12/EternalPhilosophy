import { useMemo, useState } from 'react';
import type { BookDiagramData } from '../../shared/types';

interface InteractiveDiagramViewProps {
  diagram: BookDiagramData;
  lightMode?: boolean;
}

export function InteractiveDiagramView({
  diagram,
  lightMode = false,
}: InteractiveDiagramViewProps) {
  const [selectedId, setSelectedId] = useState<string>(diagram.nodes[0]?.id ?? '');

  const positioned = useMemo(() => {
    const nodes = diagram.nodes.slice(0, 6);
    const width = 760;
    const height = 310;
    const map = new Map<string, { x: number; y: number }>();

    if (diagram.kind === 'flowchart' || diagram.kind === 'timeline' || diagram.kind === 'comparison') {
      const count = Math.max(1, nodes.length);
      const padX = 110;
      const spanX = width - padX * 2;
      nodes.forEach((n, idx) => {
        const x = count === 1 ? width / 2 : padX + (idx / (count - 1)) * spanX;
        const y = diagram.kind === 'comparison' ? height / 2 : idx % 2 === 0 ? 115 : 195;
        map.set(n.id, { x, y });
      });
    } else {
      const cx = width / 2;
      const cy = height / 2;
      if (nodes[0]) map.set(nodes[0].id, { x: cx, y: cy });
      const outer = nodes.slice(1);
      outer.forEach((n, idx) => {
        const angle = (idx / Math.max(1, outer.length)) * Math.PI * 2 - Math.PI / 2;
        map.set(n.id, {
          x: cx + Math.cos(angle) * 245,
          y: cy + Math.sin(angle) * 105,
        });
      });
    }

    return { width, height, nodes, map };
  }, [diagram]);

  const activeNode =
    diagram.nodes.find((n) => n.id === selectedId) ?? diagram.nodes[0] ?? null;

  const borderCol = lightMode ? 'border-[#DFD8CA]' : 'border-white/12';
  const surfaceBg = lightMode ? 'bg-[#FBF9F5]' : 'bg-[#080912]';
  const innerBg = lightMode ? 'bg-[#F3EFE6]' : 'bg-[#0F1224]';
  const accentStroke = lightMode ? '#8A5A19' : '#E3B55B';
  const textCol = lightMode ? '#1C1917' : '#ECEBF4';
  const mutedCol = lightMode ? '#57534E' : '#9DA2BE';

  return (
    <div className={`rounded-xl border p-4 sm:p-5 space-y-4 ${borderCol} ${surfaceBg}`}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h4 className={`font-serif-display text-lg font-semibold ${lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]'}`}>
            {diagram.title}
          </h4>
          <p className={`text-xs mt-0.5 ${lightMode ? 'text-[#57534E]' : 'text-[#9DA2BE]'}`}>
            {diagram.caption}
          </p>
        </div>
        <span className={`text-xs font-mono-tabular ${lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]'}`}>
          {diagram.kind.replace(/_/g, ' ')}
        </span>
      </div>

      {/* Accessible Interactive Node Controls */}
      <div className="flex flex-wrap gap-1.5" role="group" aria-label="Select concept node in diagram">
        {positioned.nodes.map((node) => {
          const isSelected = activeNode?.id === node.id;
          return (
            <button
              key={node.id}
              type="button"
              onClick={() => setSelectedId(node.id)}
              aria-pressed={isSelected}
              className={`px-3 py-1.5 rounded-lg text-xs border transition-colors cursor-pointer ${
                isSelected
                  ? lightMode
                    ? 'bg-[#8A5A19] text-[#FBF9F5] border-[#8A5A19] font-semibold'
                    : 'bg-[#E3B55B] text-[#05060B] border-[#E3B55B] font-semibold'
                  : `${innerBg} ${borderCol} ${lightMode ? 'text-[#44403C]' : 'text-[#C6CBE0]'}`
              }`}
            >
              {node.label}
            </button>
          );
        })}
      </div>

      {/* SVG Spatial Map */}
      <div className={`rounded-xl border p-2 overflow-x-auto ${borderCol} ${innerBg}`}>
        <svg
          viewBox={`0 0 ${positioned.width} ${positioned.height}`}
          className="w-full max-w-[760px] mx-auto h-auto"
          role="img"
          aria-label={diagram.title}
        >
          {diagram.edges.map((edge, idx) => {
            const fromPos = positioned.map.get(edge.from);
            const toPos = positioned.map.get(edge.to);
            if (!fromPos || !toPos) return null;
            const highlighted =
              activeNode?.id === edge.from || activeNode?.id === edge.to;
            const mx = (fromPos.x + toPos.x) / 2;
            const my = (fromPos.y + toPos.y) / 2;
            return (
              <g key={`${edge.from}-${edge.to}-${idx}`}>
                <line
                  x1={fromPos.x}
                  y1={fromPos.y}
                  x2={toPos.x}
                  y2={toPos.y}
                  stroke={accentStroke}
                  strokeOpacity={highlighted ? 0.95 : 0.35}
                  strokeWidth={highlighted ? 2.2 : 1.3}
                  strokeDasharray={highlighted ? undefined : '4 3'}
                />
                <rect
                  x={mx - 44}
                  y={my - 9}
                  width={88}
                  height={16}
                  rx={4}
                  fill={lightMode ? '#FBF9F5' : '#080912'}
                />
                <text
                  x={mx}
                  y={my + 2}
                  textAnchor="middle"
                  fontSize={9}
                  fill={accentStroke}
                >
                  {edge.label.slice(0, 16)}
                </text>
              </g>
            );
          })}

          {positioned.nodes.map((node) => {
            const pos = positioned.map.get(node.id);
            if (!pos) return null;
            const isSelected = activeNode?.id === node.id;
            const boxW = 166;
            const boxH = 48;
            return (
              <g
                key={node.id}
                onClick={() => setSelectedId(node.id)}
                style={{ cursor: 'pointer' }}
              >
                <rect
                  x={pos.x - boxW / 2}
                  y={pos.y - boxH / 2}
                  width={boxW}
                  height={boxH}
                  rx={10}
                  fill={isSelected ? (lightMode ? '#EFE6D5' : '#191E3A') : lightMode ? '#FBF9F5' : '#0B0E1D'}
                  stroke={accentStroke}
                  strokeWidth={isSelected ? 2.4 : 1.2}
                />
                <text
                  x={pos.x}
                  y={pos.y - 3}
                  textAnchor="middle"
                  fontSize={10.5}
                  fontWeight={isSelected ? 700 : 600}
                  fill={textCol}
                >
                  {node.label.length > 23 ? `${node.label.slice(0, 22)}…` : node.label}
                </text>
                <text
                  x={pos.x}
                  y={pos.y + 12}
                  textAnchor="middle"
                  fontSize={8.5}
                  fill={isSelected ? accentStroke : mutedCol}
                >
                  {node.role}
                </text>
              </g>
            );
          })}
        </svg>
      </div>

      {/* Inspected Node Details */}
      {activeNode && (
        <div className={`p-4 rounded-xl border ${borderCol} ${innerBg} space-y-1`}>
          <p className={`text-xs font-medium ${lightMode ? 'text-[#8A5A19]' : 'text-[#E3B55B]'}`}>
            Selected Concept · {activeNode.role}
          </p>
          <p className={`text-sm font-semibold ${lightMode ? 'text-[#1C1917]' : 'text-[#ECEBF4]'}`}>
            {activeNode.label}
          </p>
          <p className={`text-xs sm:text-sm leading-relaxed ${lightMode ? 'text-[#292524]' : 'text-[#D6D9EC]'}`}>
            {activeNode.detail}
          </p>
        </div>
      )}
    </div>
  );
}
