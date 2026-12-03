import React, { useState } from 'react';
import { LogIn, Users, Key, Shield } from 'lucide-react';
import { EscapeRoom } from '../../types';
import { sounds } from '../../utils/soundEffects';
import {
  PixelCoin,
  PixelHeart,
  PixelHealthBar,
  PixelGrassGround
} from '../shared/PixelArcadeAssets';

interface StudentEntryProps {
  escapeRoom: EscapeRoom;
  initialMissionOrder?: number;
  onJoinGame: (teamName: string, targetMissionOrder?: number) => void;
}

export const StudentEntry: React.FC<StudentEntryProps> = ({
  escapeRoom,
  initialMissionOrder,
  onJoinGame
}) => {
  const [teamName, setTeamName] = useState('');
  const [enteredCode, setEnteredCode] = useState(escapeRoom.code);
  const [error, setError] = useState<string | null>(null);

  const teamSuggestions = [
    '오일러 수사대',
    '가우스 탐정단',
    '피타고라스 특공대',
    '데카르트 에이전트',
    '페르마 조사반',
    '파이 수호대'
  ];

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    sounds.playClick();
    if (!teamName.trim()) {
      setError('우리 모둠의 이름을 입력하거나 아래 추천 이름을 선택해 주세요.');
      return;
    }
    if (!enteredCode.trim()) {
      setError('게임 코드를 입력해 주세요.');
      return;
    }
    setError(null);
    onJoinGame(teamName.trim(), initialMissionOrder);
  };

  return (
    <div className="w-full max-w-7xl mx-auto h-[calc(100vh-124px)] min-h-[590px] max-h-[820px] flex flex-col arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] overflow-hidden animate-in fade-in duration-300 select-none relative">
      {/* TOP ARCADE HUD BAR */}
      <div className="bg-[#1b1829]/95 px-4 sm:px-6 py-2.5 border-b-[2px] border-[#4c4668] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <PixelCoin className="w-6 h-6 shrink-0" />
          <PixelHealthBar percent={100} label="PLAYER LOGIN" />
        </div>

        <div className="flex items-center gap-2 text-sm sm:text-base font-extrabold text-[#fde047] bg-[#2f2b42] px-3.5 py-1 rounded border-2 border-[#4c4668]">
          <span>STAGE CODE:</span>
          <span className="text-white">{escapeRoom.code}</span>
        </div>
      </div>

      {/* MAIN SLIDE COCKPIT (2-COLUMN ARCADE LAYOUT) */}
      <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-0 overflow-hidden divide-y md:divide-y-0 md:divide-x-2 divide-[#4c4668]">
        {/* LEFT COLUMN: Mission Briefing */}
        <div className="md:col-span-6 p-5 sm:p-7 flex flex-col justify-between overflow-y-auto bg-[#262335]/70">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded bg-[#2f2b42] border-2 border-[#60a5fa] text-[#93c5fd] text-sm font-extrabold mb-3">
              <Shield className="w-4 h-4 text-[#60a5fa]" />
              <span>MISSION BRIEFING</span>
            </div>

            <h1 className="pixel-hero-title text-3xl sm:text-5xl leading-tight mb-3">
              {escapeRoom.title}
            </h1>

            <p className="text-base sm:text-lg text-slate-100 leading-relaxed mb-5 font-semibold">
              {escapeRoom.description}
            </p>

            {/* 3 Step Mission Overview Cards */}
            <div className="space-y-3">
              <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4 flex items-center gap-3.5">
                <span className="w-9 h-9 rounded-lg bg-[#2f2b42] border-2 border-[#60a5fa] text-[#93c5fd] font-extrabold flex items-center justify-center text-lg shrink-0">
                  1
                </span>
                <div>
                  <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047]">중심과 직선 사이의 거리 d 구하기</h4>
                  <p className="text-sm sm:text-base text-slate-100">점과 직선 사이의 거리 공식을 통한 d = |k|/√5 도출</p>
                </div>
              </div>

              <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4 flex items-center gap-3.5">
                <span className="w-9 h-9 rounded-lg bg-[#2f2b42] border-2 border-[#c084fc] text-[#d8b4fe] font-extrabold flex items-center justify-center text-lg shrink-0">
                  2
                </span>
                <div>
                  <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047]">d와 반지름 r의 대소 관계 비교</h4>
                  <p className="text-sm sm:text-base text-slate-100">접할 때 중심거리 d와 반지름 r의 길이가 같음(d = r)을 증명</p>
                </div>
              </div>

              <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4 flex items-center gap-3.5">
                <span className="w-9 h-9 rounded-lg bg-[#2f2b42] border-2 border-[#4ade80] text-[#4ade80] font-extrabold flex items-center justify-center text-lg shrink-0">
                  3
                </span>
                <div>
                  <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047]">접할 때의 직선 절편 k값 계산</h4>
                  <p className="text-sm sm:text-base text-slate-100">d = r 조건을 바탕으로 k = ±√10 도출 및 금고 암호 해독</p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-3 flex items-center gap-2 text-sm sm:text-base font-bold text-[#bfdbfe]">
            <PixelHeart className="w-4 h-4 shrink-0" />
            <span>모둠원들과 함께 기하 실험실을 조작하며 단계별 암호를 찾아보세요.</span>
          </div>
        </div>

        {/* RIGHT COLUMN: Team Login Form */}
        <div className="md:col-span-6 p-5 sm:p-8 flex flex-col justify-between bg-[#1b1829]/90 overflow-y-auto">
          <div className="max-w-md w-full mx-auto my-auto">
            <div className="mb-5">
              <div className="w-12 h-12 rounded-xl bg-[#2f2b42] border-2 border-[#fde047] flex items-center justify-center mb-3 text-[#fde047]">
                <Users className="w-6 h-6" />
              </div>
              <h2 className="text-3xl sm:text-4xl font-extrabold text-[#fde047] tracking-tight">
                우리 모둠 등록하기
              </h2>
              <p className="text-base text-slate-100 mt-1.5 font-medium">
                모둠 이름을 입력하면 즉시 STAGE 01 미션이 열립니다.
              </p>
            </div>

            <form onSubmit={handleStart} className="space-y-4">
              <div>
                <label className="block text-base sm:text-lg font-extrabold text-white mb-1.5 flex items-center gap-2">
                  <Users className="w-5 h-5 text-[#60a5fa]" />
                  모둠 이름 (또는 참가자 이름)
                </label>
                <input
                  type="text"
                  placeholder="예: 오일러 탐정단, 1모둠"
                  value={teamName}
                  onChange={e => {
                    setTeamName(e.target.value);
                    setError(null);
                  }}
                  className="w-full bg-[#262335] border-2 border-[#4c4668] focus:border-[#fde047] rounded-xl px-4 py-3 text-lg sm:text-xl text-white placeholder:text-slate-400 outline-none transition-all font-bold"
                  autoFocus
                />

                {/* Quick Pick Team Names */}
                <div className="flex flex-wrap items-center gap-1.5 mt-3">
                  <span className="text-sm text-slate-200 font-bold">추천 모둠명:</span>
                  {teamSuggestions.map(name => (
                    <button
                      key={name}
                      type="button"
                      onClick={() => {
                        setTeamName(name);
                        setError(null);
                        sounds.playClick();
                      }}
                      className={`text-sm px-3 py-1 rounded border-2 font-bold transition-all cursor-pointer ${
                        teamName === name
                          ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
                          : 'bg-[#2f2b42] text-white border-[#4c4668] hover:border-[#fde047]'
                      }`}
                    >
                      {name}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-base sm:text-lg font-extrabold text-white mb-1.5 flex items-center gap-2">
                  <Key className="w-5 h-5 text-[#c084fc]" />
                  게임 접속 코드
                </label>
                <input
                  type="text"
                  placeholder="예: MATH-LINE-202"
                  value={enteredCode}
                  onChange={e => setEnteredCode(e.target.value)}
                  className="w-full bg-[#262335] border-2 border-[#4c4668] focus:border-[#fde047] rounded-xl px-4 py-3 text-lg font-mono font-bold text-[#fde047] placeholder:text-slate-400 outline-none transition-all"
                />
              </div>

              {error && (
                <div className="p-3 rounded-xl bg-rose-950/90 border-2 border-rose-500 text-sm sm:text-base text-rose-100 font-bold">
                  {error}
                </div>
              )}

              <button
                type="submit"
                className="w-full pixel-btn-red py-4 px-6 rounded-xl font-extrabold text-xl sm:text-2xl flex items-center justify-center gap-2.5 cursor-pointer"
              >
                <LogIn className="w-6 h-6" />
                <span>START · 1단계 미션 입장</span>
              </button>
            </form>
          </div>
        </div>
      </div>

      <PixelGrassGround />
    </div>
  );
};
