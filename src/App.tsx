import React, { useState, useEffect } from 'react';
import { Navbar } from './components/shared/Navbar';
import { ArcadeCabinetDeck } from './components/shared/PixelArcadeAssets';
import { LandingHero } from './components/home/LandingHero';
import { StudentEntry } from './components/student/StudentEntry';
import { MissionPlayer } from './components/student/MissionPlayer';
import { FinalVaultRoom } from './components/student/FinalVaultRoom';
import { TeacherDashboard } from './components/teacher/TeacherDashboard';
import { TeacherExplanationView } from './components/teacher/TeacherExplanationView';
import { EscapeRoomEditorModal } from './components/teacher/EscapeRoomEditorModal';
import { sampleEscapeRoom } from './data/sampleEscapeRoom';
import { EscapeRoom, Mission, SolutionSubmission, TeamProgress } from './types';
import { sounds } from './utils/soundEffects';

type ViewMode =
  | 'home'
  | 'student-entry'
  | 'mission'
  | 'vault'
  | 'teacher-dashboard'
  | 'teacher-explanation';

export default function App() {
  const [escapeRoom, setEscapeRoom] = useState<EscapeRoom>(sampleEscapeRoom);
  const [currentView, setCurrentView] = useState<ViewMode>('home');
  const [currentMissionOrder, setCurrentMissionOrder] = useState<number>(1);
  const [explanationMissionOrder, setExplanationMissionOrder] = useState<number>(1);
  const [isRoomEditorOpen, setIsRoomEditorOpen] = useState(false);

  // Student active session state
  const [teamProgress, setTeamProgress] = useState<TeamProgress>({
    teamName: '오일러 탐정단',
    roomCode: sampleEscapeRoom.code,
    currentMissionIndex: 0,
    completedMissions: [],
    usedHints: {},
    submittedSolutions: {},
    startedAt: new Date().toISOString(),
    isEscaped: false,
    score: 0
  });

  // Teacher dashboard live teams list
  const [activeTeams, setActiveTeams] = useState<TeamProgress[]>([
    {
      teamName: '오일러 탐정단',
      roomCode: sampleEscapeRoom.code,
      currentMissionIndex: 1, // On mission 2
      completedMissions: [
        {
          missionId: 'mission-1',
          clearedAt: '21:30',
          attempts: 1,
          hintsUsed: 0,
          awardedClue: '단서 1\n[KEY 1 = 1]'
        }
      ],
      usedHints: {},
      submittedSolutions: {},
      startedAt: '21:20',
      isEscaped: false,
      score: 100,
      needsTeacherApproval: true
    },
    {
      teamName: '가우스 수사대',
      roomCode: sampleEscapeRoom.code,
      currentMissionIndex: 2, // On mission 3
      completedMissions: [
        { missionId: 'mission-1', clearedAt: '21:25', attempts: 1, hintsUsed: 0, awardedClue: '단서 1\n[KEY 1 = 1]' },
        { missionId: 'mission-2', clearedAt: '21:32', attempts: 2, hintsUsed: 1, awardedClue: '단서 2\n[KEY 2 = 3]' }
      ],
      usedHints: { 'mission-2': [1] },
      submittedSolutions: {},
      startedAt: '21:18',
      isEscaped: false,
      score: 200
    },
    {
      teamName: '피타고라스 특공대',
      roomCode: sampleEscapeRoom.code,
      currentMissionIndex: 2,
      completedMissions: [
        { missionId: 'mission-1', clearedAt: '21:22', attempts: 1, hintsUsed: 0, awardedClue: '단서 1\n[KEY 1 = 1]' },
        { missionId: 'mission-2', clearedAt: '21:28', attempts: 1, hintsUsed: 0, awardedClue: '단서 2\n[KEY 2 = 3]' },
        { missionId: 'mission-3', clearedAt: '21:35', attempts: 1, hintsUsed: 0, awardedClue: '단서 3\n[KEY 3 = 1]' }
      ],
      usedHints: {},
      submittedSolutions: {},
      startedAt: '21:15',
      finishedAt: '21:36',
      isEscaped: true,
      score: 300
    }
  ]);

  // Check which missions are unlocked for the active team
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
    for (let o = 1; o <= escapeRoom.missions.length; o++) {
      if (!isMissionUnlocked(o)) {
        return o - 1;
      }
    }
    return escapeRoom.missions.length;
  };

  const maxUnlockedOrder = getMaxUnlockedOrder();

  // Handle URL deep-linking on mount (e.g. ?game=MATH-LINE-202&mission=2)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const missionParam = params.get('mission');

    if (missionParam) {
      const order = parseInt(missionParam, 10);
      if (!isNaN(order) && order >= 1 && order <= escapeRoom.missions.length) {
        // Enforce anti-preview security: clamp to maxUnlockedOrder
        const safeOrder = Math.min(order, maxUnlockedOrder);
        setCurrentMissionOrder(safeOrder);
        setCurrentView('mission');
      }
    }
  }, [escapeRoom.missions.length, maxUnlockedOrder]);

  // Handle join from Student Entry
  const handleJoinGame = (teamName: string, targetMissionOrder?: number) => {
    sounds.playCorrect();
    const order = targetMissionOrder && targetMissionOrder <= maxUnlockedOrder ? targetMissionOrder : 1;
    setCurrentMissionOrder(order);

    const newTeam: TeamProgress = {
      teamName,
      roomCode: escapeRoom.code,
      currentMissionIndex: order - 1,
      completedMissions: [],
      usedHints: {},
      submittedSolutions: {},
      startedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isEscaped: false,
      score: 0
    };

    setTeamProgress(newTeam);

    // Also register in activeTeams if not present
    setActiveTeams(prev => {
      if (prev.some(t => t.teamName === teamName)) {
        return prev.map(t => (t.teamName === teamName ? newTeam : t));
      }
      return [...prev, newTeam];
    });

    setCurrentView('mission');
  };

  // Handle mission clear
  const handleMissionClear = (awardedClue: string, missionOrder: number) => {
    const currentM = escapeRoom.missions.find(m => m.order === missionOrder);
    if (!currentM) return;

    setTeamProgress(prev => {
      const exists = prev.completedMissions.some(c => c.missionId === currentM.id);
      if (exists) return prev;

      const updatedCompleted = [
        ...prev.completedMissions,
        {
          missionId: currentM.id,
          clearedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          attempts: 1,
          hintsUsed: (prev.usedHints[currentM.id] || []).length,
          awardedClue
        }
      ];

      const allCleared = updatedCompleted.length >= escapeRoom.missions.length;

      return {
        ...prev,
        completedMissions: updatedCompleted,
        needsTeacherApproval: !allCleared
      };
    });

    // Update activeTeams in dashboard
    setActiveTeams(prev =>
      prev.map(t => {
        if (t.teamName === teamProgress.teamName) {
          const exists = t.completedMissions.some(c => c.missionId === currentM.id);
          if (exists) return t;
          return {
            ...t,
            completedMissions: [
              ...t.completedMissions,
              {
                missionId: currentM.id,
                clearedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                attempts: 1,
                hintsUsed: 0,
                awardedClue
              }
            ],
            needsTeacherApproval: true
          };
        }
        return t;
      })
    );
  };

  // Handle handwritten solution drawing submission to teacher
  const handleSubmitSolution = (
    mission: Mission,
    imageDataUrl: string,
    selectedAnswer?: string,
    isCorrect?: boolean
  ) => {
    const submission: SolutionSubmission = {
      missionId: mission.id,
      missionOrder: mission.order,
      missionTitle: mission.title,
      imageDataUrl,
      submittedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      selectedAnswer,
      isCorrect
    };

    setTeamProgress(prev => ({
      ...prev,
      submittedSolutions: {
        ...(prev.submittedSolutions || {}),
        [mission.id]: submission
      }
    }));

    setActiveTeams(prev => {
      const exists = prev.some(t => t.teamName === teamProgress.teamName);
      if (!exists) {
        return [
          ...prev,
          {
            ...teamProgress,
            submittedSolutions: {
              ...(teamProgress.submittedSolutions || {}),
              [mission.id]: submission
            }
          }
        ];
      }
      return prev.map(t =>
        t.teamName === teamProgress.teamName
          ? {
              ...t,
              submittedSolutions: {
                ...(t.submittedSolutions || {}),
                [mission.id]: submission
              }
            }
          : t
      );
    });
  };

  // Simulate progress for testing
  const handleSimulateTeamProgress = () => {
    sounds.playCorrect();
    setActiveTeams(prev =>
      prev.map(t => {
        if (t.isEscaped) return t;
        const nextIdx = t.currentMissionIndex + 1;
        const currentM = escapeRoom.missions[t.currentMissionIndex];

        if (nextIdx >= escapeRoom.missions.length) {
          return {
            ...t,
            completedMissions: [
              ...t.completedMissions,
              ...(currentM && !t.completedMissions.some(c => c.missionId === currentM.id)
                ? [
                    {
                      missionId: currentM.id,
                      clearedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                      attempts: 1,
                      hintsUsed: 0,
                      awardedClue: currentM.passcodeClue
                    }
                  ]
                : [])
            ],
            isEscaped: true,
            finishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            score: 300,
            needsTeacherApproval: false
          };
        }

        return {
          ...t,
          currentMissionIndex: nextIdx,
          completedMissions: [
            ...t.completedMissions,
            ...(currentM && !t.completedMissions.some(c => c.missionId === currentM.id)
              ? [
                  {
                    missionId: currentM.id,
                    clearedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    attempts: 1,
                    hintsUsed: 0,
                    awardedClue: currentM.passcodeClue
                  }
                ]
              : [])
          ],
          score: (t.score || 0) + 100,
          needsTeacherApproval: true
        };
      })
    );
  };

  const handleResetTeams = () => {
    sounds.playClick();
    setActiveTeams([
      {
        teamName: '오일러 탐정단',
        roomCode: escapeRoom.code,
        currentMissionIndex: 0,
        completedMissions: [],
        usedHints: {},
        startedAt: '10:00',
        isEscaped: false,
        score: 0
      },
      {
        teamName: '가우스 수사대',
        roomCode: escapeRoom.code,
        currentMissionIndex: 0,
        completedMissions: [],
        usedHints: {},
        startedAt: '10:02',
        isEscaped: false,
        score: 0
      }
    ]);
  };

  const currentMission =
    escapeRoom.missions.find(m => m.order === currentMissionOrder) ||
    escapeRoom.missions[0];

  const explanationMission =
    escapeRoom.missions.find(m => m.order === explanationMissionOrder) ||
    escapeRoom.missions[0];

  return (
    <div className="min-h-screen bg-[#0095ff] text-slate-100 flex flex-col font-sans selection:bg-[#fde047] selection:text-[#14111d]">
      {/* Top Navbar */}
      <div className="no-print">
        <Navbar
          currentView={currentView}
          onNavigate={view => {
            sounds.playClick();
            setCurrentView(view);
          }}
        />
      </div>

      {/* Teacher Room & Mission Editor Modal */}
      <EscapeRoomEditorModal
        isOpen={isRoomEditorOpen}
        onClose={() => setIsRoomEditorOpen(false)}
        initialRoom={escapeRoom}
        onSaveRoom={updated => {
          sounds.playCorrect();
          setEscapeRoom(updated);
        }}
      />

      {/* Main Content Area - Unified Arcade Monitor Frame */}
      <main className="flex-1 w-full mx-auto px-2 sm:px-4 py-1.5 sm:py-2 flex flex-col justify-center items-center overflow-x-hidden">
        {currentView === 'home' && (
          <LandingHero
            escapeRoom={escapeRoom}
            onStartStudent={() => {
              sounds.playClick();
              setCurrentView('student-entry');
            }}
            onStartTeacher={() => {
              sounds.playClick();
              setCurrentView('teacher-dashboard');
            }}
            onExploreSample={() => {
              sounds.playClick();
              setCurrentMissionOrder(1);
              setCurrentView('mission');
            }}
          />
        )}

        {currentView === 'student-entry' && (
          <StudentEntry
            escapeRoom={escapeRoom}
            initialMissionOrder={currentMissionOrder}
            onJoinGame={handleJoinGame}
          />
        )}

        {currentView === 'mission' && (
          <MissionPlayer
            escapeRoom={escapeRoom}
            mission={currentMission}
            teamProgress={teamProgress}
            onMissionClear={handleMissionClear}
            onSubmitSolution={handleSubmitSolution}
            onGoToNextMission={nextOrder => {
              sounds.playClick();
              setCurrentMissionOrder(nextOrder);
            }}
            onGoToVault={() => {
              sounds.playClick();
              setCurrentView('vault');
            }}
            onLeaveRoom={() => setCurrentView('home')}
          />
        )}

        {currentView === 'vault' && (
          <FinalVaultRoom
            escapeRoom={escapeRoom}
            teamProgress={teamProgress}
            onSuccessEscape={() => {
              setTeamProgress(prev => ({ ...prev, isEscaped: true }));
              setActiveTeams(prev =>
                prev.map(t =>
                  t.teamName === teamProgress.teamName
                    ? { ...t, isEscaped: true, finishedAt: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
                    : t
                )
              );
            }}
            onBackToMissions={() => setCurrentView('mission')}
          />
        )}

        {currentView === 'teacher-dashboard' && (
          <TeacherDashboard
            escapeRoom={escapeRoom}
            activeTeams={activeTeams}
            onOpenRoomEditor={() => setIsRoomEditorOpen(true)}
            onSimulateTeamProgress={handleSimulateTeamProgress}
            onResetTeams={handleResetTeams}
            onLaunchStudentView={order => {
              sounds.playClick();
              setCurrentMissionOrder(order || 1);
              setCurrentView('mission');
            }}
            onOpenExplanationView={order => {
              sounds.playClick();
              setExplanationMissionOrder(order || 1);
              setCurrentView('teacher-explanation');
            }}
          />
        )}

        {currentView === 'teacher-explanation' && (
          <TeacherExplanationView
            escapeRoom={escapeRoom}
            mission={explanationMission}
            onSelectMission={order => setExplanationMissionOrder(order)}
            onBackToDashboard={() => {
              sounds.playClick();
              setCurrentView('teacher-dashboard');
            }}
            onLaunchStudentView={order => {
              sounds.playClick();
              setCurrentMissionOrder(order);
              setCurrentView('mission');
            }}
          />
        )}
      </main>

      {/* Retro Arcade Cabinet Joysticks & Buttons Deck */}
      <ArcadeCabinetDeck />
    </div>
  );
}
