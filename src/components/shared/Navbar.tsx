import React from 'react';
import { PixelCoin } from './PixelArcadeAssets';

interface NavbarProps {
  currentView: 'home' | 'student-entry' | 'mission' | 'vault' | 'teacher-dashboard' | 'teacher-explanation';
  onNavigate: (view: 'home' | 'student-entry' | 'teacher-dashboard') => void;
}

export const Navbar: React.FC<NavbarProps> = ({
  currentView,
  onNavigate
}) => {
  return (
    <header className="sticky top-0 z-40 bg-[#1b1829] border-b-[3px] border-[#fde047] px-4 sm:px-8 py-2.5 shadow-[0_3px_0_#14111d]">
      <div className="max-w-7xl mx-auto flex items-center justify-between gap-8">
        {/* Zone 1: Brand wordmark */}
        <button
          onClick={() => onNavigate('home')}
          className="text-2xl sm:text-3xl font-retro tracking-tight text-[#fde047] whitespace-nowrap shrink-0 flex items-center gap-2.5 cursor-pointer drop-shadow-[2px_2px_0_#14111d]"
        >
          <PixelCoin className="w-7 h-7 shrink-0" />
          <span>MATH ESCAPE</span>
        </button>

        {/* Zone 2: Navigation Links (crisp, single-line) */}
        <nav className="hidden md:flex items-center gap-8 text-base sm:text-lg font-extrabold text-white">
          <button
            onClick={() => onNavigate('home')}
            className={`hover:text-[#fde047] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              currentView === 'home' ? 'text-[#fde047] border-b-2 border-[#fde047]' : ''
            }`}
          >
            서비스 소개
          </button>
          <button
            onClick={() => onNavigate('student-entry')}
            className={`hover:text-[#fde047] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              currentView === 'student-entry' || currentView === 'mission' || currentView === 'vault'
                ? 'text-[#fde047] border-b-2 border-[#fde047]'
                : ''
            }`}
          >
            미션 참여하기
          </button>
          <button
            onClick={() => onNavigate('teacher-dashboard')}
            className={`hover:text-[#fde047] transition-colors whitespace-nowrap shrink-0 cursor-pointer pb-0.5 ${
              currentView === 'teacher-dashboard' || currentView === 'teacher-explanation'
                ? 'text-[#fde047] border-b-2 border-[#fde047]'
                : ''
            }`}
          >
            교사용 관리센터
          </button>
        </nav>

        {/* Zone 3: Primary Action */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            onClick={() => onNavigate('student-entry')}
            className="pixel-btn-red px-5 py-1.5 rounded-lg text-base sm:text-lg font-retro whitespace-nowrap shrink-0 cursor-pointer"
          >
            START
          </button>
        </div>
      </div>
    </header>
  );
};
