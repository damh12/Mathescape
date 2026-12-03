export type QuestionType = 'multiple_choice' | 'short_answer' | 'numeric' | 'ox';

export type InteractiveToolType = 'circle_tangent_lab' | 'geogebra_embed' | 'two_circles_lab' | 'none';

export type OperationMode = 'teacher_dispense' | 'station_hunt';

export interface QuestionOption {
  id: string;
  text: string;
}

export interface MissionHint {
  step: number;
  title: string;
  content: string;
  formulaNote?: string;
}

export interface Mission {
  id: string;
  order: number;
  title: string;
  story: string;
  question: string;
  questionType: QuestionType;
  options?: QuestionOption[]; // For multiple_choice and ox
  correctAnswer: string; // trimmed lowercase comparison or option id
  acceptedAnswers?: string[]; // alternative formats e.g. "24", "+24"
  explanation: string;
  hints: MissionHint[];
  passcodeClue: string; // The secret character or value awarded upon clear, e.g. "α = 24"
  stationClue: string; // E.g., "과학실 앞 게시판 1번 구역"
  interactiveTool: InteractiveToolType;
  toolDefaultConfig?: {
    circleRadius?: number;
    circleCenter?: [number, number];
    pointP?: [number, number];
    lineSlope?: number;
    secondaryCircle?: {
      center: [number, number];
      radius: number;
    };
  };
}

export interface EscapeRoom {
  id: string;
  code: string; // E.g. "MATH-7701"
  title: string;
  subject: string; // E.g. "고1 공통수학 - 원의 방정식과 직선의 위치 관계"
  targetGrade: string; // E.g. "중3 ~ 고1"
  description: string;
  introStory: string;
  finalPasscode: string; // E.g. "222" or "24-30-40-20-168"
  alternativePasscodes?: string[];
  finalSuccessMessage: string;
  mathSummary: {
    title: string;
    keyPoints: string[];
    coreFormulas: { label: string; formula: string; desc: string }[];
  };
  missions: Mission[];
  operationMode: OperationMode; // 'teacher_dispense' (교사 제공) or 'station_hunt' (교실 배치)
  createdAt: string;
}

export interface SolutionSubmission {
  missionId: string;
  missionOrder: number;
  missionTitle: string;
  imageDataUrl: string;
  submittedAt: string;
  selectedAnswer?: string;
  isCorrect?: boolean;
}

export interface TeamProgress {
  teamName: string;
  roomCode: string;
  currentMissionIndex: number; // 0-based
  completedMissions: {
    missionId: string;
    clearedAt: string;
    attempts: number;
    hintsUsed: number;
    awardedClue: string;
  }[];
  usedHints: Record<string, number[]>; // missionId -> array of revealed hint steps
  submittedSolutions?: Record<string, SolutionSubmission>; // missionId -> drawn solution submission
  startedAt: string;
  finishedAt?: string;
  isEscaped: boolean;
  score: number;
  needsTeacherApproval?: boolean; // Waiting for next QR from teacher
}

export interface ClassroomStats {
  totalTeams: number;
  completedTeams: number;
  averageClearTimeMinutes: number;
  missionClearRates: Record<string, number>;
}
