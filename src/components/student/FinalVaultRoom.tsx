import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import { Lock, Unlock, Key, CheckCircle, Printer, ArrowLeft, ShieldAlert } from 'lucide-react';
import { EscapeRoom, TeamProgress } from '../../types';
import { sounds } from '../../utils/soundEffects';
import { MathText } from '../shared/MathText';
import {
  PixelCoin,
  PixelHeart,
  PixelHealthBar,
  PixelGirlSprite,
  PixelBoySprite,
  PixelGrassGround
} from '../shared/PixelArcadeAssets';

interface FinalVaultRoomProps {
  escapeRoom: EscapeRoom;
  teamProgress: TeamProgress;
  onSuccessEscape: () => void;
  onBackToMissions: () => void;
}

export const FinalVaultRoom: React.FC<FinalVaultRoomProps> = ({
  escapeRoom,
  teamProgress,
  onSuccessEscape,
  onBackToMissions
}) => {
  const [passcode, setPasscode] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isUnlocked, setIsUnlocked] = useState(teamProgress.isEscaped);

  const collectedClues = escapeRoom.missions.map(m => {
    const comp = teamProgress.completedMissions.find(c => c.missionId === m.id);
    return {
      order: m.order,
      title: m.title,
      clue: comp ? comp.awardedClue : m.passcodeClue,
      cleared: !!comp
    };
  });

  const handleUnlock = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    const cleanInput = passcode.trim().replace(/\s+/g, '');
    const validCodes = [
      escapeRoom.finalPasscode,
      ...(escapeRoom.alternativePasscodes || [])
    ].map(c => c.trim().replace(/\s+/g, ''));

    if (validCodes.includes(cleanInput)) {
      sounds.playUnlockVault();
      setIsUnlocked(true);
      onSuccessEscape();

      confetti({
        particleCount: 140,
        spread: 90,
        origin: { y: 0.6 }
      });
      setTimeout(() => {
        confetti({
          particleCount: 100,
          spread: 110,
          origin: { y: 0.4 }
        });
      }, 350);
    } else {
      sounds.playWrong();
      setErrorMsg('암호가 일치하지 않습니다. 획득한 단서들의 KEY 번호 조합이나 합을 다시 계산해 보세요.');
    }
  };

  const handlePrintCertificate = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-7xl mx-auto h-[calc(100vh-124px)] min-h-[590px] max-h-[820px] flex flex-col arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] overflow-hidden animate-in fade-in duration-300 select-none relative">
      {/* TOP ARCADE HUD BAR */}
      <div className="bg-[#1b1829]/95 px-4 sm:px-6 py-2.5 border-b-[2px] border-[#4c4668] flex items-center justify-between gap-4 shrink-0 no-print">
        <div className="flex items-center gap-3">
          <PixelCoin className="w-6 h-6 shrink-0" />
          <PixelHealthBar percent={100} label={isUnlocked ? 'ESCAPED!' : 'FINAL BOSS'} />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs sm:text-sm font-pixel text-slate-200">
            TEAM: <span className="text-[#fde047]">{teamProgress.teamName}</span>
          </span>
          <button
            onClick={onBackToMissions}
            className="text-xs font-pixel text-slate-200 hover:text-[#fde047] bg-[#2f2b42] border-2 border-[#4c4668] hover:border-[#fde047] px-3 py-1 rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            미션 슬라이드로
          </button>
        </div>
      </div>

      {!isUnlocked ? (
        /* VAULT LOCK SCREEN */
        <div className="flex-1 flex flex-col justify-between overflow-hidden">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-0 overflow-hidden divide-y-2 md:divide-y-0 md:divide-x-2 divide-[#4c4668]">
            {/* LEFT COLUMN: Clues Archive */}
            <div className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between bg-[#262335]/70 overflow-y-auto">
              <div>
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded bg-[#2f2b42] border-2 border-[#c084fc] text-[#d8b4fe] text-xs font-pixel mb-3">
                  <Key className="w-4 h-4 text-[#c084fc]" />
                  <span>COLLECTED CLUES</span>
                </div>

                <h2 className="pixel-hero-title text-3xl sm:text-5xl leading-tight mb-2">
                  마스터 볼트 해독 준비
                </h2>
                <p className="text-base sm:text-lg text-slate-100 leading-relaxed mb-5 font-semibold">
                  앞선 3단계 미션을 해결하며 획득한 고유 단서 키(KEY)들을 종합하여 최종 금고를 여세요.
                </p>

                {/* Clues Grid with line break after '단서 N' */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
                  {collectedClues.map(c => (
                    <div
                      key={c.order}
                      className="p-4 bg-[#14111d] rounded-xl border-2 border-[#fde047] text-center shadow-[2px_2px_0_#14111d]"
                    >
                      <div className="text-lg sm:text-xl font-extrabold text-[#fde047] whitespace-pre-line leading-snug">
                        {c.clue.replace(/^(단서\s*\d+)\s+(?=\[)/, '$1\n')}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Decryption Guide Box (No Answer Spoiler) */}
                <div className="p-4 bg-[#1b1829] rounded-xl border-2 border-[#60a5fa] text-base text-slate-100 leading-relaxed font-medium">
                  <span className="text-[#93c5fd] font-extrabold block mb-1">💡 마스터 암호 조합 가이드</span>
                  미션 1부터 3까지 해결하며 획득한 각 단서의 KEY 번호(단서 #1, #2, #3)를 순서대로 나열하여 3자리 암호를 입력하세요.
                  <span className="block mt-1 text-slate-200">
                    (또는 세 단서 번호의 합을 입력할 수도 있습니다.)
                  </span>
                </div>
              </div>

              <div className="pt-3 text-sm sm:text-base font-bold text-[#bfdbfe]">
                모든 단서의 번호를 파악했다면 오른쪽 금고 키패드에 암호를 입력하세요.
              </div>
            </div>

            {/* RIGHT COLUMN: Password Input */}
            <div className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between bg-[#1b1829]/90 overflow-y-auto">
              <div className="max-w-md w-full mx-auto my-auto text-center">
                <div className="w-16 h-16 rounded-2xl bg-[#2f2b42] border-2 border-[#fde047] flex items-center justify-center mx-auto mb-4 text-[#fde047]">
                  <Lock className="w-8 h-8 animate-pulse" />
                </div>

                <h3 className="pixel-hero-title text-3xl sm:text-4xl mb-2">
                  최종 암호 입력
                </h3>
                <p className="text-base sm:text-lg text-slate-100 mb-5 font-medium">
                  단서 조각의 키 번호 조합(3자리) 또는 합을 입력하세요.
                </p>

                <form onSubmit={handleUnlock} className="space-y-4">
                  <div className="relative">
                    <input
                      type="text"
                      value={passcode}
                      onChange={e => setPasscode(e.target.value)}
                      placeholder="예: 789"
                      className="w-full bg-[#262335] border-2 border-[#4c4668] focus:border-[#fde047] rounded-xl px-6 py-4 text-center text-3xl sm:text-4xl font-extrabold tracking-widest text-[#fde047] placeholder:text-slate-500 outline-none transition-all"
                      autoFocus
                    />
                    <div className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400">
                      <Key className="w-6 h-6" />
                    </div>
                  </div>

                  {errorMsg && (
                    <div className="flex items-center gap-2 justify-center text-sm sm:text-base text-rose-100 bg-rose-950/90 border-2 border-rose-500 p-3 rounded-xl font-bold">
                      <ShieldAlert className="w-5 h-5 shrink-0 text-rose-400" />
                      <span>{errorMsg}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    className="w-full pixel-btn-red py-4 px-6 rounded-xl font-extrabold text-xl sm:text-2xl flex items-center justify-center gap-2.5 cursor-pointer"
                  >
                    <Unlock className="w-6 h-6" />
                    <span>UNLOCK · 마스터 볼트 잠금 해제</span>
                  </button>
                </form>
              </div>
            </div>
          </div>
          <PixelGrassGround />
        </div>
      ) : (
        /* UNLOCKED VICTORY CERTIFICATE */
        <div className="flex-1 flex flex-col justify-between overflow-hidden">
          <div className="flex-1 p-5 sm:p-7 overflow-y-auto">
            <div className="max-w-4xl w-full mx-auto text-center">
              <div className="flex items-center justify-center gap-4 mb-2">
                <PixelGirlSprite className="w-12 h-14 sm:w-14 sm:h-16" />
                <div className="flex flex-col items-center">
                  <div className="flex items-center gap-2 mb-1">
                    <PixelHeart className="w-5 h-5" />
                    <PixelCoin className="w-7 h-7" />
                    <PixelHeart className="w-5 h-5" />
                  </div>
                  <span className="px-3.5 py-0.5 bg-[#22c55e] text-[#14111d] border-2 border-[#14111d] rounded font-extrabold text-sm">
                    MISSION ACCOMPLISHED · ESCAPE SUCCESS!
                  </span>
                </div>
                <PixelBoySprite className="w-12 h-14 sm:w-14 sm:h-16" />
              </div>

              <h2 className="pixel-hero-title text-4xl sm:text-6xl mb-2">
                연구실 탈출 대성공!
              </h2>
              <p className="text-base sm:text-lg text-slate-100 mb-4 leading-relaxed font-semibold">
                {escapeRoom.finalSuccessMessage}
              </p>

              {/* Achievement Summary */}
              <div className="bg-[#1b1829] border-2 border-[#fde047] rounded-xl p-4 mb-4 text-left grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <span className="text-sm text-slate-300 font-bold">참여 모둠명</span>
                  <p className="text-xl font-extrabold text-[#93c5fd] mt-0.5">{teamProgress.teamName}</p>
                </div>
                <div>
                  <span className="text-sm text-slate-300 font-bold">완료한 미션</span>
                  <p className="text-xl font-extrabold text-white mt-0.5">
                    {escapeRoom.missions.length} / {escapeRoom.missions.length} CLEAR
                  </p>
                </div>
                <div>
                  <span className="text-sm text-slate-300 font-bold">최종 해독 암호</span>
                  <p className="text-xl font-extrabold text-[#4ade80] mt-0.5">{escapeRoom.finalPasscode}</p>
                </div>
              </div>

              {/* Math Concept Summary Note */}
              <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4 sm:p-5 mb-4 text-left">
                <div className="flex items-center justify-between mb-3 border-b border-[#4c4668] pb-2">
                  <h3 className="text-base sm:text-lg font-extrabold text-[#fde047] flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-[#4ade80]" />
                    {escapeRoom.mathSummary.title}
                  </h3>
                  <span className="text-sm font-bold text-slate-300">핵심 정리</span>
                </div>

                <div className="space-y-2 mb-4">
                  {escapeRoom.mathSummary.keyPoints.map((pt, idx) => (
                    <div key={idx} className="flex items-start gap-2.5 text-sm sm:text-base text-slate-100 font-medium">
                      <span className="w-6 h-6 rounded bg-[#2f2b42] border border-[#60a5fa] text-[#93c5fd] font-extrabold text-sm flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>
                        <MathText text={pt} />
                      </span>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 border-t border-[#4c4668]">
                  {escapeRoom.mathSummary.coreFormulas.map((f, i) => (
                    <div key={i} className="p-3 bg-[#262335] rounded-lg border border-[#4c4668] text-sm">
                      <div className="text-sm font-extrabold text-[#93c5fd] mb-1">{f.label}</div>
                      <div className="text-base text-[#fde047] bg-[#14111d] border border-[#4c4668] p-2 rounded my-1 font-bold flex items-center justify-center">
                        <MathText text={f.formula.startsWith('$') ? f.formula : `$${f.formula}$`} />
                      </div>
                      <div className="text-xs sm:text-sm text-slate-200 mt-1">
                        <MathText text={f.desc} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="no-print flex items-center justify-center gap-3 pb-2">
                <button
                  onClick={handlePrintCertificate}
                  className="pixel-btn-yellow py-3 px-6 rounded-xl text-base sm:text-lg font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  <Printer className="w-5 h-5" />
                  <span>탈출 인증서 및 정리 노트 인쇄</span>
                </button>
              </div>
            </div>
          </div>
          <PixelGrassGround />
        </div>
      )}
    </div>
  );
};
