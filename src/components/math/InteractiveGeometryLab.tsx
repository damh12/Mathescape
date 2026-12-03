import React, { useState, useEffect } from 'react';
import { Maximize2, Minimize2, RotateCcw, Compass, ExternalLink, HelpCircle, Ruler, Sliders, Sparkles } from 'lucide-react';
import { InteractiveToolType } from '../../types';
import { MathText } from '../shared/MathText';
import { sounds } from '../../utils/soundEffects';

interface InteractiveGeometryLabProps {
  toolType: InteractiveToolType;
  defaultConfig?: {
    circleRadius?: number;
    circleCenter?: [number, number];
    pointP?: [number, number];
    lineSlope?: number;
    secondaryCircle?: {
      center: [number, number];
      radius: number;
    };
  };
  missionId?: string;
}

export const InteractiveGeometryLab: React.FC<InteractiveGeometryLabProps> = ({
  missionId = 'mission-1'
}) => {
  const [activeTab, setActiveTab] = useState<'interactive' | 'geogebra'>('interactive');
  const [isExpanded, setIsExpanded] = useState(false);

  // 원 x² + y² = 2 (반지름 r = √2 ≈ 1.41)
  const radius = Math.SQRT2;
  const slopeM = 2;

  // 처음 문제 진입 시 접선/직선이 없는 상태에서 시작 -> '접선 그리기' 버튼 클릭 후 탐구 활성화
  const [isTangentCreated, setIsTangentCreated] = useState<boolean>(false);

  const [controlMode, setControlMode] = useState<'distance' | 'intercept'>(
    missionId === 'mission-3' ? 'intercept' : 'distance'
  );

  const [distParam, setDistParam] = useState<number>(1.41);
  const [kParam, setKParam] = useState<number>(Math.sqrt(10));

  useEffect(() => {
    setIsTangentCreated(false);
    if (missionId === 'mission-1') {
      setControlMode('distance');
      setDistParam(1.41);
    } else if (missionId === 'mission-2') {
      setControlMode('distance');
      setDistParam(1.41);
    } else {
      setControlMode('intercept');
      setKParam(Math.sqrt(10));
    }
  }, [missionId]);

  const currentD = controlMode === 'distance' ? distParam : Math.abs(kParam) / Math.sqrt(5);
  const currentK = controlMode === 'distance' ? distParam * Math.sqrt(5) : kParam;

  const footX = (-2 * currentK) / 5;
  const footY = currentK / 5;

  const width = 540;
  const height = 380;
  const scale = 44;
  const originX = width / 2;
  const originY = height / 2;

  const toSvgX = (x: number) => originX + x * scale;
  const toSvgY = (y: number) => originY - y * scale;

  const diff = Math.abs(currentD - radius);
  const isTangent = diff < 0.08;

  let relationStatus: 'two_points' | 'one_point' | 'no_points' = 'no_points';
  let intersectionPoints: { x: number; y: number }[] = [];

  if (isTangent) {
    relationStatus = 'one_point';
    intersectionPoints = [{ x: footX, y: footY }];
  } else if (currentD < radius) {
    relationStatus = 'two_points';
    const chordHalf = Math.sqrt(radius * radius - currentD * currentD);
    const dirX = 1 / Math.sqrt(5);
    const dirY = 2 / Math.sqrt(5);
    intersectionPoints = [
      { x: footX - chordHalf * dirX, y: footY - chordHalf * dirY },
      { x: footX + chordHalf * dirX, y: footY + chordHalf * dirY }
    ];
  } else {
    relationStatus = 'no_points';
    intersectionPoints = [];
  }

  const handleCreateTangent = () => {
    sounds.playCorrect();
    setDistParam(1.41);
    setKParam(Math.sqrt(10));
    setIsTangentCreated(true);
  };

  const handleReset = () => {
    sounds.playClick();
    setIsTangentCreated(false);
    setDistParam(1.41);
    setKParam(Math.sqrt(10));
  };

  return (
    <div
      className={`bg-[#1b1829] border-2 border-[#4c4668] rounded-xl overflow-hidden transition-all duration-300 h-full flex flex-col ${
        isExpanded ? 'fixed inset-4 z-50 p-3 shadow-2xl border-[#fde047]' : ''
      }`}
    >
      {/* Header Bar - Arcade Dark Frame */}
      <div className="flex items-center justify-between px-3.5 py-2 bg-[#262335] border-b-2 border-[#4c4668] shrink-0">
        <div className="flex items-center gap-2">
          <Compass className="w-5 h-5 text-[#fde047]" />
          <span className="font-extrabold text-base sm:text-lg text-[#fde047] whitespace-nowrap">
            원과 직선 기하 실험실
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {missionId !== 'mission-1' && isTangentCreated && (
            <div className="flex items-center p-0.5 bg-[#14111d] border border-[#4c4668] rounded-lg text-xs sm:text-sm">
              <button
                onClick={() => setControlMode('distance')}
                className={`px-2.5 py-1 font-extrabold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  controlMode === 'distance'
                    ? 'bg-[#fde047] text-[#14111d]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                거리 d 조작
              </button>
              <button
                onClick={() => setControlMode('intercept')}
                className={`px-2.5 py-1 font-extrabold rounded transition-colors cursor-pointer whitespace-nowrap ${
                  controlMode === 'intercept'
                    ? 'bg-[#fde047] text-[#14111d]'
                    : 'text-slate-200 hover:text-white'
                }`}
              >
                절편 k 조작
              </button>
            </div>
          )}

          <div className="flex items-center p-0.5 bg-[#14111d] border border-[#4c4668] rounded-lg text-xs sm:text-sm">
            <button
              onClick={() => setActiveTab('interactive')}
              className={`px-2.5 py-1 font-extrabold rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'interactive'
                  ? 'bg-[#3b82f6] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              내장 도구
            </button>
            <button
              onClick={() => setActiveTab('geogebra')}
              className={`px-2.5 py-1 font-extrabold rounded transition-colors cursor-pointer whitespace-nowrap ${
                activeTab === 'geogebra'
                  ? 'bg-[#8b5cf6] text-white'
                  : 'text-slate-200 hover:text-white'
              }`}
            >
              GeoGebra
            </button>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 text-slate-200 hover:text-[#fde047] hover:bg-[#2f2b42] rounded-lg transition-colors ml-0.5 cursor-pointer"
            title={isExpanded ? '축소' : '전체화면'}
          >
            {isExpanded ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {activeTab === 'interactive' ? (
        <div className="p-2.5 sm:p-3 flex-1 flex flex-col justify-between gap-2.5 overflow-hidden bg-[#1b1829]">
          {/* Visual Canvas - Crisp White Coordinate Board inside Arcade Frame */}
          <div className="flex-1 flex items-center justify-center min-h-[220px] max-h-[450px] w-full">
            <div className="relative w-full h-full max-w-[560px] bg-white rounded-lg border-2 border-[#14111d] overflow-hidden shadow-[0_3px_0_#14111d] flex items-center justify-center">
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full select-none cursor-crosshair">
                <defs>
                  <pattern id="light-grid" width={scale} height={scale} patternUnits="userSpaceOnUse">
                    <path d={`M ${scale} 0 L 0 0 0 ${scale}`} fill="none" stroke="#f1f5f9" strokeWidth="1.2" />
                  </pattern>
                </defs>

                <rect width={width} height={height} fill="url(#light-grid)" />

                <line x1="0" y1={originY} x2={width} y2={originY} stroke="#94a3b8" strokeWidth="1.8" />
                <line x1={originX} y1="0" x2={originX} y2={height} stroke="#94a3b8" strokeWidth="1.8" />

                <text x={width - 18} y={originY - 8} fontSize="15" fill="#475569" className="font-mono font-bold">
                  x
                </text>
                <text x={originX + 10} y={20} fontSize="15" fill="#475569" className="font-mono font-bold">
                  y
                </text>

                {[-5, -4, -3, -2, -1, 1, 2, 3, 4, 5].map(val => (
                  <g key={`tick-x-${val}`}>
                    <line x1={toSvgX(val)} y1={originY - 4} x2={toSvgX(val)} y2={originY + 4} stroke="#94a3b8" strokeWidth="1.5" />
                    <text x={toSvgX(val)} y={originY + 18} fontSize="13" fill="#475569" textAnchor="middle" className="font-mono font-bold">
                      {val}
                    </text>
                  </g>
                ))}
                {[-4, -3, -2, -1, 1, 2, 3, 4].map(val => (
                  <g key={`tick-y-${val}`}>
                    <line x1={originX - 4} y1={toSvgY(val)} x2={originX + 4} y2={toSvgY(val)} stroke="#94a3b8" strokeWidth="1.5" />
                    <text x={originX - 10} y={toSvgY(val) + 5} fontSize="13" fill="#475569" textAnchor="end" className="font-mono font-bold">
                      {val}
                    </text>
                  </g>
                ))}

                <circle cx={toSvgX(0)} cy={toSvgY(0)} r="5" fill="#2563eb" />
                <text x={toSvgX(0) + 8} y={toSvgY(0) + 18} fontSize="14" fill="#1e40af" className="font-extrabold">
                  O(0,0)
                </text>

                <circle
                  cx={toSvgX(0)}
                  cy={toSvgY(0)}
                  r={radius * scale}
                  fill="rgba(14, 165, 233, 0.08)"
                  stroke="#0284c7"
                  strokeWidth="3.2"
                />

                <line
                  x1={toSvgX(0)}
                  y1={toSvgY(0)}
                  x2={toSvgX(radius * Math.cos(-Math.PI / 4))}
                  y2={toSvgY(radius * Math.sin(-Math.PI / 4))}
                  stroke="#0284c7"
                  strokeWidth="2.2"
                  strokeDasharray="4 3"
                />
                <text
                  x={toSvgX(radius * 0.45) + 4}
                  y={toSvgY(-radius * 0.45) - 4}
                  fontSize="14"
                  fill="#0369a1"
                  className="font-extrabold font-mono"
                >
                  반지름 r = √2 (≈1.41)
                </text>

                {isTangentCreated && (
                  <>
                    {currentD > 0.05 && (
                      <g>
                        <line
                          x1={toSvgX(0)}
                          y1={toSvgY(0)}
                          x2={toSvgX(footX)}
                          y2={toSvgY(footY)}
                          stroke="#7c3aed"
                          strokeWidth="3.5"
                        />
                        <circle cx={toSvgX(footX)} cy={toSvgY(footY)} r="5.5" fill="#7c3aed" />

                        <rect
                          x={toSvgX(footX / 2) - 48}
                          y={toSvgY(footY / 2) - 24}
                          width="96"
                          height="24"
                          rx="4"
                          fill="#ffffff"
                          stroke="#c4b5fd"
                          strokeWidth="1.2"
                        />
                        <text
                          x={toSvgX(footX / 2)}
                          y={toSvgY(footY / 2) - 7}
                          fontSize="13.5"
                          fill="#6d28d9"
                          textAnchor="middle"
                          className="font-extrabold font-mono"
                        >
                          거리 d = {currentD.toFixed(2)}
                        </text>
                      </g>
                    )}

                    {(() => {
                      const xLeft = -6;
                      const yLeft = slopeM * xLeft + currentK;
                      const xRight = 6;
                      const yRight = slopeM * xRight + currentK;
                      const strokeColor =
                        relationStatus === 'one_point'
                          ? '#d97706'
                          : relationStatus === 'two_points'
                          ? '#16a34a'
                          : '#e11d48';
                      return (
                        <line
                          x1={toSvgX(xLeft)}
                          y1={toSvgY(yLeft)}
                          x2={toSvgX(xRight)}
                          y2={toSvgY(yRight)}
                          stroke={strokeColor}
                          strokeWidth="3.5"
                        />
                      );
                    })()}

                    {intersectionPoints.map((pt, idx) => (
                      <g key={idx}>
                        <circle
                          cx={toSvgX(pt.x)}
                          cy={toSvgY(pt.y)}
                          r="7"
                          fill={relationStatus === 'one_point' ? '#d97706' : '#16a34a'}
                          stroke="#ffffff"
                          strokeWidth="2.5"
                        />
                        <rect
                          x={toSvgX(pt.x) + 8}
                          y={toSvgY(pt.y) - 19}
                          width="58"
                          height="22"
                          rx="4"
                          fill="#ffffff"
                          stroke="#cbd5e1"
                          strokeWidth="1.2"
                        />
                        <text
                          x={toSvgX(pt.x) + 37}
                          y={toSvgY(pt.y) - 4}
                          fontSize="13"
                          fill="#0f172a"
                          textAnchor="middle"
                          className="font-extrabold"
                        >
                          {relationStatus === 'one_point' ? '접점' : `교점 ${idx + 1}`}
                        </text>
                      </g>
                    ))}
                  </>
                )}
              </svg>

              {/* Status Comparison Strip */}
              <div className="absolute bottom-2 left-2 right-2 px-3.5 py-2 rounded-lg bg-[#1b1829]/95 text-sm sm:text-base font-mono border-2 border-[#4c4668] shadow-md flex items-center justify-between text-white">
                {!isTangentCreated ? (
                  <>
                    <div className="flex items-center gap-2 text-[#93c5fd] font-bold text-sm sm:text-base">
                      <MathText text={"원 $x^2 + y^2 = 2$ (반지름 $r = \\sqrt{2} \\approx 1.41$)"} />
                    </div>
                    <span className="font-extrabold px-2.5 py-0.5 rounded text-xs sm:text-sm bg-[#fde047] text-[#14111d]">
                      접선 버튼 클릭!
                    </span>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2.5">
                      <span className="text-[#d8b4fe] font-extrabold text-sm sm:text-base">
                        <MathText text={missionId === 'mission-1' ? `$d = \\frac{|k|}{\\sqrt{5}}$ (${currentD.toFixed(2)})` : `$d = ${currentD.toFixed(2)}$`} />
                      </span>
                      <span className="text-slate-300">vs</span>
                      <span className="text-[#93c5fd] font-extrabold text-sm sm:text-base">
                        <MathText text={"$r = \\sqrt{2} \\approx 1.41$"} />
                      </span>
                    </div>

                    <span
                      className={`font-extrabold px-2.5 py-0.5 rounded text-xs sm:text-sm border ${
                        relationStatus === 'two_points'
                          ? 'bg-emerald-950 text-emerald-200 border-emerald-500'
                          : relationStatus === 'one_point'
                          ? 'bg-amber-950 text-[#fde047] border-[#fde047]'
                          : 'bg-rose-950 text-rose-200 border-rose-500'
                      }`}
                    >
                      {relationStatus === 'two_points' && <MathText text={"$d < r$ (서로 다른 두 점)"} />}
                      {relationStatus === 'one_point' && <MathText text={"$d = r$ (한 점에서 접함)"} />}
                      {relationStatus === 'no_points' && <MathText text={"$d > r$ (만나지 않음)"} />}
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Controls Deck - Gate slider behind '접선 그리기' button initially */}
          <div className="shrink-0 flex flex-col gap-1.5 pt-1.5 border-t-2 border-[#4c4668]">
            {!isTangentCreated ? (
              <div className="p-3.5 bg-[#262335] rounded-xl border-2 border-[#fde047] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-left">
                  <div className="text-base sm:text-lg font-extrabold text-[#fde047]">
                    1단계: 원 위의 접선 그려보기
                  </div>
                  <p className="text-sm sm:text-base text-white font-medium mt-0.5">
                    <MathText text={"먼저 '접선 그리기' 버튼을 눌러 원 $x^2 + y^2 = 2$에 접선을 만든 뒤 다음 활동을 진행하세요."} />
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCreateTangent}
                  className="w-full sm:w-auto pixel-btn-yellow px-5 py-3 rounded-xl font-extrabold text-base sm:text-lg flex items-center justify-center gap-2 shrink-0 cursor-pointer"
                >
                  <Sparkles className="w-5 h-5" />
                  <span>접선 그리기</span>
                </button>
              </div>
            ) : controlMode === 'distance' ? (
              <div className="p-3 bg-[#262335] rounded-xl border-2 border-[#4c4668]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-white font-extrabold text-base sm:text-lg flex items-center gap-2">
                    <Ruler className="w-5 h-5 text-[#c084fc]" />
                    중심거리 <span className="text-[#d8b4fe]"><MathText text={"$d$"} /></span> 조절 슬라이더
                  </span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-black text-base sm:text-lg text-[#14111d] bg-[#fde047] px-3 py-0.5 rounded border border-[#14111d]">
                      <MathText text={`$d = ${distParam.toFixed(2)}$`} />
                    </span>
                    <span className="text-xs sm:text-sm text-slate-200 font-bold hidden sm:inline">
                      <MathText text={"(반지름 $r = \\sqrt{2} \\approx 1.41$)"} />
                    </span>
                  </div>
                </div>

                <input
                  type="range"
                  min="0.0"
                  max="2.8"
                  step="0.05"
                  value={distParam}
                  onChange={e => {
                    const val = parseFloat(e.target.value);
                    if (Math.abs(val - 1.41) < 0.06) {
                      setDistParam(1.41);
                    } else {
                      setDistParam(val);
                    }
                  }}
                  className="w-full accent-[#fde047] cursor-pointer h-3.5 bg-[#14111d] rounded-lg"
                />

                <div className="flex justify-between text-xs sm:text-sm font-mono mt-1.5 text-slate-100">
                  <span className={distParam < 1.35 ? 'text-[#4ade80] font-extrabold' : ''}>
                    <MathText text={"$d = 0$ (중심 통과)"} />
                  </span>
                  <span className={`font-extrabold px-2 py-0.5 rounded ${isTangent ? 'bg-[#fde047] text-[#14111d]' : 'text-[#fde047]'}`}>
                    <MathText text={"$d = r = \\sqrt{2}$ (접선)"} />
                  </span>
                  <span className={distParam > 1.45 ? 'text-rose-400 font-extrabold' : ''}>
                    <MathText text={"$d = 2.8$ (만나지 않음)"} />
                  </span>
                </div>
              </div>
            ) : (
              <div className="p-3 bg-[#262335] rounded-xl border-2 border-[#4c4668]">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-white font-extrabold text-base sm:text-lg flex items-center gap-2">
                    <Sliders className="w-5 h-5 text-[#60a5fa]" />
                    직선 <MathText text={"$y = 2x + k$"} /> 절편 <span className="text-[#93c5fd]"><MathText text={"$k$"} /></span> 조절
                  </span>
                  <span className="font-extrabold text-sm sm:text-base text-[#14111d] bg-[#fde047] px-3 py-0.5 rounded border border-[#14111d] font-mono">
                    <MathText text={`$k = ${kParam.toFixed(2)}$ ($d = ${(Math.abs(kParam) / Math.sqrt(5)).toFixed(2)}$)`} />
                  </span>
                </div>

                <input
                  type="range"
                  min="-5.0"
                  max="5.0"
                  step="0.05"
                  value={kParam}
                  onChange={e => {
                    const rawVal = parseFloat(e.target.value);
                    const sqrt10 = Math.sqrt(10);
                    if (Math.abs(rawVal - sqrt10) < 0.15) {
                      setKParam(sqrt10);
                    } else if (Math.abs(rawVal - -sqrt10) < 0.15) {
                      setKParam(-sqrt10);
                    } else {
                      setKParam(rawVal);
                    }
                  }}
                  className="w-full accent-[#fde047] cursor-pointer h-3.5 bg-[#14111d] rounded-lg"
                />

                <div className="flex justify-between text-xs sm:text-sm font-mono mt-1.5 text-slate-100">
                  <span>-5.0</span>
                  <span className={Math.abs(kParam - -Math.sqrt(10)) < 0.1 ? 'text-[#fde047] font-extrabold' : ''}>
                    <MathText text={"$-3.16$ ($-\\sqrt{10}$ 접선)"} />
                  </span>
                  <span>0</span>
                  <span className={Math.abs(kParam - Math.sqrt(10)) < 0.1 ? 'text-[#fde047] font-extrabold' : ''}>
                    <MathText text={"$+3.16$ ($+\\sqrt{10}$ 접선)"} />
                  </span>
                  <span>+5.0</span>
                </div>
              </div>
            )}

            {isTangentCreated && (
              <div className="flex items-center justify-between text-xs sm:text-sm text-slate-100 px-1 font-semibold">
                <span>
                  {controlMode === 'distance' ? (
                    <MathText text={"슬라이더를 좌우로 움직여 거리 $d$와 반지름 $r = \\sqrt{2}$의 크기 관계를 확인하세요."} />
                  ) : (
                    <MathText text={"절편 $k$를 움직이면 중심거리 $d = \\frac{|k|}{\\sqrt{5}}$가 실시간 계산됩니다."} />
                  )}
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1 text-[#fde047] hover:text-white font-extrabold transition-colors cursor-pointer shrink-0 ml-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  초기화
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="p-3 bg-[#1b1829] flex flex-col items-center flex-1">
          <div className="w-full flex-1 rounded-lg overflow-hidden border-2 border-[#4c4668] relative bg-white">
            <iframe
              src="https://www.geogebra.org/calculator"
              title="GeoGebra Calculator"
              className="w-full h-full border-0"
              allow="fullscreen"
            />
          </div>
          <div className="flex items-center justify-between w-full mt-2 text-sm text-slate-200">
            <span className="flex items-center gap-1.5">
              <HelpCircle className="w-4 h-4 text-[#fde047]" />
              직접 식 입력: <code className="text-[#fde047] bg-[#262335] px-1.5 py-0.5 rounded font-mono">x^2+y^2=2</code>, <code className="text-[#fde047] bg-[#262335] px-1.5 py-0.5 rounded font-mono">y=2x+k</code>
            </span>
            <a
              href="https://www.geogebra.org/calculator"
              target="_blank"
              rel="noreferrer"
              className="text-[#93c5fd] hover:text-[#fde047] flex items-center gap-1 font-extrabold"
            >
              새 창
              <ExternalLink className="w-4 h-4" />
            </a>
          </div>
        </div>
      )}
    </div>
  );
};
