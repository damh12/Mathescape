import React, { useState } from 'react';
import {
  Compass,
  ArrowRight,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Lock,
  Ruler,
  Layers
} from 'lucide-react';
import { EscapeRoom } from '../../types';
import { sounds } from '../../utils/soundEffects';
import {
  PixelCoin,
  PixelHeart,
  PixelHealthBar,
  PixelGirlSprite,
  PixelBoySprite,
  PixelGrassGround
} from '../shared/PixelArcadeAssets';

interface LandingHeroProps {
  escapeRoom: EscapeRoom;
  onStartStudent: () => void;
  onStartTeacher: () => void;
  onExploreSample: () => void;
}

export const LandingHero: React.FC<LandingHeroProps> = ({
  escapeRoom,
  onStartStudent,
  onStartTeacher,
  onExploreSample
}) => {
  const [activeSlide, setActiveSlide] = useState<1 | 2 | 3>(1);

  const [touchStartX, setTouchStartX] = useState<number | null>(null);
  const [touchStartY, setTouchStartY] = useState<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    const target = e.target as HTMLElement;
    if (target.tagName === 'BUTTON' || target.closest('button')) return;
    setTouchStartX(e.touches[0].clientX);
    setTouchStartY(e.touches[0].clientY);
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX === null || touchStartY === null) return;
    const deltaX = e.changedTouches[0].clientX - touchStartX;
    const deltaY = e.changedTouches[0].clientY - touchStartY;

    if (Math.abs(deltaX) > 60 && Math.abs(deltaX) > Math.abs(deltaY) * 1.3) {
      if (deltaX < 0 && activeSlide < 3) {
        sounds.playClick();
        setActiveSlide(prev => (prev + 1) as 1 | 2 | 3);
      } else if (deltaX > 0 && activeSlide > 1) {
        sounds.playClick();
        setActiveSlide(prev => (prev - 1) as 1 | 2 | 3);
      }
    }
    setTouchStartX(null);
    setTouchStartY(null);
  };

  const goToSlide = (slideNum: 1 | 2 | 3) => {
    sounds.playClick();
    setActiveSlide(slideNum);
  };

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="w-full max-w-7xl mx-auto h-[calc(100vh-124px)] min-h-[590px] max-h-[820px] flex flex-col arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] overflow-hidden animate-in fade-in duration-300 select-none relative"
    >
      {/* TOP ARCADE HUD & SLIDE NAVIGATOR */}
      <div className="bg-[#1b1829]/95 px-4 sm:px-6 py-2.5 border-b-[2px] border-[#4c4668] flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3">
          <PixelCoin className="w-6 h-6 shrink-0" />
          <PixelHealthBar percent={100} label="READY" />
        </div>

        {/* Slide Selector Buttons */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => activeSlide > 1 && goToSlide((activeSlide - 1) as 1 | 2 | 3)}
            disabled={activeSlide === 1}
            className="p-1 text-slate-400 hover:text-[#fde047] disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-white/10 transition-colors cursor-pointer"
            title="이전 슬라이드"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-1.5">
            {[
              { id: 1, label: '1. 메인 시작' },
              { id: 2, label: '2. 주요 기능' },
              { id: 3, label: '3. 수업 흐름' }
            ].map(s => {
              const isActive = activeSlide === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => goToSlide(s.id as 1 | 2 | 3)}
                  className={`px-3.5 py-1.5 rounded border-2 text-sm sm:text-base font-extrabold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'bg-[#fde047] text-[#14111d] border-[#14111d] shadow-[2px_2px_0_#14111d]'
                      : 'bg-[#2f2b42] text-white border-[#4c4668] hover:border-[#fde047]'
                  }`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>

          <button
            onClick={() => activeSlide < 3 && goToSlide((activeSlide + 1) as 1 | 2 | 3)}
            disabled={activeSlide === 3}
            className="p-1 text-slate-400 hover:text-[#fde047] disabled:opacity-30 disabled:cursor-not-allowed rounded hover:bg-white/10 transition-colors cursor-pointer"
            title="다음 슬라이드"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Quick Mission Jump */}
        <div className="hidden sm:flex items-center gap-2">
          <button
            onClick={onExploreSample}
            className="px-3.5 py-1.5 bg-[#2f2b42] hover:bg-[#3e3857] text-[#fde047] border-2 border-[#fde047] rounded text-sm font-extrabold transition-colors flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>미션 바로보기</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* SLIDE CONTENT VIEWPORT */}
      <div className="flex-1 overflow-hidden flex flex-col justify-between relative">
        {/* SLIDE 1: RETRO PIXEL ARCADE TITLE SCREEN */}
        {activeSlide === 1 && (
          <div className="flex-1 flex flex-col justify-between pt-3 sm:pt-4 animate-in fade-in zoom-in-95 duration-200">
            {/* Hero Title Block */}
            <div className="text-center px-4 my-auto flex flex-col items-center">
              <div className="text-sm sm:text-lg font-mono font-extrabold text-[#bfdbfe] tracking-widest mb-2 bg-[#1b1829]/85 px-4 py-1 rounded-lg border border-[#4c4668]">
                STAGE CODE · {escapeRoom.code} · {escapeRoom.missions.length} MISSIONS
              </div>

              <h1 className="pixel-hero-retro text-6xl sm:text-8xl lg:text-[96px] leading-none tracking-wider mb-2">
                MATH ESCAPE
              </h1>

              <h2 className="pixel-hero-retro text-4xl sm:text-6xl lg:text-[72px] leading-tight tracking-wide mb-4">
                수학의 비밀을 풀어라!
              </h2>

              <div className="flex items-center justify-center gap-3.5 mb-6">
                <PixelHeart className="w-7 h-7 sm:w-8 sm:h-8" />
                <span className="pixel-subtitle-outline text-2xl sm:text-4xl tracking-tight">
                  {escapeRoom.title}
                </span>
                <PixelHeart className="w-7 h-7 sm:w-8 sm:h-8" />
              </div>

              {/* Primary Red Pixel START CTA + Secondary Teacher Button */}
              <div className="flex flex-col sm:flex-row items-center justify-center gap-4 w-full max-w-2xl">
                <button
                  onClick={onStartStudent}
                  className="w-[266px] pixel-btn-red py-4 px-6 rounded-xl font-retro text-2xl sm:text-3xl tracking-widest flex items-center justify-center gap-2.5 cursor-pointer"
                >
                  <span>START</span>
                  <ArrowRight className="w-6 h-6" />
                </button>

                <button
                  onClick={onStartTeacher}
                  className="pixel-btn-yellow py-4 px-7 rounded-xl font-extrabold text-xl sm:text-2xl flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <Compass className="w-6 h-6" />
                  <span>교사용 관리센터</span>
                </button>
              </div>
            </div>

            {/* Bottom Pixel Characters standing on Pixel Grass Ground */}
            <div className="w-full shrink-0">
              <div className="max-w-5xl mx-auto px-6 sm:px-14 flex items-end justify-between -mb-[2px]">
                <PixelGirlSprite className="w-16 h-18 sm:w-20 sm:h-22 drop-shadow-[2px_2px_0_#14111d]" />
                <div className="hidden sm:block text-base sm:text-lg font-extrabold text-white pb-3 text-center drop-shadow-[0_2px_0_#14111d]">
                  점과 직선 사이의 거리 d를 조작해 3단계 암호를 해독하세요!
                </div>
                <PixelBoySprite className="w-16 h-18 sm:w-20 sm:h-22 drop-shadow-[2px_2px_0_#14111d]" />
              </div>
              <PixelGrassGround />
            </div>
          </div>
        )}

        {/* SLIDE 2: 4 CORE FEATURES */}
        {activeSlide === 2 && (
          <div className="flex-1 flex flex-col justify-between pt-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 sm:px-10 flex-1 flex flex-col justify-between pb-3">
              <div className="text-center">
                <span className="text-sm sm:text-base font-mono font-extrabold text-[#93c5fd] tracking-widest">
                  GAME FEATURES
                </span>
                <h2 className="pixel-hero-title text-3xl sm:text-5xl mt-1 mb-1">
                  서비스 주요 기능 4가지
                </h2>
                <p className="text-base sm:text-lg text-slate-100 font-bold">
                  수학 교실을 아케이드 방탈출 탐구실로 바꾸는 핵심 시스템입니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-5xl mx-auto w-full my-auto">
                <div className="bg-[#1b1829] border-2 border-[#4c4668] hover:border-[#fde047] rounded-xl p-5 flex items-start gap-4 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-[#2f2b42] border-2 border-[#60a5fa] flex items-center justify-center text-[#60a5fa] shrink-0">
                    <Layers className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047] mb-1">1. 순차적 슬라이드 방탈출</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      앞선 미션을 올바르게 증명해야 다음 탐구 스테이지가 열립니다.
                    </p>
                  </div>
                </div>

                <div className="bg-[#1b1829] border-2 border-[#4c4668] hover:border-[#fde047] rounded-xl p-5 flex items-start gap-4 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-[#2f2b42] border-2 border-[#c084fc] flex items-center justify-center text-[#c084fc] shrink-0">
                    <Ruler className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047] mb-1">2. 접선 생성 &amp; 수선 d 조작</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      접선 버튼을 눌러 선을 그린 뒤 중심거리 d를 움직이며 교점 변화를 확인합니다.
                    </p>
                  </div>
                </div>

                <div className="bg-[#1b1829] border-2 border-[#4c4668] hover:border-[#fde047] rounded-xl p-5 flex items-start gap-4 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-[#2f2b42] border-2 border-[#4ade80] flex items-center justify-center text-[#4ade80] shrink-0">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047] mb-1">3. 풀이과정 그림판 교사 제출</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      문제 아래 그림판에 손글씨 풀이를 작성하면 교사용 관리센터에 실시간 제출됩니다.
                    </p>
                  </div>
                </div>

                <div className="bg-[#1b1829] border-2 border-[#4c4668] hover:border-[#fde047] rounded-xl p-5 flex items-start gap-4 transition-colors">
                  <div className="w-12 h-12 rounded-lg bg-[#2f2b42] border-2 border-[#fde047] flex items-center justify-center text-[#fde047] shrink-0">
                    <Lock className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="text-lg sm:text-xl font-extrabold text-[#fde047] mb-1">4. 최종 마스터 볼트</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      모든 단서 KEY를 모아 최종 금고를 해독하면 개념 정리 노트와 인증서가 열립니다.
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <button
                  onClick={() => goToSlide(3)}
                  className="pixel-btn-yellow px-7 py-3 rounded-lg text-base sm:text-lg font-extrabold flex items-center gap-2 cursor-pointer"
                >
                  <span>3단계 수업 흐름 보기</span>
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            </div>
            <PixelGrassGround />
          </div>
        )}

        {/* SLIDE 3: 3-STEP LESSON WORKFLOW */}
        {activeSlide === 3 && (
          <div className="flex-1 flex flex-col justify-between pt-3 animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 sm:px-10 flex-1 flex flex-col justify-between pb-3">
              <div className="text-center">
                <span className="text-sm sm:text-base font-mono font-extrabold text-[#4ade80] tracking-widest">
                  STAGE FLOW
                </span>
                <h2 className="pixel-hero-title text-3xl sm:text-5xl mt-1 mb-1">
                  원과 직선 3단계 탐구 흐름
                </h2>
                <p className="text-base sm:text-lg text-slate-100 font-bold">
                  중심거리 d와 반지름 r의 대소 비교를 통해 접선 조건을 정복합니다.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 max-w-5xl mx-auto w-full my-auto">
                <div className="bg-[#1b1829] border-2 border-[#60a5fa] rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-sm font-mono font-extrabold text-[#93c5fd] inline-block mb-1.5">
                      STAGE 01
                    </span>
                    <h4 className="text-xl font-extrabold text-[#fde047] mb-1.5">중심거리 d 구하기</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      점과 직선 사이의 거리 공식으로 중심 (0,0)과 직선 사이의 거리를 도출합니다.
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#4c4668] font-mono text-lg text-[#93c5fd] font-extrabold">
                    d = |k| / √5
                  </div>
                </div>

                <div className="bg-[#1b1829] border-2 border-[#c084fc] rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-sm font-mono font-extrabold text-[#d8b4fe] inline-block mb-1.5">
                      STAGE 02
                    </span>
                    <h4 className="text-xl font-extrabold text-[#fde047] mb-1.5">d와 반지름 r 비교</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      직선이 원에 접할 때 수선 거리 d와 반지름 r의 길이가 같음(d = r)을 확인합니다.
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#4c4668] font-mono text-lg text-[#d8b4fe] font-extrabold">
                    d = r (접선, 교점 1개)
                  </div>
                </div>

                <div className="bg-[#1b1829] border-2 border-[#fde047] rounded-xl p-5 flex flex-col justify-between">
                  <div>
                    <span className="text-sm font-mono font-extrabold text-[#fde047] inline-block mb-1.5">
                      STAGE 03
                    </span>
                    <h4 className="text-xl font-extrabold text-[#fde047] mb-1.5">접할 때의 k값 도출</h4>
                    <p className="text-base text-slate-100 leading-relaxed font-medium">
                      d = r 관계식을 통해 접할 때의 직선 절편 k = ±√10 을 계산하여 금고를 해독합니다.
                    </p>
                  </div>
                  <div className="mt-3 pt-2.5 border-t border-[#4c4668] font-mono text-lg text-[#fde047] font-extrabold">
                    k = ±√10 (약 ±3.16)
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-center gap-3">
                <button
                  onClick={onStartStudent}
                  className="pixel-btn-red py-3.5 px-9 rounded-xl font-extrabold text-xl sm:text-2xl flex items-center gap-2.5 cursor-pointer"
                >
                  <span>START · 3단계 미션 시작</span>
                  <ArrowRight className="w-6 h-6" />
                </button>
              </div>
            </div>
            <PixelGrassGround />
          </div>
        )}
      </div>
    </div>
  );
};
