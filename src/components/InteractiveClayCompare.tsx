import { useRef, useState } from 'react';
import { Columns2, MoveHorizontal } from 'lucide-react';

type CompareStageMode = 'split' | 'side-by-side';

interface InteractiveClayCompareProps {
  frontSrc: string;
  bottomSrc: string;
  frontLabel: string;
  bottomLabel: string;
  title: string;
}

export function InteractiveClayCompare({
  frontSrc,
  bottomSrc,
  frontLabel,
  bottomLabel,
  title,
}: InteractiveClayCompareProps) {
  const [stageMode, setStageMode] = useState<CompareStageMode>('split');
  const [splitPercent, setSplitPercent] = useState(50);
  const [isDragging, setIsDragging] = useState(false);

  // Subtle tilt when dragging in side-by-side inspect mode
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const [isTilting, setIsTilting] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);

  const updateSplitFromClientX = (clientX: number) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    if (rect.width <= 0) return;
    const pct = ((clientX - rect.left) / rect.width) * 100;
    setSplitPercent(Math.max(4, Math.min(96, pct)));
  };

  const handleSplitPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
    updateSplitFromClientX(e.clientX);
  };

  const handleSplitPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    updateSplitFromClientX(e.clientX);
  };

  const handleSplitPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    setIsDragging(false);
  };

  const handleSidePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    if (isTilting) {
      setTilt({ rx: -ny * 18, ry: nx * 20 });
    }
  };

  return (
    <div className="relative w-full h-full min-h-[340px] bg-[#191816] select-none overflow-hidden">
      {stageMode === 'split' ? (
        <div
          ref={stageRef}
          role="slider"
          aria-label={`Drag horizontally to compare ${frontLabel} and ${bottomLabel}`}
          aria-valuemin={4}
          aria-valuemax={96}
          aria-valuenow={Math.round(splitPercent)}
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'ArrowLeft') setSplitPercent((p) => Math.max(4, p - 4));
            if (e.key === 'ArrowRight') setSplitPercent((p) => Math.min(96, p + 4));
          }}
          onPointerDown={handleSplitPointerDown}
          onPointerMove={handleSplitPointerMove}
          onPointerUp={handleSplitPointerUp}
          onPointerCancel={handleSplitPointerUp}
          className="relative w-full h-full cursor-ew-resize touch-none bg-[#181817]"
        >
          {/* Base Layer: Undercarriage / Bottom Chassis */}
          <img
            src={bottomSrc}
            alt={`${title} - ${bottomLabel}`}
            draggable={false}
            referrerPolicy="no-referrer"
            className="absolute inset-0 w-full h-full object-contain bg-[#181817] pointer-events-none"
          />

          {/* Top Clipped Layer: Front 3/4 Clay View */}
          <div
            className="absolute inset-0 overflow-hidden pointer-events-none"
            style={{ clipPath: `inset(0 ${100 - splitPercent}% 0 0)` }}
          >
            <img
              src={frontSrc}
              alt={`${title} - ${frontLabel}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain bg-[#181817]"
            />
          </div>

          {/* Labels */}
          <div className="absolute top-3 left-3 z-10 px-2.5 py-1 rounded bg-[#1C1B18]/85 border border-white/15 text-[11px] font-mono text-[#FAF7F0] pointer-events-none backdrop-blur-sm">
            {frontLabel}
          </div>
          <div className="absolute top-3 right-3 z-10 px-2.5 py-1 rounded bg-[#1C1B18]/85 border border-white/15 text-[11px] font-mono text-[#FAF7F0] pointer-events-none backdrop-blur-sm">
            {bottomLabel}
          </div>

          {/* Draggable Vertical Divider & Handle */}
          <div
            className="absolute top-0 bottom-0 z-20 w-0.5 bg-[#D96214] shadow-[0_0_10px_rgba(217,98,20,0.7)] pointer-events-none"
            style={{ left: `${splitPercent}%` }}
          >
            <div className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-[#FAF7F0] border-2 border-[#D96214] text-[#1C1B18] shadow-lg flex items-center justify-center">
              <MoveHorizontal className="w-4 h-4 text-[#D96214]" />
            </div>
          </div>
        </div>
      ) : (
        <div
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            setIsTilting(true);
          }}
          onPointerMove={handleSidePointerMove}
          onPointerUp={(e) => {
            if (e.currentTarget.hasPointerCapture(e.pointerId)) {
              e.currentTarget.releasePointerCapture(e.pointerId);
            }
            setIsTilting(false);
            setTilt({ rx: 0, ry: 0 });
          }}
          onPointerLeave={() => {
            setIsTilting(false);
            setTilt({ rx: 0, ry: 0 });
          }}
          className="w-full h-full grid grid-cols-2 gap-1 bg-[#121110] p-1.5 cursor-grab active:cursor-grabbing touch-none"
          style={{ perspective: '900px' }}
        >
          <div
            className="relative h-full rounded-lg overflow-hidden bg-[#181817] border border-white/10 transition-transform duration-150 ease-out"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <img
              src={frontSrc}
              alt={`${title} - ${frontLabel}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain pointer-events-none"
            />
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded bg-[#1C1B18]/85 border border-white/15 text-[10px] font-mono text-[#FAF7F0]">
              {frontLabel}
            </span>
          </div>

          <div
            className="relative h-full rounded-lg overflow-hidden bg-[#181817] border border-white/10 transition-transform duration-150 ease-out"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            <img
              src={bottomSrc}
              alt={`${title} - ${bottomLabel}`}
              draggable={false}
              referrerPolicy="no-referrer"
              className="w-full h-full object-contain pointer-events-none"
            />
            <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded bg-[#1C1B18]/85 border border-white/15 text-[10px] font-mono text-[#FAF7F0]">
              {bottomLabel}
            </span>
          </div>
        </div>
      )}

      {/* Bottom Interactive Controls Bar */}
      <div className="absolute bottom-3 left-3 right-3 z-30 flex flex-wrap items-center justify-between gap-2 pointer-events-none">
        <div className="flex items-center gap-1 p-1 rounded-lg bg-white/95 border border-[#DFDAD0] backdrop-blur-sm pointer-events-auto shadow-sm">
          <button
            type="button"
            onClick={() => setStageMode('split')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              stageMode === 'split'
                ? 'bg-[#1C1B18] text-[#FAF7F0]'
                : 'text-[#57554E] hover:text-[#1C1B18]'
            }`}
          >
            <MoveHorizontal className="w-3 h-3" />
            <span>Drag Split</span>
          </button>

          <button
            type="button"
            onClick={() => setStageMode('side-by-side')}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              stageMode === 'side-by-side'
                ? 'bg-[#1C1B18] text-[#FAF7F0]'
                : 'text-[#57554E] hover:text-[#1C1B18]'
            }`}
          >
            <Columns2 className="w-3 h-3" />
            <span>Side by Side</span>
          </button>
        </div>

        <span className="hidden sm:inline-flex px-2.5 py-1 rounded-lg bg-[#1C1B18]/85 border border-white/15 text-[11px] font-mono text-[#FAF7F0] backdrop-blur-sm">
          {stageMode === 'split' ? 'Drag divider left & right' : 'Drag cards to tilt view'}
        </span>
      </div>
    </div>
  );
}
