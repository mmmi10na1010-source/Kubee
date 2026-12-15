import React, { useEffect, useMemo, useRef } from 'react';

interface AdSlotProps {
  htmlContent?: string;
  className?: string;
  label?: string;
}

export const AdSlot: React.FC<AdSlotProps> = ({
  htmlContent,
  className = '',
  label = 'مساحة إعلانية'
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const trimmed = (htmlContent || '').trim();
  const hasScript = /<script\b/i.test(trimmed);

  const dimensions = useMemo(() => {
    const wMatch = trimmed.match(/['"]?width['"]?\s*:\s*(\d+)/i);
    const hMatch = trimmed.match(/['"]?height['"]?\s*:\s*(\d+)/i);
    const width = wMatch ? Math.max(120, Math.min(970, Number(wMatch[1]))) : 320;
    const height = hMatch ? Math.max(40, Math.min(600, Number(hMatch[1]))) : 50;
    return { width, height };
  }, [trimmed]);

  const iframeSrcDoc = useMemo(() => {
    if (!hasScript || !trimmed) return '';
    const normalized = trimmed.replace(/(?<![.\w$])atOptions\s*=/g, 'window.atOptions =');
    return `<!DOCTYPE html><html><head><meta charset="utf-8"><base target="_blank"><style>html,body{margin:0;padding:0;width:100%;height:100%;background:transparent;display:flex;align-items:center;justify-content:center;overflow:hidden;}</style></head><body>${normalized}</body></html>`;
  }, [hasScript, trimmed]);

  useEffect(() => {
    if (hasScript || !containerRef.current || !trimmed) return;
    containerRef.current.innerHTML = trimmed;
    return () => {
      if (containerRef.current) containerRef.current.innerHTML = '';
    };
  }, [hasScript, trimmed]);

  if (!trimmed) {
    return null;
  }

  return (
    <div
      className={`relative flex flex-col items-center justify-center my-4 overflow-hidden rounded-xl border border-zinc-800 bg-[#101016]/85 p-2 text-center ${className}`}
    >
      <span className="text-[10px] text-zinc-500 mb-1 select-none font-sans uppercase tracking-wider">
        {label}
      </span>
      {hasScript ? (
        <div className="w-full flex items-center justify-center overflow-x-auto">
          <iframe
            title={label}
            srcDoc={iframeSrcDoc}
            width={dimensions.width}
            height={dimensions.height}
            scrolling="no"
            frameBorder={0}
            style={{
              border: 0,
              overflow: 'hidden',
              width: `${dimensions.width}px`,
              maxWidth: '100%',
              height: `${dimensions.height}px`,
              background: 'transparent'
            }}
            sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation"
          />
        </div>
      ) : (
        <div
          ref={containerRef}
          className="w-full flex items-center justify-center overflow-x-auto min-h-[50px]"
        />
      )}
    </div>
  );
};
