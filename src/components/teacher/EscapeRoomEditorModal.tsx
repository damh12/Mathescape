import React, { useState } from 'react';
import { X, Plus, Trash2, Save } from 'lucide-react';
import { EscapeRoom, Mission, QuestionType, InteractiveToolType } from '../../types';

interface EscapeRoomEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialRoom: EscapeRoom;
  onSaveRoom: (updated: EscapeRoom) => void;
}

export const EscapeRoomEditorModal: React.FC<EscapeRoomEditorModalProps> = ({
  isOpen,
  onClose,
  initialRoom,
  onSaveRoom
}) => {
  const [formData, setFormData] = useState<EscapeRoom>({ ...initialRoom });
  const [selectedMissionIndex, setSelectedMissionIndex] = useState(0);

  if (!isOpen) return null;

  const currentMission = formData.missions[selectedMissionIndex] || formData.missions[0];

  const handleUpdateField = <K extends keyof EscapeRoom>(key: K, value: EscapeRoom[K]) => {
    setFormData(prev => ({ ...prev, [key]: value }));
  };

  const handleUpdateMission = (field: keyof Mission, value: unknown) => {
    const updated = [...formData.missions];
    updated[selectedMissionIndex] = {
      ...updated[selectedMissionIndex],
      [field]: value
    };
    setFormData(prev => ({ ...prev, missions: updated }));
  };

  const handleAddMission = () => {
    const newOrder = formData.missions.length + 1;
    const newMission: Mission = {
      id: `mission-${Date.now()}`,
      order: newOrder,
      title: `미션 ${newOrder}: 새로운 수학 퍼즐`,
      story: '연구실에서 새로운 암호 장치가 발견되었습니다.',
      question: '수학적 조건을 만족하는 값을 구하시오.',
      questionType: 'numeric',
      correctAnswer: '10',
      explanation: '수학적 풀이 과정 해설입니다.',
      hints: [
        { step: 1, title: '기본 공식 확인', content: '교과서의 핵심 정의를 떠올려보세요.' }
      ],
      passcodeClue: `단서 ${newOrder}\n[KEY ${newOrder} = 10]`,
      stationClue: '교실 칠판 옆',
      interactiveTool: 'circle_tangent_lab'
    };
    setFormData(prev => ({ ...prev, missions: [...prev.missions, newMission] }));
    setSelectedMissionIndex(formData.missions.length);
  };

  const handleDeleteMission = (index: number) => {
    if (formData.missions.length <= 1) {
      return;
    }
    const filtered = formData.missions.filter((_, i) => i !== index);
    const reordered = filtered.map((m, i) => ({ ...m, order: i + 1 }));
    setFormData(prev => ({ ...prev, missions: reordered }));
    setSelectedMissionIndex(Math.max(0, index - 1));
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveRoom(formData);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-[#14111d]/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#1b1829] border-[4px] border-[#fde047] rounded-2xl overflow-hidden shadow-2xl flex flex-col w-full max-w-4xl h-[90vh] max-h-[800px]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-[#262335] border-b-2 border-[#4c4668]">
          <div>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#fde047]">
              수학 방탈출 &amp; 미션 편집 스튜디오
            </h2>
            <p className="text-sm text-slate-200 mt-0.5">
              교사가 코딩 없이 수학 개념 기반 방탈출 활동을 커스터마이징합니다.
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-300 hover:text-[#fde047] rounded-lg hover:bg-[#2f2b42] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 text-sm sm:text-base">
          {/* Room Meta Section */}
          <div className="bg-[#262335] border-2 border-[#4c4668] rounded-xl p-5 space-y-3.5">
            <h3 className="text-base sm:text-lg font-extrabold text-[#93c5fd]">1. 방탈출 기본 설정</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-slate-300 font-bold mb-1">방탈출 제목</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={e => handleUpdateField('title', e.target.value)}
                  className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">수업 주제</label>
                <input
                  type="text"
                  value={formData.subject}
                  onChange={e => handleUpdateField('subject', e.target.value)}
                  className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">대상 학년</label>
                <input
                  type="text"
                  value={formData.targetGrade}
                  onChange={e => handleUpdateField('targetGrade', e.target.value)}
                  className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-slate-300 font-bold mb-1">최종 마스터 암호</label>
                <input
                  type="text"
                  value={formData.finalPasscode}
                  onChange={e => handleUpdateField('finalPasscode', e.target.value)}
                  className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 font-mono font-bold text-[#fde047] outline-none"
                />
              </div>
              <div>
                <label className="block text-slate-300 font-bold mb-1">운영 방식</label>
                <select
                  value={formData.operationMode}
                  onChange={e => handleUpdateField('operationMode', e.target.value as any)}
                  className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                >
                  <option value="teacher_dispense">교사 단계별 순차 승인 모드</option>
                  <option value="station_hunt">교실 자율 스테이션 탐험 모드</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-slate-300 font-bold mb-1">게임 도입 스토리 / 배경 설명</label>
              <textarea
                rows={2}
                value={formData.introStory}
                onChange={e => handleUpdateField('introStory', e.target.value)}
                className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-medium"
              />
            </div>
          </div>

          {/* Missions List & Selection */}
          <div className="bg-[#262335] border-2 border-[#4c4668] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-base sm:text-lg font-extrabold text-[#93c5fd]">2. 미션별 세부 설정</h3>
              <button
                type="button"
                onClick={handleAddMission}
                className="pixel-btn-blue px-3.5 py-1.5 rounded-lg text-sm font-extrabold flex items-center gap-1 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                새 미션 추가
              </button>
            </div>

            <div className="flex items-center gap-2 overflow-x-auto pb-1">
              {formData.missions.map((m, idx) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setSelectedMissionIndex(idx)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-extrabold whitespace-nowrap transition-colors flex items-center gap-1.5 cursor-pointer border-2 ${
                    selectedMissionIndex === idx
                      ? 'bg-[#fde047] text-[#14111d] border-[#14111d]'
                      : 'bg-[#1b1829] text-slate-200 border-[#4c4668] hover:border-[#fde047]'
                  }`}
                >
                  <span>M{m.order}</span>
                  <span className="max-w-[140px] truncate">{m.title}</span>
                </button>
              ))}
            </div>

            {currentMission && (
              <div className="space-y-3 pt-3 border-t border-[#4c4668]">
                <div className="flex items-center justify-between">
                  <div className="font-extrabold text-[#fde047] text-base">
                    미션 #{currentMission.order} 상세 설정
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteMission(selectedMissionIndex)}
                    className="text-rose-400 hover:text-rose-300 font-bold flex items-center gap-1 text-sm cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                    이 미션 삭제
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">미션 제목</label>
                    <input
                      type="text"
                      value={currentMission.title}
                      onChange={e => handleUpdateMission('title', e.target.value)}
                      className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">문제 유형</label>
                    <select
                      value={currentMission.questionType}
                      onChange={e => handleUpdateMission('questionType', e.target.value as QuestionType)}
                      className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                    >
                      <option value="numeric">숫자 입력형</option>
                      <option value="short_answer">단답형</option>
                      <option value="multiple_choice">객관식 (선택형)</option>
                      <option value="ox">OX 퀴즈</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">수학 문제 본문</label>
                  <textarea
                    rows={2}
                    value={currentMission.question}
                    onChange={e => handleUpdateMission('question', e.target.value)}
                    className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-semibold"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">정답</label>
                    <input
                      type="text"
                      value={currentMission.correctAnswer}
                      onChange={e => handleUpdateMission('correctAnswer', e.target.value)}
                      className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-[#4ade80] font-mono font-black outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">클리어 시 획득 단서 조각</label>
                    <input
                      type="text"
                      value={currentMission.passcodeClue}
                      onChange={e => handleUpdateMission('passcodeClue', e.target.value)}
                      className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-[#fde047] font-mono font-bold outline-none"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-300 font-bold mb-1">기하 인터랙티브 도구</label>
                    <select
                      value={currentMission.interactiveTool}
                      onChange={e =>
                        handleUpdateMission('interactiveTool', e.target.value as InteractiveToolType)
                      }
                      className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-[#d8b4fe] font-bold outline-none"
                    >
                      <option value="circle_tangent_lab">원과 직선/접선 실험실</option>
                      <option value="two_circles_lab">두 원과 공통접선 실험실</option>
                      <option value="geogebra_embed">GeoGebra 웹 앱 계산기</option>
                      <option value="none">사용 안 함</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    문제 모범 풀이과정 (해설)
                  </label>
                  <textarea
                    rows={3}
                    value={currentMission.explanation}
                    onChange={e => handleUpdateMission('explanation', e.target.value)}
                    placeholder="단계별 수학 풀이과정을 입력하세요. ($...$ 수식 지원)"
                    className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-medium leading-relaxed"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-bold mb-1">
                    교실 부착 위치 안내 단서
                  </label>
                  <input
                    type="text"
                    value={currentMission.stationClue}
                    onChange={e => handleUpdateMission('stationClue', e.target.value)}
                    className="w-full bg-[#1b1829] border-2 border-[#4c4668] focus:border-[#fde047] rounded-lg px-3 py-2 text-white outline-none font-medium"
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#262335] border-t-2 border-[#4c4668]">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 text-sm sm:text-base font-bold text-slate-200 hover:text-white transition-colors cursor-pointer"
          >
            취소
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="pixel-btn-yellow px-5 py-2.5 text-sm sm:text-base font-extrabold rounded-lg flex items-center gap-2 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            변경사항 저장하기
          </button>
        </div>
      </div>
    </div>
  );
};
