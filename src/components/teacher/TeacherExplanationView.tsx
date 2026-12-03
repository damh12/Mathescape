import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ChevronRight,
  Compass,
  Eye,
  EyeOff,
  FileText,
  Lightbulb,
  PenTool,
  Play,
  Presentation,
  RotateCcw,
  Eraser,
  Undo2,
  Trash2,
  CheckCircle2
} from 'lucide-react';
import { EscapeRoom, Mission } from '../../types';
import { MathText } from '../shared/MathText';
import { InteractiveGeometryLab } from '../math/InteractiveGeometryLab';
import { PixelCoin } from '../shared/PixelArcadeAssets';
import { sounds } from '../../utils/soundEffects';

interface TeacherExplanationViewProps {
  escapeRoom: EscapeRoom;
  mission: Mission;
  onSelectMission: (order: number) => void;
  onBackToDashboard: () => void;
  onLaunchStudentView: (order: number) => void;
}

export const TeacherExplanationView: React.FC<TeacherExplanationViewProps> = ({
  escapeRoom,
  mission,
  onSelectMission,
  onBackToDashboard,
  onLaunchStudentView
}) => {
  const [leftTab, setLeftTab] = useState<'geometry' | 'whiteboard'>('geometry');
  const [showAnswer, setShowAnswer] = useState(false);
  const [showHint, setShowHint] = useState(false);

  // Split explanation into individual teaching steps
  const explanationSteps = (mission.explanation || '등록된 풀이과정 해설이 없습니다.')
    .split('\n')
    .map(s => s.trim())
    .filter(Boolean);

  const [revealedCount, setRevealedCount] = useState<number>(1);

  // Reset reveal state cleanly when switching stage
  useEffect(() => {
    setShowAnswer(false);
    setShowHint(false);
    setRevealedCount(1);
  }, [mission.id, mission.order]);

  // --- Presenter Whiteboard State ---
  const boardContainerRef = useRef<HTMLDivElement | null>(null);
  const boardCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [boardTool, setBoardTool] = useState<'pen' | 'eraser'>('pen');
  const [boardColor, setBoardColor] = useState('#0f172a');
  const [boardHistory, setBoardHistory] = useState<string[]>([]);
  const [hasBoardStrokes, setHasBoardStrokes] = useState(false);
  const lastBoardSnapshotRef = useRef<string | undefined>(undefined);

  const drawGridPaper = useCallback((ctx: CanvasRenderingContext2D, w: number, h: number) => {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, w, h);

    ctx.fillStyle = '#e2e8f0';
    const spacing = 24;
    for (let x = spacing; x < w; x += spacing) {
      for (let y = spacing; y < h; y += spacing) {
        ctx.fillRect(x, y, 1.3, 1.3);
      }
    }
  }, []);

  const initBoardCanvas = useCallback(
    (snapshotUrl?: string) => {
      const canvas = boardCanvasRef.current;
      const container = boardContainerRef.current;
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

      drawGridPaper(ctx, rect.width, rect.height);

      if (snapshotUrl) {
        const img = new Image();
        img.onload = () => {
          ctx.drawImage(img, 0, 0, rect.width, rect.height);
        };
        img.src = snapshotUrl;
      }
    },
    [drawGridPaper]
  );

  useEffect(() => {
    if (leftTab === 'whiteboard') {
      requestAnimationFrame(() => {
        initBoardCanvas(hasBoardStrokes ? lastBoardSnapshotRef.current : undefined);
      });
    }
  }, [leftTab, initBoardCanvas, hasBoardStrokes]);

  useEffect(() => {
    const container = boardContainerRef.current;
    if (!container) return;
    const observer = new ResizeObserver(() => {
      if (!isDrawing && leftTab === 'whiteboard') {
        initBoardCanvas(hasBoardStrokes ? lastBoardSnapshotRef.current : undefined);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [initBoardCanvas, isDrawing, hasBoardStrokes, leftTab]);

  const getPointerPos = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = boardCanvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  };

  const handleBoardPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = boardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.setPointerCapture(e.pointerId);
    setIsDrawing(true);

    const { x, y } = getPointerPos(e);
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 0.01, y + 0.01);
    ctx.strokeStyle = boardTool === 'eraser' ? '#ffffff' : boardColor;
    ctx.lineWidth = boardTool === 'eraser' ? 20 : 3.5;
    ctx.stroke();
  };

  const handleBoardPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!isDrawing) return;
    const canvas = boardCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const { x, y } = getPointerPos(e);
    ctx.strokeStyle = boardTool === 'eraser' ? '#ffffff' : boardColor;
    ctx.lineWidth = boardTool === 'eraser' ? 20 : 3.5;
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const finishBoardStroke = () => {
    if (!isDrawing) return;
    setIsDrawing(false);
    const canvas = boardCanvasRef.current;
    if (!canvas) return;

    const dataUrl = canvas.toDataURL('image/png');
    lastBoardSnapshotRef.current = dataUrl;
    setBoardHistory(prev => [...prev.slice(-19), dataUrl]);
    setHasBoardStrokes(true);
  };

  const handleBoardUndo = () => {
    if (boardHistory.length === 0) return;
    const next = boardHistory.slice(0, -1);
    setBoardHistory(next);
    if (next.length === 0) {
      lastBoardSnapshotRef.current = undefined;
      setHasBoardStrokes(false);
      initBoardCanvas();
    } else {
      const prevUrl = next[next.length - 1];
      lastBoardSnapshotRef.current = prevUrl;
      setHasBoardStrokes(true);
      initBoardCanvas(prevUrl);
    }
  };

  const handleBoardClear = () => {
    lastBoardSnapshotRef.current = undefined;
    setBoardHistory([]);
    setHasBoardStrokes(false);
    initBoardCanvas();
  };

  const isAllStepsRevealed = revealedCount >= explanationSteps.length;
  const hasPrevMission = mission.order > 1;
  const hasNextMission = mission.order < escapeRoom.missions.length;

  return (
    <div className="w-full max-w-6xl mx-auto arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] p-3 sm:p-4 flex flex-col gap-2.5 h-[calc(100vh-124px)] min-h-[590px] max-h-[820px] overflow-hidden animate-in fade-in duration-300 relative">
      {/* Top Classroom Presentation HUD Bar */}
      <div className="shrink-0 bg-[#1b1829] border-2 border-[#4c4668] rounded-xl px-3.5 py-2 flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="px-3 py-1.5 rounded-lg bg-[#262335] hover:bg-[#332e47] border border-[#4c4668] text-sm font-extrabold text-slate-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 text-[#fde047]" />
            <span>관리센터</span>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-lg bg-[#2f2b42] border border-[#60a5fa] text-sm font-extrabold text-[#93c5fd] whitespace-nowrap">
            <Presentation className="w-4 h-4 text-[#fde047]" />
            <span>교사용 수업 설명 모드</span>
          </div>
        </div>

        {/* Stage Selector */}
        <div className="flex items-center gap-2 overflow-x-auto">
          {escapeRoom.missions.map(m => {
            const active = m.order === mission.order;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  sounds.playClick();
                  onSelectMission(m.order);
                }}
                className={`px-3.5 py-1.5 rounded-lg text-sm sm:text-base font-extrabold flex items-center gap-1.5 border-2 transition-all whitespace-nowrap cursor-pointer ${
                  active
                    ? 'bg-[#fde047] border-[#14111d] text-[#14111d] shadow-[2px_2px_0_#14111d]'
                    : 'bg-[#262335] border-[#4c4668] text-slate-200 hover:border-[#fde047]'
                }`}
              >
                <PixelCoin className="w-4 h-4" />
                <span>문제 {m.order}</span>
              </button>
            );
          })}
        </div>

        {/* Student Mode Shortcut */}
        <button
          type="button"
          onClick={() => onLaunchStudentView(mission.order)}
          className="pixel-btn-red px-3.5 py-1.5 rounded-lg text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
        >
          <Play className="w-4 h-4" />
          <span className="hidden sm:inline">학생 화면 시연</span>
          <span className="sm:hidden">시연</span>
        </button>
      </div>

      {/* Main 2-Column Split: Left (Geometry Demo / Teacher Board) & Right (Step-by-step Math Explanation) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5 flex-1 min-h-0">
        {/* LEFT COLUMN: Visual Demonstration or Teacher Whiteboard */}
        <div className="lg:col-span-6 h-full min-h-0 flex flex-col gap-2">
          {/* Switcher between Interactive Geometry & Presenter Whiteboard */}
          <div className="shrink-0 flex items-center gap-2 bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-1.5">
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setLeftTab('geometry');
              }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-sm sm:text-base font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                leftTab === 'geometry'
                  ? 'bg-[#fde047] text-[#14111d] border-2 border-[#14111d]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              <Compass className="w-4 h-4" />
              <span>그래프로 설명하기</span>
            </button>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setLeftTab('whiteboard');
              }}
              className={`flex-1 py-1.5 px-3 rounded-lg text-sm sm:text-base font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition-all whitespace-nowrap ${
                leftTab === 'whiteboard'
                  ? 'bg-[#fde047] text-[#14111d] border-2 border-[#14111d]'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              <PenTool className="w-4 h-4" />
              <span>전자칠판 판서</span>
            </button>
          </div>

          <div className="flex-1 min-h-0">
            {leftTab === 'geometry' ? (
              <InteractiveGeometryLab
                toolType={mission.interactiveTool}
                defaultConfig={mission.toolDefaultConfig}
                missionId={mission.id}
              />
            ) : (
              <div className="h-full bg-[#1b1829] border-2 border-[#4c4668] rounded-xl overflow-hidden flex flex-col">
                {/* Presenter Whiteboard Toolbar */}
                <div className="px-3.5 py-2 bg-[#262335] border-b-2 border-[#4c4668] flex flex-wrap items-center justify-between gap-2 shrink-0">
                  <span className="text-sm sm:text-base font-extrabold text-[#fde047] flex items-center gap-1.5">
                    <PenTool className="w-4 h-4" />
                    수업 설명용 판서 칠판
                  </span>

                  <div className="flex items-center gap-1.5">
                    <div className="flex items-center gap-1.5 bg-white px-2 py-1 rounded border-2 border-[#14111d]">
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
                            setBoardTool('pen');
                            setBoardColor(item.c);
                          }}
                          style={{ backgroundColor: item.c }}
                          className={`w-4 h-4 rounded-full transition-transform cursor-pointer ${
                            boardTool === 'pen' && boardColor === item.c
                              ? 'scale-125 ring-2 ring-[#14111d] ring-offset-1'
                              : 'opacity-70 hover:opacity-100'
                          }`}
                          title={`${item.label} 펜`}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={() => setBoardTool(boardTool === 'eraser' ? 'pen' : 'eraser')}
                      className={`p-1.5 rounded border-2 cursor-pointer ${
                        boardTool === 'eraser'
                          ? 'bg-[#fde047] border-[#14111d] text-[#14111d]'
                          : 'bg-[#2f2b42] border-[#4c4668] text-slate-200 hover:border-[#fde047]'
                      }`}
                      title="지우개"
                    >
                      <Eraser className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleBoardUndo}
                      disabled={boardHistory.length === 0}
                      className="p-1.5 bg-[#2f2b42] border-2 border-[#4c4668] rounded text-slate-200 hover:border-[#fde047] disabled:opacity-35 cursor-pointer"
                      title="실행 취소"
                    >
                      <Undo2 className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={handleBoardClear}
                      className="px-2.5 py-1 bg-[#2f2b42] border-2 border-[#4c4668] rounded text-xs sm:text-sm font-bold text-slate-200 hover:text-rose-400 hover:border-rose-400 flex items-center gap-1 cursor-pointer"
                      title="칠판 지우기"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>전체 지우기</span>
                    </button>
                  </div>
                </div>

                {/* White Board Canvas */}
                <div ref={boardContainerRef} className="flex-1 relative bg-white cursor-crosshair overflow-hidden">
                  {!hasBoardStrokes && (
                    <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-slate-400 text-base font-bold select-none px-4 text-center">
                      <span>학생들에게 설명하면서 자유롭게 수식이나 도형을 그려보세요</span>
                    </div>
                  )}
                  <canvas
                    ref={boardCanvasRef}
                    onPointerDown={handleBoardPointerDown}
                    onPointerMove={handleBoardPointerMove}
                    onPointerUp={finishBoardStroke}
                    onPointerCancel={finishBoardStroke}
                    className="w-full h-full touch-none block"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* RIGHT COLUMN: Step-by-Step Classroom Presentation Panel */}
        <div className="lg:col-span-6 h-full min-h-0 flex flex-col bg-[#262335] border-2 border-[#4c4668] rounded-xl p-3.5 sm:p-4 overflow-hidden">
          {/* Header with Answer Reveal Toggle */}
          <div className="shrink-0 flex items-center justify-between gap-2 pb-2.5 border-b-2 border-[#4c4668]">
            <h2 className="text-lg sm:text-xl font-extrabold text-[#fde047] leading-snug truncate">
              {mission.title}
            </h2>
            <button
              type="button"
              onClick={() => {
                sounds.playClick();
                setShowAnswer(prev => !prev);
              }}
              className={`px-3 py-1.5 rounded-lg text-sm font-extrabold border-2 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap transition-all ${
                showAnswer
                  ? 'bg-[#22c55e] border-[#14111d] text-[#14111d]'
                  : 'bg-[#1b1829] border-[#4c4668] text-slate-100 hover:border-[#fde047]'
              }`}
            >
              {showAnswer ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
              <span>{showAnswer ? `정답 공개됨 (${mission.correctAnswer}번)` : '정답 공개하기'}</span>
            </button>
          </div>

          {/* Scrollable Problem & Step-by-step Derivation */}
          <div className="flex-1 min-h-0 overflow-y-auto pr-1 py-3 space-y-3">
            {/* Problem Statement & Options */}
            <div className="bg-[#14111d] border-2 border-[#4c4668] rounded-xl p-3.5 space-y-2.5">
              <p className="text-white font-bold text-base sm:text-lg leading-relaxed">
                <MathText text={mission.question} />
              </p>

              {mission.options && mission.options.length > 0 && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                  {mission.options.map(opt => {
                    const isAnswer = showAnswer && opt.id === mission.correctAnswer;
                    return (
                      <div
                        key={opt.id}
                        className={`px-3 py-2 rounded-lg border-2 text-sm sm:text-base font-bold flex items-center justify-between gap-2 transition-all ${
                          isAnswer
                            ? 'bg-[#14532d]/50 border-[#4ade80] text-[#bbf7d0]'
                            : 'bg-[#1b1829] border-[#4c4668] text-slate-100'
                        }`}
                      >
                        <MathText text={opt.text} />
                        {isAnswer && (
                          <CheckCircle2 className="w-5 h-5 text-[#4ade80] shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Step-by-Step Solution Reveal Card */}
            <div className="bg-[#1b1829] border-2 border-[#60a5fa] rounded-xl p-3.5 space-y-2.5">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[#4c4668]">
                <div className="flex items-center gap-2 text-[#93c5fd] font-extrabold text-base sm:text-lg">
                  <FileText className="w-5 h-5 text-[#fde047]" />
                  <span>
                    단계별 풀이 설명 ({Math.min(revealedCount, explanationSteps.length)}/{explanationSteps.length})
                  </span>
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setRevealedCount(1)}
                    className="px-2.5 py-1 rounded bg-[#262335] hover:bg-[#332e47] border border-[#4c4668] text-xs sm:text-sm font-bold text-slate-200 flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>1단계부터</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      sounds.playCorrect();
                      setRevealedCount(explanationSteps.length);
                      setShowAnswer(true);
                    }}
                    className="px-2.5 py-1 rounded bg-[#3b82f6] hover:brightness-110 border border-[#14111d] text-xs sm:text-sm font-extrabold text-white cursor-pointer"
                  >
                    전체 공개
                  </button>
                </div>
              </div>

              {/* Steps List */}
              <div className="space-y-2.5">
                {explanationSteps.map((stepText, idx) => {
                  const isRevealed = idx < revealedCount;
                  if (isRevealed) {
                    return (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-[#262335] border-2 border-[#60a5fa]/70 text-white space-y-1 animate-in fade-in slide-in-from-bottom-1 duration-200"
                      >
                        <div className="text-xs font-extrabold text-[#fde047] tracking-wider">
                          STEP {idx + 1}
                        </div>
                        <div className="text-base sm:text-lg leading-relaxed font-semibold">
                          <MathText text={stepText} />
                        </div>
                      </div>
                    );
                  }

                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        sounds.playClick();
                        setRevealedCount(idx + 1);
                      }}
                      className="w-full p-3 rounded-xl bg-[#14111d]/70 border-2 border-dashed border-[#4c4668] hover:border-[#fde047] text-slate-300 hover:text-[#fde047] text-sm sm:text-base font-extrabold flex items-center justify-between cursor-pointer transition-colors"
                    >
                      <span>STEP {idx + 1} · 클릭하여 다음 풀이 설명 열기</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Hint Box */}
            {showHint && mission.hints && mission.hints.length > 0 && (
              <div className="bg-[#1b1829] border-2 border-[#fde047] rounded-xl p-3.5 flex items-start gap-2 text-sm sm:text-base text-[#fef08a] animate-in fade-in duration-200">
                <Lightbulb className="w-5 h-5 shrink-0 mt-0.5 text-[#fde047]" />
                <div>
                  <span className="font-extrabold mr-1.5">핵심 힌트:</span>
                  <MathText text={mission.hints[0].content} />
                </div>
              </div>
            )}

            {/* Clue Reveal Banner when all steps or answer shown */}
            {(showAnswer || isAllStepsRevealed) && (
              <div className="bg-[#14111d] border-2 border-[#4ade80] rounded-xl px-4 py-2.5 flex items-center justify-between">
                <span className="text-sm sm:text-base font-extrabold text-[#4ade80]">
                  이번 단계 획득 암호 단서
                </span>
                <span className="text-base sm:text-lg font-extrabold text-[#fde047]">
                  {mission.passcodeClue.replace(/\n/g, ' · ')}
                </span>
              </div>
            )}
          </div>

          {/* Bottom Presentation Step Navigation */}
          <div className="shrink-0 pt-2.5 border-t-2 border-[#4c4668] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowHint(prev => !prev)}
              className={`px-3.5 py-2 rounded-xl text-sm sm:text-base font-extrabold border-2 flex items-center gap-1.5 cursor-pointer shrink-0 whitespace-nowrap ${
                showHint
                  ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
                  : 'bg-[#1b1829] text-[#fde047] border-[#4c4668] hover:border-[#fde047]'
              }`}
            >
              <Lightbulb className="w-4 h-4" />
              <span>힌트</span>
            </button>

            <div className="flex items-center gap-2 flex-1 justify-end">
              {hasPrevMission && (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    onSelectMission(mission.order - 1);
                  }}
                  className="px-3.5 py-2 rounded-xl bg-[#1b1829] hover:bg-[#2f2b42] border-2 border-[#4c4668] text-sm sm:text-base font-extrabold text-white flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>이전 문제</span>
                </button>
              )}

              {!isAllStepsRevealed ? (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playClick();
                    const nextCount = revealedCount + 1;
                    setRevealedCount(nextCount);
                    if (nextCount >= explanationSteps.length) {
                      setShowAnswer(true);
                    }
                  }}
                  className="flex-1 sm:flex-none pixel-btn-yellow px-5 py-2 rounded-xl text-base sm:text-lg font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>다음 단계 설명 ({revealedCount + 1}/{explanationSteps.length})</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              ) : hasNextMission ? (
                <button
                  type="button"
                  onClick={() => {
                    sounds.playCorrect();
                    onSelectMission(mission.order + 1);
                  }}
                  className="flex-1 sm:flex-none pixel-btn-red px-5 py-2 rounded-xl text-base sm:text-lg font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>다음 문제 설명하기</span>
                  <ArrowRight className="w-5 h-5" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={onBackToDashboard}
                  className="flex-1 sm:flex-none pixel-btn-blue px-5 py-2 rounded-xl text-base sm:text-lg font-extrabold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <span>관리센터로 돌아가기</span>
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
