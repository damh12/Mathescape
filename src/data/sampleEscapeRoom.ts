import { EscapeRoom } from '../types';

export const sampleEscapeRoom: EscapeRoom = {
  id: 'circle-line-mystery',
  code: 'MATH-LINE-202',
  title: '원과 직선의 위치 관계 탐구',
  subject: '고등학교 수학',
  targetGrade: '고등학교 1학년',
  description: '원의 중심과 직선 사이의 거리 d 구하기, 반지름 r과의 비교, 접선 절편 k 도출의 3단계 탐구 방탈출입니다.',
  introStory: '거리 d와 반지름 r의 기하학적 관계를 탐구하여 3개의 암호 키를 획득하고 최종 금고를 해독하세요.',
  finalPasscode: '131',
  alternativePasscodes: ['1-3-1', '5', '131'],
  finalSuccessMessage: '🎉 탈출 성공! 기하학적 원리를 완벽하게 증명하여 마스터 금고를 해독했습니다.',
  operationMode: 'teacher_dispense',
  createdAt: '2026-11-11',
  mathSummary: {
    title: '원과 직선의 위치 관계 기하학적 정리',
    keyPoints: [
      '1단계: 점과 직선 사이의 거리 공식으로 중심 $O(0,0)$과 직선 사이의 거리 $d = \\frac{|k|}{\\sqrt{5}}$를 구합니다.',
      '2단계: 직선이 원에 한 점에서 접할 때는 중심거리 $d$와 반지름 $r$의 길이가 일치합니다 ($d = r$).',
      '3단계: 접할 때 $d = r = \\sqrt{2}$이므로 $\\frac{|k|}{\\sqrt{5}} = \\sqrt{2}$에서 $k = \\pm\\sqrt{10}$입니다.'
    ],
    coreFormulas: [
      {
        label: '중심거리 d 공식',
        formula: 'd = \\frac{|k|}{\\sqrt{5}}',
        desc: '중심 $O(0,0)$과 직선 $2x - y + k = 0$ 사이의 거리'
      },
      {
        label: '접선 조건',
        formula: 'd = r',
        desc: '중심거리와 반지름의 길이가 정확히 같음'
      },
      {
        label: '접할 때 k값',
        formula: 'k = \\pm\\sqrt{10}',
        desc: '$d = r = \\sqrt{2}$ 일 때의 직선 절편'
      }
    ]
  },
  missions: [
    {
      id: 'mission-1',
      order: 1,
      title: '미션 1: 중심과 직선 사이의 거리 d 구하기',
      story: '',
      question: '원의 중심 $O(0, 0)$과 직선 $2x - y + k = 0$ 사이의 거리 $d$를 점과 직선 사이의 거리 공식으로 올바르게 나타낸 식은 무엇일까요?',
      questionType: 'multiple_choice',
      options: [
        { id: '1', text: '① $d = \\frac{|k|}{\\sqrt{2^2 + (-1)^2}} = \\frac{|k|}{\\sqrt{5}}$' },
        { id: '2', text: '② $d = \\frac{|k|}{\\sqrt{2 + (-1)}} = |k|$' },
        { id: '3', text: '③ $d = \\frac{|k|}{2^2 + (-1)^2} = \\frac{|k|}{5}$' },
        { id: '4', text: '④ $d = \\frac{k}{\\sqrt{2^2 + 1^2}} = \\frac{k}{\\sqrt{5}}$' }
      ],
      correctAnswer: '1',
      acceptedAnswers: ['1', '①', 'option-1'],
      explanation: '① 점 $(x_1, y_1)$과 직선 $ax + by + c = 0$ 사이의 거리 공식은 $d = \\frac{|ax_1 + by_1 + c|}{\\sqrt{a^2 + b^2}}$ 입니다.\n② 원의 중심 $(0, 0)$과 직선 $2x - y + k = 0$의 계수 $a=2, b=-1, c=k$를 대입합니다.\n③ 따라서 $d = \\frac{|2(0) - 1(0) + k|}{\\sqrt{2^2 + (-1)^2}} = \\frac{|k|}{\\sqrt{5}}$ 가 됩니다.',
      hints: [
        {
          step: 1,
          title: '힌트',
          content: '점 $(0,0)$을 직선의 좌변에 대입하고, 분모에는 $x, y$ 계수의 제곱합의 제곱근 $\\sqrt{2^2 + (-1)^2}$을 계산하세요.'
        }
      ],
      passcodeClue: '단서 1\n[KEY 1 = 1]',
      stationClue: '1단계 연구소',
      interactiveTool: 'circle_tangent_lab',
      toolDefaultConfig: {
        circleRadius: 1.414,
        circleCenter: [0, 0],
        lineSlope: 2
      }
    },
    {
      id: 'mission-2',
      order: 2,
      title: '미션 2: 한 점에서 만날 때 (접선과 반지름)',
      story: '',
      question: '직선이 원 $x^2 + y^2 = 2$와 한 점에서 만날 때(접할 때), 원의 중심과 직선 사이의 거리 $d$와 반지름 $r$의 기하학적 관계는 무엇일까요?',
      questionType: 'multiple_choice',
      options: [
        { id: '1', text: '① $d < r$  (거리가 반지름보다 짧다)' },
        { id: '2', text: '② $d > r$  (거리가 반지름보다 길다)' },
        { id: '3', text: '③ $d = r$  (중심거리와 반지름이 정확히 같다)' },
        { id: '4', text: '④ $d = 2r$' }
      ],
      correctAnswer: '3',
      acceptedAnswers: ['3', '③', 'option-3'],
      explanation: '① 원 $x^2 + y^2 = 2$의 중심은 $O(0, 0)$, 반지름의 길이는 $r = \\sqrt{2}$ 입니다.\n② 직선이 원과 두 점에서 만나면 $d < r$, 만나지 않으면 $d > r$ 입니다.\n③ 직선이 원과 한 점에서 만날 때(접할 때)는 중심에서 직선에 내린 수선의 길이 $d$와 반지름 $r$이 정확히 일치하므로 $d = r$ 입니다.',
      hints: [
        {
          step: 1,
          title: '힌트',
          content: '왼쪽 도구에서 수선 $d$를 조작하여 직선이 원의 둘레를 스치듯 지나갈 때의 $d$와 반지름 $r=\\sqrt{2}$의 길이를 비교하세요.'
        }
      ],
      passcodeClue: '단서 2\n[KEY 2 = 3]',
      stationClue: '2단계 연구소',
      interactiveTool: 'circle_tangent_lab',
      toolDefaultConfig: {
        circleRadius: 1.414,
        circleCenter: [0, 0],
        lineSlope: 2
      }
    },
    {
      id: 'mission-3',
      order: 3,
      title: '미션 3: 접선 조건식을 통한 k값 도출',
      story: '',
      question: '반지름 $r = \\sqrt{2}$인 원에 직선 $y = 2x + k$가 접할 때($d = r$), 1단계의 식 $d = \\frac{|k|}{\\sqrt{5}} = \\sqrt{2}$를 만족하는 실수 $k$의 값은?',
      questionType: 'multiple_choice',
      options: [
        { id: '1', text: '① $k = \\pm\\sqrt{10}$' },
        { id: '2', text: '② $k = \\pm\\sqrt{5}$' },
        { id: '3', text: '③ $k = \\pm 10$' },
        { id: '4', text: '④ $k = \\pm 2$' }
      ],
      correctAnswer: '1',
      acceptedAnswers: ['1', '①', 'option-1'],
      explanation: '① 직선 $y = 2x + k$ (즉 $2x - y + k = 0$)가 원 $x^2 + y^2 = 2$ ($r = \\sqrt{2}$)에 접하므로 조건 $d = r$을 적용합니다.\n② 1단계에서 구한 중심거리 $d = \\frac{|k|}{\\sqrt{5}}$를 대입하면 $\\frac{|k|}{\\sqrt{5}} = \\sqrt{2}$ 입니다.\n③ 양변에 $\\sqrt{5}$를 곱하면 $|k| = \\sqrt{2} \\times \\sqrt{5} = \\sqrt{10}$ 이므로, 구하는 실수 $k$는 $k = \\pm\\sqrt{10}$ 입니다.',
      hints: [
        {
          step: 1,
          title: '힌트',
          content: '$\\frac{|k|}{\\sqrt{5}} = \\sqrt{2}$의 양변에 $\\sqrt{5}$를 곱하면 $|k| = \\sqrt{5 \\times 2} = \\sqrt{10}$이 됩니다.'
        }
      ],
      passcodeClue: '단서 3\n[KEY 3 = 1]',
      stationClue: '3단계 연구소',
      interactiveTool: 'circle_tangent_lab',
      toolDefaultConfig: {
        circleRadius: 1.414,
        circleCenter: [0, 0],
        lineSlope: 2
      }
    }
  ]
};
