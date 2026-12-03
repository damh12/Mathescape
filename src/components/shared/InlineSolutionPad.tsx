import React, { useRef, useState, useEffect, useCallback } from 'react';
import {
  PenTool,
  Eraser,
  Undo2,
  Trash2,
  Send,
  CheckCircle2,
  Maximize2,
  Minimize2
} from 'lucide-react';

interface InlineSolutionPadProps {
  missionId: string;
  initialImageUrl?: string;
  isSubmitted?: boolean;
  submittedAt?: string;
  onDrawingChange: (dataUrl: string | null, hasStrokes: boolean) => void;
  onSubmitSolutionOnly: (dataUrl: string) => void;
}

export const InlineSolutionPad: React.FC<InlineSolutionPadProps> = ({
  missionId,
  initialImageUrl,
  isSubmitted = false,
  submittedAt,
  onDrawingChange,
  onSubmitSolutionOnly
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isDrawing, setIsDrawing] = useState(false);
  const [tool, setTool] = useState<'pen' | 'eraser'>('pen');
  const [color, setColor] = useState('#0f172a');
  const [history, setHistory] = useState<string[]>([]);
  const [hasStrokes, setHasStrokes] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);
  const [padNotice, setPadNotice] = useState<string | null>(null);

  const drawPaperBackground = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#e2e8f0';
    const spacing = 20;
    for (let x = spacing; x < w; x += spacing) {
      for (let y = spacing; y < h; y += spacing) {
        ctx.fillRect(x, y, 1.2, 1.2);
      }
    }
  }, []);

  const initCanvasFromDataUrl = useCallback(
    (dataUrlToLoad?: string) => {
      const canvas = canvasRef.current;
      const container = containerRef.current;
      if (!canvas || !container) return;

      const rect = container.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(rect.width * dpr);
      canvas.height = Math.floor(rect.height * dpr);

      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      drawPaperBackground(ctx, rect.width, rect.height);

      if (dataUrlToLoad) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = dataUrlToLoad;
      }
    },
    [drawPaperBackground]
  );

  useEffect(() => {
    setTool('pen');
    setPadNotice(null);
    if (initialImageUrl) {
      setHistory([initialImageUrl]);
      setHasStrokes(true);
      onDrawingChange(initialImageUrl, true);
      requestAnimationFrame(() => initCanvasFromDataUrl(initialImageUrl));
    } else {
      setHistory([]);
      setHasStrokes(false);
      onDrawingChange(null, false);
      requestAnimationFrame(() => initCanvasFromDataUrl());
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [missionId]);

  const lastSnapshotRef = useRef<string | undefined>(initialImageUrl);
  useEffect(() => {
    if (history.length > 0) {
      lastSnapshotRef.current = history[history.length - 1];
    } else if (initialImageUrl && hasStrokes) {
      lastSnapshotRef.current = initialImageUrl;
    } else {
      lastSnapshotRef.current = undefined;
    }
  }, [history, initialImageUrl, hasStrokes]);

  useEffect(() => {
    const timer = requestAnimationFrame(() => {
      initCanvasFromDataUrl(hasStrokes ? lastSnapshotRef.current : undefined);
    });
    return () => cancelAnimationFrame(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isExpanded]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      if (!isDrawing) {
        initCanvasFromDataUrl(hasStrokes ? lastSnapshotRef.current : undefined);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [initCanvasFromDataUrl, isDrawing, hasStrokes]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    setIsDrawing(true);
    setPadNotice(null);

    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? 16 : 2.8;
    ctx.stroke();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPointerPos(e);
    ctx.strokeStyle = tool === 'eraser' ? '#ffffff' : color;
    ctx.lineWidth = tool === 'eraser' ? 16 : 2.8;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finishStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = canvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    lastSnapshotRef.current = dataUrl;
    setHistory(prev => [...prev.slice(-19), dataUrl]);
    setHasStrokes(true);
    onDrawingChange(dataUrl, true);
  };

  const handleUndo = () => {
    if (history.length === 0) return;
    const newHistory = history.slice(0, -1);
    setHistory(newHistory);

    if (newHistory.length === 0) {
      lastSnapshotRef.current = undefined;
      setHasStrokes(false);
      onDrawingChange(null, false);
      initCanvasFromDataUrl();
    } else {
      const prevUrl = newHistory[newHistory.length - 1];
      lastSnapshotRef.current = prevUrl;
      setHasStrokes(true);
      onDrawingChange(prevUrl, true);
      initCanvasFromDataUrl(prevUrl);
    }
  };

  const handleClear = () => {
    lastSnapshotRef.current = undefined;
    setHistory([]);
    setHasStrokes(false);
    setPadNotice(null);
    onDrawingChange(null, false);
    initCanvasFromDataUrl();
  };

  const handleManualSubmit = () => {
    if (!hasStrokes || !canvasRef.current) {
      setPadNotice('그림판에 풀이과정을 먼저 작성해 주세요.');
      return;
    }
    const dataUrl = canvasRef.current.toDataURL('image/png');
    setPadNotice(null);
    onSubmitSolutionOnly(dataUrl);
  };

  return (
    <div
      className={`flex flex-col border-2 rounded-xl bg-[#1b1829] transition-all overflow-hidden ${
        isExpanded
          ? 'fixed inset-4 sm:inset-8 z-50 border-[#fde047] shadow-2xl'
          : 'flex-1 min-h-[145px] border-[#4c4668]'
      }`}
    >
      {/* Arcade Toolbar Header */}
      <div className="px-3 py-1.5 bg-[#262335] border-b-2 border-[#4c4668] flex flex-wrap items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <span className="flex items-center gap-1.5 text-sm sm:text-base font-extrabold text-[#fde047]">
            <PenTool className="w-4 h-4 text-[#fde047]" />
            풀이과정 그림판
          </span>
          {isSubmitted ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded text-xs font-extrabold bg-emerald-950 text-emerald-300 border border-emerald-500">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              교사 제출됨{submittedAt ? ` (${submittedAt})` : ''}
            </span>
          ) : (
            <span className="text-xs sm:text-sm text-slate-200 font-semibold hidden sm:inline">
              식과 풀이를 자유롭게 적으세요
            </span>
          )}
        </div>

        {/* Drawing Controls */}
        <div className="flex items-center gap-1.5">
          <div className="flex items-center gap-1 bg-white px-1.5 py-1 rounded border-2 border-[#14111d]">
            {[
              { c: '#0f172a', label: '검정' },
              { c: '#2563eb', label: '파랑' },
              { c: '#e11d48', label: '빨강' },
              { c: '#16a34a', label: '초록' }
            ].map(item => (
              <button
                key={item.c}
                type="button"
                onClick={() => {
                  setTool('pen');
                  setColor(item.c);
                }}
                style={{ backgroundColor: item.c }}
                className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                  tool === 'pen' && color === item.c
                    ? 'scale-125 ring-2 ring-[#14111d] ring-offset-1'
                    : 'opacity-70 hover:opacity-100'
                }`}
                title={`${item.label} 펜`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setTool(tool === 'eraser' ? 'pen' : 'eraser')}
            className={`p-1.5 rounded border-2 text-xs font-bold transition-colors cursor-pointer ${
              tool === 'eraser'
                ? 'bg-[#fde047] border-[#14111d] text-[#14111d]'
                : 'bg-[#2f2b42] border-[#4c4668] text-slate-200 hover:border-[#fde047]'
            }`}
            title="지우개"
          >
            <Eraser className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleUndo}
            disabled={history.length === 0}
            className="p-1.5 bg-[#2f2b42] border-2 border-[#4c4668] rounded text-slate-200 hover:border-[#fde047] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            title="실행 취소"
          >
            <Undo2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleClear}
            className="p-1.5 bg-[#2f2b42] border-2 border-[#4c4668] rounded text-slate-200 hover:text-rose-400 hover:border-rose-400 cursor-pointer"
            title="모두 지우기"
          >
            <Trash2 className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 bg-[#2f2b42] border-2 border-[#4c4668] rounded text-slate-200 hover:text-[#fde047] hover:border-[#fde047] cursor-pointer"
            title={isExpanded ? '축소' : '그림판 크게 보기'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>

          <button
            type="button"
            onClick={handleManualSubmit}
            className="pixel-btn-blue px-3 py-1 rounded text-xs sm:text-sm font-extrabold flex items-center gap-1 cursor-pointer ml-0.5 whitespace-nowrap"
            title="작성한 풀이과정을 교사용 관리센터로 전송"
          >
            <Send className="w-3.5 h-3.5" />
            <span>풀이 제출</span>
          </button>
        </div>
      </div>

      {padNotice && (
        <div className="px-3 py-1.5 bg-amber-950 border-b border-[#fde047] text-[#fde047] text-xs sm:text-sm font-bold">
          {padNotice}
        </div>
      )}

      {/* White Paper Canvas for Crisp Handwriting */}
      <div ref={containerRef} className="flex-1 relative bg-white cursor-crosshair overflow-hidden">
        {!hasStrokes && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center text-slate-400 text-sm sm:text-base font-bold select-none">
            여기에 손가락, 스타일러스, 마우스로 풀이과정을 작성하세요
          </div>
        )}
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishStroke}
          onPointerCancel={finishStroke}
          className="w-full h-full touch-none block"
        />
      </div>
    </div>
  );
};
