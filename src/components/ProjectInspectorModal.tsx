import { useEffect } from 'react';
import { X } from 'lucide-react';
import type { StudioProject } from '../data/studioData';
import { getOptimizedThumbUrl } from '../utils/media';

interface ProjectInspectorModalProps {
  project: StudioProject | null;
  onClose: () => void;
  onRequestSimilar: (project: StudioProject) => void;
}

export function ProjectInspectorModal({
  project,
  onClose,
  onRequestSimilar,
}: ProjectInspectorModalProps) {
  useEffect(() => {
    if (!project) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1C1B18]/45 backdrop-blur-sm p-4 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="inspector-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-5xl rounded-2xl border border-[#DFDAD0] bg-[#FAF7F0] overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Left: Real Studio Video or High-Res Render */}
        <div className="lg:col-span-7 relative h-[320px] sm:h-[420px] lg:h-[560px] bg-[#EFECE5] border-b lg:border-b-0 lg:border-r border-[#E2DDD2] flex items-center justify-center">
          {project.mediaSrc &&
            (project.mediaType === 'video' ? (
              <video
                key={project.mediaSrc}
                src={project.mediaSrc}
                poster={getOptimizedThumbUrl(project.posterSrc || project.mediaSrc)}
                controls
                autoPlay
                loop
                playsInline
                preload="metadata"
                className="w-full h-full object-contain bg-[#191816]"
              />
            ) : (
              <img
                src={getOptimizedThumbUrl(project.mediaSrc) || project.mediaSrc}
                alt={project.title}
                referrerPolicy="no-referrer"
                decoding="async"
                className="w-full h-full object-contain bg-[#F3EFE6]"
              />
            ))}
        </div>

        {/* Right: Production Specs */}
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between overflow-y-auto bg-white">
          <div>
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs font-mono text-[#D96214] tracking-wide">
                {project.category} · {project.year}
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close project inspector"
                className="p-2 rounded-lg border border-[#E2DDD2] text-[#57554E] hover:text-[#1C1B18] hover:border-[#1C1B18] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <h3
              id="inspector-title"
              className="mt-3 text-2xl font-semibold text-[#1C1B18] tracking-tight"
            >
              {project.title}
            </h3>
            <p className="mt-2 text-sm text-[#4A4740] leading-relaxed">{project.summary}</p>

            <div className="mt-6 pt-6 border-t border-[#ECE8DF] space-y-4 text-sm">
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#6E6B62]">Topology</span>
                <span className="font-mono text-[#1C1B18] tabular-nums text-right">
                  {project.polycount}
                </span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#6E6B62]">Materials</span>
                <span className="font-mono text-[#1C1B18] text-right">{project.textureSpec}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#6E6B62]">Deliverables</span>
                <span className="text-[#363430] text-right">{project.deliverables}</span>
              </div>
              <div className="flex items-baseline justify-between gap-4">
                <span className="text-[#6E6B62]">Tooling</span>
                <span className="text-[#4A4740] text-right">{project.software.join(' · ')}</span>
              </div>
            </div>
          </div>

          <div className="mt-8 pt-6 border-t border-[#ECE8DF] flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onRequestSimilar(project)}
              className="flex-1 px-4 py-2.5 rounded-lg bg-[#1C1B18] hover:bg-[#33312B] text-[#FAF7F0] text-sm font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Request Similar Asset
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-lg border border-[#D4CFC3] hover:border-[#1C1B18] text-[#363430] hover:text-[#1C1B18] text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
