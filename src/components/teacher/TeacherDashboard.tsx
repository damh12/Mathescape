import React, { useState } from 'react';
import {
  Users,
  CheckCircle,
  Plus,
  Play,
  RotateCcw,
  Sparkles,
  Layers,
  Award,
  BookOpen,
  PenTool,
  X,
  FileText,
  Lightbulb,
  Presentation
} from 'lucide-react';
import { EscapeRoom, SolutionSubmission, TeamProgress } from '../../types';
import { MathText } from '../shared/MathText';
import { PixelCoin, PixelHeart } from '../shared/PixelArcadeAssets';

interface TeacherDashboardProps {
  escapeRoom: EscapeRoom;
  activeTeams: TeamProgress[];
  onOpenRoomEditor: () => void;
  onSimulateTeamProgress: () => void;
  onResetTeams: () => void;
  onLaunchStudentView: (missionOrder?: number) => void;
  onOpenExplanationView: (missionOrder?: number) => void;
}

export const TeacherDashboard: React.FC<TeacherDashboardProps> = ({
  escapeRoom,
  activeTeams,
  onOpenRoomEditor,
  onSimulateTeamProgress,
  onResetTeams,
  onLaunchStudentView,
  onOpenExplanationView
}) => {
  const [activeTab, setActiveTab] = useState<'live' | 'solutions' | 'missions' | 'settings'>('live');
  const [selectedTeamFilter, setSelectedTeamFilter] = useState<string>('ALL');
  const [previewSubmission, setPreviewSubmission] = useState<{
    teamName: string;
    submission: SolutionSubmission;
  } | null>(null);

  const totalTeams = activeTeams.length;
  const completedTeams = activeTeams.filter(t => t.isEscaped).length;
  const averageMissionsCleared =
    totalTeams > 0
      ? (activeTeams.reduce((acc, t) => acc + t.completedMissions.length, 0) / totalTeams).toFixed(1)
      : '0';

  const totalSolutionsSubmitted = activeTeams.reduce(
    (sum, t) => sum + Object.keys(t.submittedSolutions || {}).length,
    0
  );

  return (
    <div className="w-full max-w-7xl mx-auto arcade-starfield border-[4px] border-[#fde047] rounded-xl shadow-[0_0_0_3px_#14111d,0_8px_0_#005fa8] p-4 sm:p-6 space-y-5 animate-in fade-in duration-300">
      {/* Top Header Card */}
      <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-5 sm:p-6 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <PixelCoin className="w-5 h-5" />
            <span className="text-xs font-pixel text-[#fde047] bg-[#2f2b42] px-2.5 py-0.5 rounded border border-[#fde047] tracking-wider">
              TEACHER CONTROL HUB
            </span>
            <span className="text-slate-500">·</span>
            <span className="text-xs text-[#93c5fd] font-pixel bg-[#2f2b42] px-2.5 py-0.5 rounded border border-[#4c4668]">
              STAGE CODE: {escapeRoom.code}
            </span>
          </div>
          <h1 className="pixel-hero-title text-2xl sm:text-3xl leading-tight">
            {escapeRoom.title}
          </h1>
          <p className="text-sm text-slate-100 mt-1.5 max-w-2xl leading-relaxed font-medium">
            {escapeRoom.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => onOpenExplanationView(1)}
            className="pixel-btn-blue py-2.5 px-4 rounded-xl text-sm sm:text-base font-extrabold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Presentation className="w-4 h-4" />
            <span>수업 설명용 풀이 화면</span>
          </button>
          <button
            onClick={() => onLaunchStudentView(1)}
            className="pixel-btn-red py-2.5 px-5 rounded-xl text-sm sm:text-base font-extrabold flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-4 h-4" />
            <span>학생 화면으로 시연하기</span>
          </button>
        </div>
      </div>

      {/* Mission Quick Launcher Bar */}
      <div className="bg-[#1b1829] border-2 border-[#60a5fa] rounded-xl p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-3.5">
          <div>
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[#60a5fa]" />
              <h2 className="text-base sm:text-lg font-extrabold text-[#fde047]">
                수업 미션 빠른 이동 및 교사용 미리보기
              </h2>
            </div>
            <p className="text-sm text-slate-100 mt-0.5 font-medium">
              아래 스테이지 카드를 클릭하면 해당 미션 슬라이드로 즉시 이동하여 교실 스크린에 시연할 수 있습니다.
            </p>
          </div>

          <div className="text-xs sm:text-sm font-bold text-[#bfdbfe] bg-[#262335] border border-[#4c4668] px-3 py-1.5 rounded-lg flex items-center gap-2 self-start sm:self-auto whitespace-nowrap">
            <span>MODE:</span>
            <span className="text-[#fde047]">단계별 순차 탐구</span>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {escapeRoom.missions.map(m => (
            <div
              key={m.id}
              className="p-4 bg-[#262335] border-2 border-[#4c4668] hover:border-[#fde047] rounded-xl text-left transition-all flex flex-col justify-between gap-3"
            >
              <div>
                <div className="flex items-center justify-between text-xs font-bold text-[#93c5fd] mb-1">
                  <span>STAGE #{m.order}</span>
                  <span className="text-[#4ade80]">정답: {m.correctAnswer}</span>
                </div>
                <div className="text-sm sm:text-base font-extrabold text-white line-clamp-1">
                  {m.title}
                </div>
              </div>
              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => onOpenExplanationView(m.order)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#1b1829] hover:bg-[#332e47] border border-[#60a5fa] text-xs sm:text-sm text-[#93c5fd] font-extrabold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Presentation className="w-3.5 h-3.5" />
                  <span>수업 설명 열기</span>
                </button>
                <button
                  type="button"
                  onClick={() => onLaunchStudentView(m.order)}
                  className="flex-1 py-1.5 px-2.5 rounded-lg bg-[#fde047] hover:bg-[#fef08a] border border-[#14111d] text-xs sm:text-sm text-[#14111d] font-extrabold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  <span>미션 열기</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Metrics Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4">
          <div className="text-xs sm:text-sm text-slate-200 font-bold flex items-center gap-1.5 mb-1">
            <Users className="w-4 h-4 text-[#60a5fa]" />
            참여 모둠
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-white">{totalTeams}팀</div>
          <div className="text-xs text-slate-300 mt-0.5">접속 및 진행 중</div>
        </div>

        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4">
          <div className="text-xs sm:text-sm text-slate-200 font-bold flex items-center gap-1.5 mb-1">
            <CheckCircle className="w-4 h-4 text-[#4ade80]" />
            최종 탈출 성공
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#4ade80]">{completedTeams}팀</div>
          <div className="text-xs text-slate-300 mt-0.5">
            완주율 {totalTeams > 0 ? Math.round((completedTeams / totalTeams) * 100) : 0}%
          </div>
        </div>

        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4">
          <div className="text-xs sm:text-sm text-slate-200 font-bold flex items-center gap-1.5 mb-1">
            <Layers className="w-4 h-4 text-[#c084fc]" />
            평균 해결 미션
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#d8b4fe]">
            {averageMissionsCleared} / {escapeRoom.missions.length}
          </div>
          <div className="text-xs text-slate-300 mt-0.5">모둠별 평균 통과</div>
        </div>

        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-4">
          <div className="text-xs sm:text-sm text-slate-200 font-bold flex items-center gap-1.5 mb-1">
            <Award className="w-4 h-4 text-[#fde047]" />
            풀이과정 제출
          </div>
          <div className="text-2xl sm:text-3xl font-extrabold text-[#fde047]">{totalSolutionsSubmitted}건</div>
          <div className="text-xs text-slate-300 mt-0.5">손글씨 그림판 제출</div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b-2 border-[#4c4668] pb-3">
        <button
          onClick={() => setActiveTab('live')}
          className={`px-4 py-2 text-sm sm:text-base font-extrabold rounded-lg border-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'live'
              ? 'bg-[#fde047] text-[#14111d] border-[#14111d] shadow-[2px_2px_0_#14111d]'
              : 'bg-[#1b1829] text-white border-[#4c4668] hover:border-[#fde047]'
          }`}
        >
          실시간 모둠 진행 현황
        </button>

        <button
          onClick={() => setActiveTab('solutions')}
          className={`px-4 py-2 text-sm sm:text-base font-extrabold rounded-lg border-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'solutions'
              ? 'bg-[#fde047] text-[#14111d] border-[#14111d] shadow-[2px_2px_0_#14111d]'
              : 'bg-[#1b1829] text-white border-[#4c4668] hover:border-[#fde047]'
          }`}
        >
          <PenTool className="w-4 h-4" />
          <span>제출된 풀이과정</span>
          <span
            className={`px-2 py-0.5 rounded text-xs font-mono font-black ${
              activeTab === 'solutions'
                ? 'bg-[#14111d] text-[#fde047]'
                : 'bg-[#2f2b42] text-[#fde047] border border-[#4c4668]'
            }`}
          >
            {totalSolutionsSubmitted}
          </span>
        </button>

        <button
          onClick={() => setActiveTab('missions')}
          className={`px-4 py-2 text-sm sm:text-base font-extrabold rounded-lg border-2 transition-all cursor-pointer flex items-center gap-1.5 whitespace-nowrap ${
            activeTab === 'missions'
              ? 'bg-[#fde047] text-[#14111d] border-[#14111d] shadow-[2px_2px_0_#14111d]'
              : 'bg-[#1b1829] text-white border-[#4c4668] hover:border-[#fde047]'
          }`}
        >
          <FileText className="w-4 h-4" />
          <span>문제별 풀이과정 · 편집</span>
        </button>

        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 text-sm sm:text-base font-extrabold rounded-lg border-2 transition-all cursor-pointer whitespace-nowrap ${
            activeTab === 'settings'
              ? 'bg-[#fde047] text-[#14111d] border-[#14111d] shadow-[2px_2px_0_#14111d]'
              : 'bg-[#1b1829] text-white border-[#4c4668] hover:border-[#fde047]'
          }`}
        >
          방탈출 기본 정보 설정
        </button>
      </div>

      {activeTab === 'live' && (
        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-5 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg font-extrabold text-[#fde047] flex items-center gap-2">
                <Users className="w-5 h-5 text-[#60a5fa]" />
                모둠별 실시간 미션 통과 모니터
              </h3>
              <p className="text-sm sm:text-base text-slate-100">
                각 모둠의 현재 스테이지, 클리어 현황, 진척도를 실시간으로 모니터링합니다.
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={onSimulateTeamProgress}
                className="pixel-btn-yellow py-2 px-4 rounded-lg text-sm font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4" />
                모둠 진척 시뮬레이션 (+1단계)
              </button>
              <button
                onClick={onResetTeams}
                className="py-2 px-3.5 bg-[#2f2b42] hover:bg-[#3e3857] text-white border-2 border-[#4c4668] rounded-lg text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <RotateCcw className="w-4 h-4" />
                초기화
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm sm:text-base">
              <thead className="bg-[#262335] text-[#fde047] border-b-2 border-[#4c4668] font-extrabold">
                <tr>
                  <th className="py-3 px-3.5">모둠명</th>
                  <th className="py-3 px-3.5">현재 미션</th>
                  <th className="py-3 px-3.5">완료한 단계</th>
                  <th className="py-3 px-3.5">풀이과정 제출</th>
                  <th className="py-3 px-3.5">최종 탈출 여부</th>
                  <th className="py-3 px-3.5 text-right">교사 지원</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#2f2b42]">
                {activeTeams.map(team => {
                  const currentM =
                    escapeRoom.missions[team.currentMissionIndex] || escapeRoom.missions[0];
                  const isCleared = team.isEscaped;
                  const submittedCount = Object.keys(team.submittedSolutions || {}).length;
                  return (
                    <tr key={team.teamName} className="hover:bg-[#262335]/60 transition-colors">
                      <td className="py-3.5 px-3.5 font-extrabold text-white">{team.teamName}</td>
                      <td className="py-3.5 px-3.5 font-bold text-[#93c5fd]">
                        STAGE #{currentM.order}
                      </td>
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-1.5">
                          {escapeRoom.missions.map(m => {
                            const done = team.completedMissions.some(c => c.missionId === m.id);
                            return (
                              <span
                                key={m.id}
                                className={`w-7 h-7 rounded text-sm font-extrabold flex items-center justify-center border ${
                                  done
                                    ? 'bg-[#22c55e] text-[#14111d] border-[#14111d]'
                                    : 'bg-[#262335] text-slate-400 border-[#4c4668]'
                                }`}
                              >
                                {m.order}
                              </span>
                            );
                          })}
                        </div>
                      </td>
                      <td className="py-3 px-3.5">
                        {submittedCount > 0 ? (
                          <button
                            onClick={() => {
                              setSelectedTeamFilter(team.teamName);
                              setActiveTab('solutions');
                            }}
                            className="px-3 py-1.5 rounded text-sm font-extrabold bg-[#3b82f6] text-white border border-[#14111d] hover:brightness-110 transition-all flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                          >
                            <PenTool className="w-3.5 h-3.5" />
                            풀이 보기 ({submittedCount}건)
                          </button>
                        ) : (
                          <span className="text-slate-400 text-sm">미제출</span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 font-extrabold">
                        {isCleared ? (
                          <span className="text-[#4ade80] flex items-center gap-1.5">
                            <PixelHeart className="w-4 h-4" /> 탈출 완료
                          </span>
                        ) : (
                          <span className="text-slate-200">
                            진행 중 ({team.completedMissions.length}/{escapeRoom.missions.length})
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <button
                          onClick={() => onLaunchStudentView(currentM.order)}
                          className="px-3.5 py-1.5 text-sm font-extrabold text-[#14111d] bg-[#fde047] hover:bg-[#fef08a] border border-[#14111d] rounded cursor-pointer whitespace-nowrap"
                        >
                          해당 미션 보기
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'solutions' && (
        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#fde047] flex items-center gap-2">
                <PenTool className="w-5 h-5 text-[#93c5fd]" />
                모둠별 제출된 풀이과정 그림판 모아보기
              </h3>
              <p className="text-sm sm:text-base text-slate-200 mt-0.5">
                학생들이 문제 아래 그림판에 작성하여 제출한 수식 풀이를 실시간으로 확인하고 확대할 수 있습니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() => setSelectedTeamFilter('ALL')}
                className={`px-3.5 py-1.5 rounded text-sm font-extrabold border cursor-pointer whitespace-nowrap ${
                  selectedTeamFilter === 'ALL'
                    ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
                    : 'bg-[#262335] text-slate-100 border-[#4c4668]'
                }`}
              >
                전체 모둠
              </button>
              {activeTeams.map(t => (
                <button
                  key={t.teamName}
                  onClick={() => setSelectedTeamFilter(t.teamName)}
                  className={`px-3.5 py-1.5 rounded text-sm font-extrabold border cursor-pointer whitespace-nowrap ${
                    selectedTeamFilter === t.teamName
                      ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
                      : 'bg-[#262335] text-slate-100 border-[#4c4668]'
                  }`}
                >
                  {t.teamName}
                </button>
              ))}
            </div>
          </div>

          {totalSolutionsSubmitted === 0 ? (
            <div className="p-10 text-center bg-[#262335] rounded-xl border-2 border-dashed border-[#4c4668]">
              <PenTool className="w-10 h-10 text-slate-400 mx-auto mb-3" />
              <p className="text-base sm:text-lg font-extrabold text-[#fde047] mb-1.5">
                아직 제출된 풀이과정 그림판이 없습니다.
              </p>
              <p className="text-sm sm:text-base text-slate-200">
                학생 화면에서 문제 아래 그림판에 풀이과정을 작성하고 &lsquo;풀이 제출&rsquo; 또는 &lsquo;정답 확인 및 풀이 제출&rsquo;을 누르면 이곳에 표시됩니다.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {activeTeams
                .filter(t => selectedTeamFilter === 'ALL' || t.teamName === selectedTeamFilter)
                .map(team => {
                  const submissions = Object.values(team.submittedSolutions || {}).sort(
                    (a, b) => a.missionOrder - b.missionOrder
                  );
                  if (submissions.length === 0) return null;

                  return (
                    <div
                      key={team.teamName}
                      className="border-2 border-[#4c4668] rounded-xl p-4 bg-[#262335] space-y-3"
                    >
                      <div className="flex items-center gap-2.5">
                        <span className="px-3 py-1 rounded bg-[#fde047] text-[#14111d] text-sm font-extrabold">
                          {team.teamName}
                        </span>
                        <span className="text-sm text-slate-200 font-bold">
                          제출 완료 {submissions.length}건
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {submissions.map(sub => (
                          <div
                            key={sub.missionId}
                            onClick={() =>
                              setPreviewSubmission({ teamName: team.teamName, submission: sub })
                            }
                            className="bg-[#1b1829] border-2 border-[#4c4668] hover:border-[#fde047] rounded-xl overflow-hidden transition-all cursor-pointer group"
                          >
                            <div className="px-3 py-2 bg-[#14111d] border-b border-[#4c4668] flex items-center justify-between">
                              <span className="text-sm font-extrabold text-[#fde047]">
                                STAGE #{sub.missionOrder}
                              </span>
                              <div className="flex items-center gap-2">
                                {sub.isCorrect !== undefined && (
                                  <span
                                    className={`px-2 py-0.5 rounded text-xs font-extrabold ${
                                      sub.isCorrect
                                        ? 'bg-[#22c55e] text-[#14111d]'
                                        : 'bg-rose-600 text-white'
                                    }`}
                                  >
                                    {sub.isCorrect ? '정답' : '오답'}
                                  </span>
                                )}
                                <span className="text-xs font-mono text-slate-300">
                                  {sub.submittedAt}
                                </span>
                              </div>
                            </div>
                            {/* Crisp white container so handwritten PNG drawing is sharp */}
                            <div className="p-2 bg-white">
                              <img
                                src={sub.imageDataUrl}
                                alt={`${team.teamName} 미션 ${sub.missionOrder} 풀이`}
                                className="w-full h-40 object-contain rounded border border-slate-200 group-hover:scale-[1.01] transition-transform"
                              />
                            </div>
                            <div className="px-3 py-2 border-t border-[#4c4668] text-sm font-semibold text-slate-200 truncate">
                              {sub.missionTitle}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
            </div>
          )}
        </div>
      )}

      {activeTab === 'missions' && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <h3 className="text-lg sm:text-xl font-extrabold text-[#fde047]">
                문제별 모범 풀이과정 및 미션 목록 (총 {escapeRoom.missions.length}단계)
              </h3>
              <p className="text-sm sm:text-base text-slate-200">
                각 미션의 문제, 보기, 정답 및 단계별 수학 풀이과정(해설)을 한눈에 확인할 수 있습니다.
              </p>
            </div>
            <button
              onClick={onOpenRoomEditor}
              className="pixel-btn-blue py-2 px-4 rounded-lg text-sm sm:text-base font-extrabold flex items-center gap-1.5 cursor-pointer whitespace-nowrap self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              새 미션 추가 / 해설 수정
            </button>
          </div>

          <div className="space-y-4">
            {escapeRoom.missions.map(m => (
              <div
                key={m.id}
                className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-5 text-sm sm:text-base space-y-3.5"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <span className="w-8 h-8 rounded bg-[#fde047] text-[#14111d] font-extrabold flex items-center justify-center text-base">
                      {m.order}
                    </span>
                    <h4 className="text-lg sm:text-xl font-extrabold text-white">{m.title}</h4>
                    <span className="text-sm font-mono font-bold px-2.5 py-0.5 rounded bg-[#262335] text-[#93c5fd] border border-[#4c4668]">
                      {m.questionType === 'numeric' ? '숫자 입력' : '4지선다 객관식'}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      onClick={() => onOpenExplanationView(m.order)}
                      className="pixel-btn-blue px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 text-sm font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      <Presentation className="w-4 h-4" /> 설명 화면
                    </button>
                    <button
                      onClick={() => onLaunchStudentView(m.order)}
                      className="pixel-btn-yellow px-3.5 py-1.5 rounded-lg flex items-center gap-1.5 text-sm font-extrabold cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-4 h-4" /> 시연 열기
                    </button>
                  </div>
                </div>

                <div className="bg-[#14111d] border border-[#4c4668] rounded-xl p-4 space-y-3">
                  <p className="text-white font-bold text-base sm:text-lg leading-relaxed">
                    <MathText text={m.question} />
                  </p>

                  {m.options && m.options.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                      {m.options.map(opt => {
                        const isAnswer = opt.id === m.correctAnswer;
                        return (
                          <div
                            key={opt.id}
                            className={`px-3.5 py-2 rounded-lg border text-sm sm:text-base font-semibold flex items-center justify-between gap-2 ${
                              isAnswer
                                ? 'bg-[#14532d]/40 border-[#4ade80] text-[#bbf7d0]'
                                : 'bg-[#262335] border-[#4c4668] text-slate-200'
                            }`}
                          >
                            <MathText text={opt.text} />
                            {isAnswer && (
                              <span className="px-2 py-0.5 rounded bg-[#4ade80] text-[#14111d] text-xs font-extrabold shrink-0">
                                정답
                              </span>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                {/* Step-by-step Math Solution / Explanation Box */}
                <div className="bg-[#262335] border-2 border-[#60a5fa] rounded-xl p-4 space-y-2">
                  <div className="flex items-center gap-2 text-[#93c5fd] font-extrabold text-base">
                    <FileText className="w-5 h-5" />
                    <span>교사용 모범 풀이과정 (해설)</span>
                  </div>
                  <div className="text-white text-base sm:text-lg leading-relaxed whitespace-pre-line font-medium">
                    <MathText text={m.explanation || '등록된 풀이과정 해설이 없습니다.'} />
                  </div>
                  {m.hints && m.hints.length > 0 && (
                    <div className="mt-2 pt-2.5 border-t border-[#4c4668] flex items-start gap-2 text-sm sm:text-base text-[#fef08a]">
                      <Lightbulb className="w-4 h-4 shrink-0 mt-1 text-[#fde047]" />
                      <div>
                        <span className="font-extrabold mr-1.5">학생 힌트:</span>
                        <MathText text={m.hints[0].content} />
                      </div>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-[#262335] p-3.5 rounded-lg text-sm font-mono border border-[#4c4668]">
                  <div>
                    <span className="text-slate-300">정답: </span>
                    <span className="text-[#4ade80] font-black text-base">{m.correctAnswer}</span>
                  </div>
                  <div>
                    <span className="text-slate-300">부여 암호 단서: </span>
                    <span className="text-[#fde047] font-black whitespace-pre-line block mt-0.5 text-base">
                      {m.passcodeClue.replace(/^(단서\s*\d+)\s+(?=\[)/, '$1\n')}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-300">수학 도구: </span>
                    <span className="text-[#d8b4fe] font-bold">
                      {m.interactiveTool === 'circle_tangent_lab' ? '원과 접선 실험실' : m.interactiveTool}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="bg-[#1b1829] border-2 border-[#4c4668] rounded-xl p-6 space-y-4">
          <h3 className="text-lg sm:text-xl font-extrabold text-[#fde047]">수업 및 운영 모드 설정</h3>
          <p className="text-sm sm:text-base text-slate-200">
            방탈출의 기본 제목과 최종 마스터 암호, 운영 모드를 설정합니다.
          </p>

          <div className="p-4 rounded-xl border-2 bg-[#262335] border-[#60a5fa]">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-base sm:text-lg font-extrabold text-[#93c5fd]">
                순차적 단계별 잠금해제 모드
              </span>
              <CheckCircle className="w-5 h-5 text-[#4ade80]" />
            </div>
            <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
              모든 학생은 1단계 미션부터 시작하며, 이전 단계의 수학적 조건을 정확히 증명해야만 다음 미션 슬라이드가 열립니다.
            </p>
          </div>

          <div className="pt-3 border-t border-[#4c4668] flex justify-end">
            <button
              onClick={onOpenRoomEditor}
              className="pixel-btn-yellow px-5 py-2.5 rounded-lg text-sm sm:text-base font-extrabold cursor-pointer"
            >
              방탈출 상세 설정 수정하기
            </button>
          </div>
        </div>
      )}

      {/* Zoomed Preview Modal */}
      {previewSubmission && (
        <div
          onClick={() => setPreviewSubmission(null)}
          className="fixed inset-0 z-50 bg-[#14111d]/80 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-200"
        >
          <div
            onClick={e => e.stopPropagation()}
            className="bg-[#1b1829] border-[4px] border-[#fde047] rounded-2xl max-w-3xl w-full overflow-hidden shadow-2xl"
          >
            <div className="px-5 py-3.5 bg-[#262335] border-b-2 border-[#4c4668] flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="px-3 py-1 rounded bg-[#fde047] text-[#14111d] text-sm font-extrabold">
                  {previewSubmission.teamName}
                </span>
                <span className="font-extrabold text-white text-base sm:text-lg">
                  STAGE #{previewSubmission.submission.missionOrder} · {previewSubmission.submission.missionTitle}
                </span>
              </div>
              <button
                onClick={() => setPreviewSubmission(null)}
                className="p-1.5 rounded text-slate-300 hover:text-[#fde047] hover:bg-[#2f2b42] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 bg-[#14111d] flex items-center justify-center">
              <img
                src={previewSubmission.submission.imageDataUrl}
                alt="확대 풀이과정"
                className="w-full max-h-[70vh] object-contain bg-white rounded-xl border-2 border-[#4c4668]"
              />
            </div>
            <div className="px-5 py-3 bg-[#262335] border-t-2 border-[#4c4668] flex items-center justify-between text-sm text-slate-200 font-bold">
              <span>제출 시각: {previewSubmission.submission.submittedAt}</span>
              {previewSubmission.submission.selectedAnswer && (
                <span>선택한 보기: {previewSubmission.submission.selectedAnswer}번</span>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
