import React, { useState, useEffect } from 'react';
import confetti from 'canvas-confetti';
import {
  Lightbulb,
  CheckCircle2,
  AlertCircle,
  Send,
  Edit3,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  ChevronLeft,
  Volume2,
  VolumeX,
  Lock,
  Check
} from 'lucide-react';
import { Mission, EscapeRoom, TeamProgress } from '../../types';
import { InteractiveGeometryLab } from '../math/InteractiveGeometryLab';
import { MathScratchpad } from '../shared/MathScratchpad';
import { InlineSolutionPad } from '../shared/InlineSolutionPad';
import { MathText } from '../shared/MathText';
import { sounds } from '../../utils/soundEffects';
import {
  PixelCoin,
  PixelHeart,
  PixelHealthBar
} from '../shared/PixelArcadeAssets';

interface MissionPlayerProps {
  escapeRoom: EscapeRoom;
  mission: Mission;
  teamProgress: TeamProgress;
  onMissionClear: (awardedClue: string, missionOrder: number) => void;
  onSubmitSolution: (
    mission: Mission,
    imageDataUrl: string,
    selectedAnswer?: string,
    isCorrect?: boolean
  ) => void;
  onGoToNextMission: (nextOrder: number) => void;
  onGoToVault: () => void;
  onLeaveRoom: () => void;
}

export const MissionPlayer: React.FC<MissionPlayerProps> = ({
  escapeRoom,
  mission,
  teamProgress,
  onMissionClear,
  onSubmitSolution,
  onGoToNextMission,
  onGoToVault
}) => {
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error' | null; message: string }>({
    type: null,
    message: ''
  });
  const [showScratchpad, setShowScratchpad] = useState(false);
  const [showHintModal, setShowHintModal] = useState(false);
  const [isMuted, setIsMuted] = useState(sounds.getMuted());
  const [showClearModal, setShowClearModal] = useState(false);
  const [awardedClue, setAwardedClue] = useState(mission.passcodeClue);
  const [solutionDataUrl, setSolutionDataUrl] = useState<string | null>(null);
  const [hasSolutionStrokes, setHasSolutionStrokes] = useState(false);

  const [mobileSlideView, setMobileSlideView] = useState<'both' | 'lab' | 'quiz'>('both');

  const totalMissions = escapeRoom.missions.length;
  const isAlreadyCleared = teamProgress.completedMissions.some(
    c => c.missionId === mission.id
  );
  const savedSolution = teamProgress.submittedSolutions?.[mission.id];

  const formatClueLines = (clue: string) =>
    clue.replace(/^(단서\s*\d+)\s+(?=\[)/, '$1\n');

  useEffect(() => {
    setSelectedOption(null);
    setFeedback({ type: null, message: '' });
    setShowHintModal(false);
    setShowClearModal(false);
    const existing = teamProgress.submittedSolutions?.[mission.id];
    setSolutionDataUrl(existing?.imageDataUrl || null);
    setHasSolutionStrokes(!!existing?.imageDataUrl);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mission.id, mission.order]);

  const toggleSound = () => {
    const muted = sounds.toggleMute();
    setIsMuted(muted);
  };

  const handleSelectOption = (optId: string) => {
    sounds.playClick();
    setSelectedOption(optId);
    setFeedback({ type: null, message: '' });
  };

  const handleSubmitAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedOption) {
      sounds.playWrong();
      setFeedback({
        type: 'error',
        message: '보기를 먼저 선택해 주세요.'
      });
      return;
    }

    sounds.playClick();
    const correct = mission.correctAnswer.trim().toLowerCase();
    const accepted = (mission.acceptedAnswers || []).map(a => a.trim().toLowerCase());
    const isCorrect =
      selectedOption.toLowerCase() === correct || accepted.includes(selectedOption.toLowerCase());

    if (hasSolutionStrokes && solutionDataUrl) {
      onSubmitSolution(mission, solutionDataUrl, selectedOption, isCorrect);
    }

    if (isCorrect) {
      sounds.playCorrect();
      setFeedback({
        type: 'success',
        message:
          hasSolutionStrokes && solutionDataUrl
            ? '정답입니다! 작성하신 풀이과정도 교사에게 제출되었습니다.'
            : '정답입니다! 올바른 수학적 조건을 증명하셨습니다.'
      });
      setAwardedClue(mission.passcodeClue);
      setShowClearModal(true);
      onMissionClear(mission.passcodeClue, mission.order);

      confetti({
        particleCount: 100,
        spread: 70,
        origin: { y: 0.6 }
      });
    } else {
      sounds.playWrong();
      setFeedback({
        type: 'error',
        message: '다시 생각해 보세요. 점과 직선 사이의 거리 공식과 기하학적 조건을 확인해 보세요.'
      });
    }
  };

  const handleTransitionToMission = (targetOrder: number) => {
    setSelectedOption(null);
    setFeedback({ type: null, message: '' });
    setShowClearModal(false);
    sounds.playClick();
    onGoToNextMission(targetOrder);
  };

  const isFirstMission = mission.order === 1;
  const isLastMission = mission.order === totalMissions;

  const isMissionUnlocked = (order: number) => {
    if (order <= 1) return true;
    for (let o = 1; o < order; o++) {
      const prevM = escapeRoom.missions.find(m => m.order === o);
      if (!prevM) continue;
      const isCleared = teamProgress.completedMissions.some(c => c.missionId === prevM.id);
      if (!isCleared) return false;
    }
    return true;
  };

  const getMaxUnlockedOrder = () => {
    for (let o = 1; o <= totalMissions; o++) {
      if (!isMissionUnlocked(o)) {
        return o - 1;
      }
    }
    return totalMissions;
  };

  const maxUnlockedOrder = getMaxUnlockedOrder();
  const isCurrentMissionUnlocked = isMissionUnlocked(mission.order);
  const [lockWarningMessage, setLockWarningMessage] = useState<string | null>(null);

  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStartX(e.touches[0].clientX);
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || touchStartY === null) return;
    const deltaX = touchStartX - e.changedTouches[0].clientX;
    const deltaY = touchStartY - e.changedTouches[0].clientY;

    if (Math.abs(deltaX) > 60 && Math.abs(deltaY) < 50) {
      if (deltaX > 0 && !isLastMission) {
        const nextOrder = mission.order + 1;
        if (!isMissionUnlocked(nextOrder)) {
          sounds.playWrong();
          setLockWarningMessage('다음 문제를 미리 볼 수 없습니다. 현재 미션을 먼저 해결하세요!');
          return;
        }
        handleTransitionToMission(nextOrder);
      } else if (deltaX < 0 && !isFirstMission) {
        handleTransitionToMission(mission.order - 1);
      }
    }
    setTouchStartX(null);
    setTouchStartY(null);
  };

  const clearPercent = Math.round(
    (teamProgress.completedMissions.length / Math.max(1, totalMissions)) * 100
  );

  if (!isCurrentMissionUnlocked) {
    return (
      <div className="w-full max-w-7xl mx-auto h-[calc(100vh-124px)] min-h-[590px] max-h-[820px] flex flex-col items-center justify-center arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] p-8 sm:p-14 text-center animate-in fade-in duration-300 relative select-none">
        <div className="w-20 h-20 rounded-2xl bg-[#1b1829] border-2 border-[#fde047] flex items-center justify-center mx-auto mb-5 text-[#fde047]">
          <Lock className="w-10 h-10 animate-pulse" />
        </div>
        <div className="text-sm font-pixel tracking-widest text-[#fde047] mb-2">
          STAGE LOCKED · SLIDE #{mission.order}
        </div>
        <h2 className="pixel-hero-title text-2xl sm:text-4xl mb-3">
          다음 문제는 미리 볼 수 없습니다
        </h2>
        <p className="text-sm sm:text-base text-slate-200 max-w-lg mx-auto mb-8 leading-relaxed">
          앞선 스테이지를 올바르게 해결하고 단서를 획득해야 다음 미션이 열립니다.
        </p>

        <button
          onClick={() => handleTransitionToMission(maxUnlockedOrder)}
          className="pixel-btn-red py-3.5 px-7 rounded-xl font-pixel text-base sm:text-lg flex items-center gap-2.5 cursor-pointer"
        >
          <ShieldCheck className="w-5 h-5" />
          <span>진행 가능한 미션 {maxUnlockedOrder}로 이동</span>
        </button>
      </div>
    );
  }

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full max-w-7xl mx-auto h-[calc(100vh-124px)] min-h-[590px] max-h-[820px] flex flex-col arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] overflow-hidden animate-in fade-in duration-300 select-none relative"
    >
      <MathScratchpad isOpen={showScratchpad} onClose={() => setShowScratchpad(false)} />

      {lockWarningMessage && (
        <div className="absolute top-14 left-1/2 -translate-x-1/2 z-50 bg-rose-600 border-2 border-[#14111d] text-white px-5 py-2 rounded-xl text-xs sm:text-sm font-pixel shadow-2xl flex items-center gap-2 animate-in fade-in slide-in-from-top-2 duration-200">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{lockWarningMessage}</span>
        </div>
      )}

      {/* TOP ARCADE HUD BAR */}
      <div className="bg-[#1b1829]/95 px-4 sm:px-5 py-2 border-b-[2px] border-[#4c4668] flex items-center justify-between gap-3 shrink-0">
        {/* Left: Team + HP Progress */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          <PixelCoin className="w-6 h-6 shrink-0" />
          <div className="hidden sm:block">
            <PixelHealthBar percent={clearPercent} />
          </div>
          <div className="text-base sm:text-lg text-[#fde047] font-extrabold truncate max-w-[160px] sm:max-w-[220px]">
            {teamProgress.teamName}
          </div>
        </div>

        {/* Center: Stage Navigator */}
        <div className="flex items-center gap-1.5">
          <button
            onClick={() => !isFirstMission && handleTransitionToMission(mission.order - 1)}
            disabled={isFirstMission}
            className="p-1 text-slate-400 hover:text-[#fde047] disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-white/10 transition-colors cursor-pointer"
            title="이전 스테이지"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5">
            {escapeRoom.missions.map(m => {
              const isCurrent = m.order === mission.order;
              const isCleared = teamProgress.completedMissions.some(c => c.missionId === m.id);
              const isUnlocked = isMissionUnlocked(m.order);

              return (
                <button
                  key={m.id}
                  onClick={() => {
                    if (!isUnlocked) {
                      sounds.playWrong();
                      setLockWarningMessage(`미션 ${m.order}은(는) 잠겨 있습니다. 이전 문제를 먼저 해결해야 열립니다.`);
                      return;
                    }
                    handleTransitionToMission(m.order);
                  }}
                  disabled={!isUnlocked}
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-lg text-base sm:text-lg font-extrabold transition-all flex items-center justify-center border-2 ${
                    isCurrent
                      ? 'bg-[#fde047] text-[#14111d] border-[#14111d] shadow-[2px_2px_0_#14111d] scale-105'
                      : isCleared
                      ? 'bg-[#22c55e] text-[#14111d] border-[#14111d] hover:brightness-110 cursor-pointer'
                      : isUnlocked
                      ? 'bg-[#2f2b42] text-white border-[#4c4668] hover:border-[#fde047] cursor-pointer'
                      : 'bg-[#14111d] text-slate-600 border-[#2f2b42] cursor-not-allowed opacity-60'
                  }`}
                  title={isUnlocked ? `스테이지 ${m.order}: ${m.title}` : `미션 ${m.order} (잠김)`}
                >
                  {isUnlocked ? m.order : <Lock className="w-4 h-4" />}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => {
              const nextOrder = mission.order + 1;
              if (!isMissionUnlocked(nextOrder)) {
                sounds.playWrong();
                setLockWarningMessage('다음 문제를 미리 볼 수 없습니다. 현재 미션을 먼저 해결하세요!');
                return;
              }
              handleTransitionToMission(nextOrder);
            }}
            disabled={isLastMission || !isMissionUnlocked(mission.order + 1)}
            className="p-1 text-slate-400 hover:text-[#fde047] disabled:opacity-20 disabled:cursor-not-allowed rounded hover:bg-white/10 transition-colors cursor-pointer"
            title="다음 스테이지"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Right Tools */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            onClick={() => setShowScratchpad(true)}
            className="px-3 py-1.5 bg-[#2f2b42] hover:bg-[#3e3857] text-white border-2 border-[#4c4668] hover:border-[#fde047] rounded-lg text-sm font-extrabold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            title="수학 연습장"
          >
            <Edit3 className="w-4 h-4 text-[#60a5fa]" />
            <span className="hidden md:inline">연습장</span>
          </button>

          <button
            onClick={toggleSound}
            className="p-1.5 bg-[#2f2b42] border-2 border-[#4c4668] hover:border-[#fde047] text-slate-200 rounded-lg transition-colors cursor-pointer"
            title={isMuted ? '음소거 해제' : '음소거'}
          >
            {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-[#fde047]" />}
          </button>

          {teamProgress.completedMissions.length >= totalMissions && (
            <button
              onClick={onGoToVault}
              className="pixel-btn-yellow px-3.5 py-1.5 rounded-lg text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <Lock className="w-4 h-4" />
              <span>최종 금고</span>
            </button>
          )}
        </div>
      </div>

      {/* Narrow Screen Switcher */}
      <div className="md:hidden flex items-center bg-[#1b1829] border-b-2 border-[#4c4668] px-3 py-1.5 text-sm gap-2">
        <button
          onClick={() => setMobileSlideView('lab')}
          className={`flex-1 py-1.5 text-center font-extrabold rounded border-2 ${
            mobileSlideView === 'lab'
              ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
              : 'bg-[#2f2b42] text-white border-[#4c4668]'
          }`}
        >
          기하 실험실 조작
        </button>
        <button
          onClick={() => setMobileSlideView('quiz')}
          className={`flex-1 py-1.5 text-center font-extrabold rounded border-2 ${
            mobileSlideView === 'quiz'
              ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
              : 'bg-[#2f2b42] text-white border-[#4c4668]'
          }`}
        >
          문제 &amp; 그림판
        </button>
      </div>

      {/* MAIN 2-COLUMN ARCADE STAGE */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-0 overflow-hidden divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#4c4668]">
        {/* LEFT COLUMN: GEOMETRY LAB */}
        <div
          className={`md:col-span-6 lg:col-span-6 h-full p-2.5 sm:p-3.5 bg-[#262335]/70 overflow-hidden flex flex-col ${
            mobileSlideView === 'quiz' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <InteractiveGeometryLab
            toolType={mission.interactiveTool}
            defaultConfig={mission.toolDefaultConfig}
            missionId={mission.id}
          />
        </div>

        {/* RIGHT COLUMN: PROBLEM, OPTIONS & INLINE DRAWING PAD */}
        <div
          className={`md:col-span-6 lg:col-span-6 h-full p-3 sm:p-4 flex flex-col justify-between overflow-y-auto bg-[#1b1829]/90 ${
            mobileSlideView === 'lab' ? 'hidden md:flex' : 'flex'
          }`}
        >
          <div className="flex-1 flex flex-col gap-2 min-h-0">
            {/* Stage Header + Question */}
            <div className="shrink-0">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-mono font-extrabold text-[#93c5fd] tracking-wider">
                  STAGE {mission.order.toString().padStart(2, '0')} / {totalMissions.toString().padStart(2, '0')}
                </span>
                {isAlreadyCleared && (
                  <span className="px-3 py-0.5 rounded text-sm font-extrabold bg-emerald-950 text-emerald-300 border border-emerald-500 flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" /> CLEAR!
                  </span>
                )}
              </div>

              <h2 className="text-2xl sm:text-3xl font-extrabold text-[#fde047] leading-tight mb-2">
                {mission.title}
              </h2>

              <div className="bg-[#14111d] border-2 border-[#fde047]/80 rounded-xl p-3.5 sm:p-4 shadow-sm">
                <p className="text-lg sm:text-xl font-bold text-white leading-relaxed">
                  <MathText text={mission.question} />
                </p>
              </div>
            </div>

            {/* 4-Option Multiple Choice Grid */}
            {mission.options && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 shrink-0">
                {mission.options.map(opt => {
                  const isSelected = selectedOption === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectOption(opt.id)}
                      className={`min-h-[50px] sm:min-h-[54px] px-4 py-2 rounded-xl border-2 text-left text-lg sm:text-xl font-bold transition-all flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#fde047] border-[#14111d] text-[#14111d] shadow-[2px_2px_0_#14111d]'
                          : 'bg-[#262335] border-[#64748b] text-white hover:border-[#fde047]'
                      }`}
                    >
                      <span className="leading-snug">
                        <MathText text={opt.text} />
                      </span>
                      <span
                        className={`w-6 h-6 rounded-full border-2 flex items-center justify-center shrink-0 ml-2 ${
                          isSelected
                            ? 'border-[#14111d] bg-[#14111d] text-[#fde047]'
                            : 'border-slate-400'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Inline Drawing Pad (Crisp White Canvas inside Arcade Frame) */}
            <InlineSolutionPad
              missionId={mission.id}
              initialImageUrl={savedSolution?.imageDataUrl}
              isSubmitted={!!savedSolution}
              submittedAt={savedSolution?.submittedAt}
              onDrawingChange={(dataUrl, hasStrokes) => {
                setSolutionDataUrl(dataUrl);
                setHasSolutionStrokes(hasStrokes);
              }}
              onSubmitSolutionOnly={dataUrl => {
                sounds.playCorrect();
                onSubmitSolution(mission, dataUrl, selectedOption || undefined, undefined);
                setFeedback({
                  type: 'success',
                  message: '작성하신 풀이과정이 교사용 관리센터에 제출되었습니다!'
                });
              }}
            />

            {feedback.message && (
              <div
                className={`p-2.5 rounded-xl border-2 text-sm sm:text-base font-bold flex items-center gap-2 shrink-0 ${
                  feedback.type === 'success'
                    ? 'bg-emerald-950/90 border-emerald-500 text-emerald-100'
                    : 'bg-rose-950/90 border-rose-500 text-rose-100'
                }`}
              >
                {feedback.type === 'success' ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                ) : (
                  <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />
                )}
                <span>{feedback.message}</span>
              </div>
            )}
          </div>

          {/* Bottom Action Strip */}
          <div className="shrink-0 pt-2 border-t-2 border-[#4c4668] flex items-center gap-2.5 mt-2">
            <button
              type="button"
              onClick={() => setShowHintModal(!showHintModal)}
              className="pixel-btn-yellow px-4 py-2.5 rounded-xl text-base sm:text-lg font-extrabold flex items-center gap-1.5 shrink-0 cursor-pointer"
              title="생각의 실마리 힌트"
            >
              <Lightbulb className="w-5 h-5" />
              <span>힌트</span>
            </button>

            <button
              type="button"
              onClick={handleSubmitAnswer}
              className="flex-1 pixel-btn-red py-2.5 px-5 rounded-xl font-extrabold text-lg sm:text-xl flex items-center justify-center gap-2 cursor-pointer"
            >
              <Send className="w-5 h-5" />
              <span>{hasSolutionStrokes ? '정답 확인 및 풀이 제출' : '정답 확인'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* HINT POPUP */}
      {showHintModal && (
        <div className="absolute inset-x-6 bottom-20 z-40 max-w-lg mx-auto bg-[#1b1829] border-[3px] border-[#fde047] rounded-2xl p-5 shadow-2xl animate-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between mb-2 border-b border-[#4c4668] pb-2">
            <div className="flex items-center gap-2 text-[#fde047] font-extrabold text-lg">
              <Lightbulb className="w-5 h-5" />
              <span>HINT · 생각의 실마리</span>
            </div>
            <button
              onClick={() => setShowHintModal(false)}
              className="text-sm font-bold text-slate-200 hover:text-[#fde047] cursor-pointer"
            >
              닫기
            </button>
          </div>

          <p className="text-base sm:text-lg text-white leading-relaxed font-semibold">
            <MathText text={mission.hints[0]?.content || '기하학적 조건과 공식을 차근차근 살펴보세요.'} />
          </p>
        </div>
      )}

      {/* STAGE CLEAR MODAL */}
      {showClearModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#14111d]/80 backdrop-blur-xs animate-in fade-in duration-300">
          <div className="arcade-starfield border-[4px] border-[#fde047] rounded-2xl p-7 sm:p-10 max-w-lg w-full text-center shadow-[0_0_0_4px_#14111d,0_10px_0_#005fa8]">
            <div className="flex items-center justify-center gap-3 mb-3">
              <PixelHeart className="w-7 h-7" />
              <PixelCoin className="w-10 h-10" />
              <PixelHeart className="w-7 h-7" />
            </div>

            <div className="text-sm font-extrabold uppercase tracking-widest text-[#4ade80] mb-1">
              STAGE #{mission.order} CLEARED!
            </div>
            <h3 className="pixel-hero-title text-3xl sm:text-5xl mb-2">
              미션 {mission.order} 클리어!
            </h3>
            <p className="text-base sm:text-lg text-slate-100 mb-5 leading-relaxed font-medium">
              수학적 조건을 정확히 증명하여 비밀 단서 조각을 획득했습니다.
            </p>

            {/* Awarded Clue Badge with line break after '단서 N' */}
            <div className="p-4 bg-[#1b1829] border-2 border-[#fde047] rounded-xl mb-6">
              <span className="text-sm text-[#93c5fd] font-extrabold block mb-1">
                ACQUIRED KEY CLUE
              </span>
              <span className="text-3xl sm:text-5xl font-extrabold text-[#fde047] tracking-wider whitespace-pre-line block leading-snug">
                {formatClueLines(awardedClue)}
              </span>
            </div>

            {!isLastMission ? (
              <button
                onClick={() => handleTransitionToMission(mission.order + 1)}
                className="w-full pixel-btn-red py-3.5 px-6 rounded-xl font-extrabold text-xl flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <span>NEXT STAGE · 다음 미션으로</span>
                <ArrowRight className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => {
                  setShowClearModal(false);
                  onGoToVault();
                }}
                className="w-full pixel-btn-yellow py-3.5 px-6 rounded-xl font-extrabold text-xl flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <Lock className="w-5 h-5" />
                <span>FINAL VAULT · 최종 마스터 금고 해독</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
