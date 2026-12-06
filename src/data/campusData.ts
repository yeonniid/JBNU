export type SpotTag =
  | '#조용한카공'
  | '#콘센트필수'
  | '#단과대독서실'
  | '#빠른혼밥'
  | '#가성비'
  | '#휴식·디톡스'
  | '#팀플가능';

export type CrowdStatus = '여유' | '보통' | '혼잡';

export type SpotArea = '교내 독서실·도서관' | '교내 라운지·휴식' | '구정문·상권';

export interface Building {
  id: string;
  name: string;
  lat: number;
  lng: number;
}

export interface Spot {
  id: string;
  name: string;
  category: string;
  area: SpotArea;
  lat: number;
  lng: number;
  baseWait: number;
  isCommercial: boolean;
  defaultCrowd: CrowdStatus;
  plug: boolean;
  tags: SpotTag[];
  tip: string;
}

export interface CrowdReport {
  status: CrowdStatus;
  manualWait: number;
  updatedAt: number;
}

export interface EvaluatedSpot {
  spot: Spot;
  walkToSpot: number;
  walkToEnd: number;
  totalWalk: number;
  baseWait: number;
  peakPenalty: number;
  wait: number;
  usable: number;
  matchCount: number;
  crowdStatus: CrowdStatus;
  isUserReported: boolean;
}

export const TAG_OPTIONS: { id: SpotTag; label: string; description: string }[] = [
  { id: '#조용한카공', label: '#조용한카공', description: '정숙한 개인 학습' },
  { id: '#콘센트필수', label: '#콘센트필수', description: '노트북 충전 가능' },
  { id: '#단과대독서실', label: '#단과대독서실', description: '단과대·도서관 열람실' },
  { id: '#빠른혼밥', label: '#빠른혼밥', description: '짧은 공강 식사' },
  { id: '#가성비', label: '#가성비', description: '무료·교내 저비용' },
  { id: '#휴식·디톡스', label: '#휴식·디톡스', description: '산책·리프레시' },
  { id: '#팀플가능', label: '#팀플가능', description: '대화·조별 과제' },
];

export const TIME_PRESETS = [30, 45, 60, 90, 120] as const;

export const BUILDINGS: Building[] = [
  { id: 'edu', name: '사범대학 본관·과학관', lat: 35.8462, lng: 127.1281 },
  { id: 'jinsu', name: '진수당 (교양·전공)', lat: 35.84495, lng: 127.12835 },
  { id: 'human', name: '인문대학 1·2호관', lat: 35.84618, lng: 127.132 },
  { id: 'social', name: '사회과학대학', lat: 35.84675, lng: 127.13135 },
  { id: 'biz', name: '상과대학 본관·2호관', lat: 35.84825, lng: 127.12885 },
  { id: 'eng', name: '공과대학 1·7호관', lat: 35.8481, lng: 127.12665 },
  { id: 'nature', name: '자연과학대학', lat: 35.84735, lng: 127.1336 },
  { id: 'lib', name: '중앙도서관', lat: 35.84715, lng: 127.13005 },
];

export const SPOTS: Spot[] = [
  {
    id: 'edu_study',
    name: '사범대학 독서실 & 학습라운지',
    category: '단과대 독서실',
    area: '교내 독서실·도서관',
    lat: 35.84625,
    lng: 127.12805,
    baseWait: 0,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#가성비'],
    tip: '사범대·진수당 수업 직후 이동 시간 1~2분 컷! 임용·전공 공부 분위기가 잡혀 있어 짧은 공강에도 몰입도가 높아요.',
  },
  {
    id: 'human_study',
    name: '인문대학 독서실 & 북라운지',
    category: '단과대 독서실',
    area: '교내 독서실·도서관',
    lat: 35.84622,
    lng: 127.13205,
    baseWait: 0,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#가성비'],
    tip: '인문대·사회대 연강 시 최고의 동선. 외부 카페 비용 없이 조용히 독서와 필기 정리에 집중할 수 있어요.',
  },
  {
    id: 'biz_study',
    name: '상과대학 독서실 (경상대 학습공간)',
    category: '단과대 독서실',
    area: '교내 독서실·도서관',
    lat: 35.84828,
    lng: 127.1289,
    baseWait: 0,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#가성비'],
    tip: '북측 캠퍼스(상대·중도·공대) 수업 동선에 최적화. 좌석 간격이 넓고 콘센트 접근성이 우수해요.',
  },
  {
    id: 'eng_study',
    name: '공과대학 독서실 & 7호관 라운지',
    category: '단과대 독서실',
    area: '교내 독서실·도서관',
    lat: 35.84815,
    lng: 127.1267,
    baseWait: 0,
    isCommercial: false,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#팀플가능'],
    tip: '공대·구정문 수업 사이 이동 손실을 줄여줘요. 노트북 충전과 팀 프로젝트 논의 모두 수월한 편입니다.',
  },
  {
    id: 'lib',
    name: '중앙도서관 1층 학습라운지',
    category: '도서관 · 학습라운지',
    area: '교내 독서실·도서관',
    lat: 35.84712,
    lng: 127.13005,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#가성비', '#휴식·디톡스'],
    tip: '타자 타이핑 가능한 노트북 존과 열람실이 분리되어 있어 짧은 공강에도 부담 없이 자리 잡기 좋아요.',
  },
  {
    id: 'lib4',
    name: '중앙도서관 4층 일반열람실',
    category: '도서관 · 개인 열람',
    area: '교내 독서실·도서관',
    lat: 35.84712,
    lng: 127.13005,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#가성비'],
    tip: '칸막이형·노트북 열람대가 있는 개인 학습 공간입니다. 좌석 배정 및 출입 조건을 먼저 확인하세요.',
  },
  {
    id: 'lib2',
    name: '중앙도서관 2층 정보공유공간(LC)',
    category: '도서관 · 디지털 학습',
    area: '교내 독서실·도서관',
    lat: 35.84712,
    lng: 127.13005,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#팀플가능', '#가성비'],
    tip: '개인학습실(Carrel), 스마트 테이블, 노트북 열람대 등 디지털 학습 인프라가 잘 갖춰진 공간입니다.',
  },
  {
    id: 'lib3',
    name: '중앙도서관 3층 인문사회자료실',
    category: '도서관 · 자료 열람',
    area: '교내 독서실·도서관',
    lat: 35.84712,
    lng: 127.13005,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: false,
    tags: ['#조용한카공', '#단과대독서실', '#휴식·디톡스', '#가성비'],
    tip: '인문·사회·언어·역사 분야 자료를 찾아 읽거나 과제 레퍼런스를 조사하기에 가장 정숙합니다.',
  },
  {
    id: 'group',
    name: '중앙도서관 3층 그룹학습실',
    category: '도서관 · 협업 학습',
    area: '교내 독서실·도서관',
    lat: 35.84712,
    lng: 127.13005,
    baseWait: 4,
    isCommercial: false,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#팀플가능', '#콘센트필수', '#가성비'],
    tip: '그룹학습실은 사전 예약 또는 이용 신청 조건이 있을 수 있으니 도서관 앱/안내를 먼저 확인하세요.',
  },
  {
    id: 'lib2nd',
    name: '제2도서관',
    category: '도서관 · 학습',
    area: '교내 독서실·도서관',
    lat: 35.84762,
    lng: 127.13062,
    baseWait: 3,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#가성비'],
    tip: '중앙도서관 본관보다 한적할 때가 많아 집중 공강에 좋습니다. 방문 전 개방 구역을 확인하세요.',
  },
  {
    id: 'learning',
    name: '학습도서관',
    category: '도서관 · 열람',
    area: '교내 독서실·도서관',
    lat: 35.84782,
    lng: 127.12972,
    baseWait: 3,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#가성비'],
    tip: '상대·중도 인근에서 조용한 열람 좌석을 찾을 때 유용한 별도 도서관 시설입니다.',
  },
  {
    id: 'han',
    name: '한승헌도서관 (법학전문도서관)',
    category: '법학도서관 · 열람실',
    area: '교내 독서실·도서관',
    lat: 35.84755,
    lng: 127.13215,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수', '#가성비'],
    tip: '인문대·사회대·자연대 동선의 숨은 명당! 평일 09~18시 운영(주말·공휴일 휴관)이므로 운영 시간을 확인하세요.',
  },
  {
    id: 'medical',
    name: '의학도서관 열람실',
    category: '분관 도서관 · 열람',
    area: '교내 독서실·도서관',
    lat: 35.8491,
    lng: 127.13625,
    baseWait: 3,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#단과대독서실', '#콘센트필수'],
    tip: '의학·보건 분야 중심 분관으로 매우 정숙합니다. 이용 대상 및 출입 조건을 먼저 확인하세요.',
  },
  {
    id: 'second_main',
    name: '제2본관 1층 학생라운지 & 휴게공간',
    category: '교내 라운지',
    area: '교내 라운지·휴식',
    lat: 35.84665,
    lng: 127.12905,
    baseWait: 0,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#콘센트필수', '#팀플가능', '#휴식·디톡스', '#가성비'],
    tip: '사범대·중도·인문대 한가운데 위치! 점심시간에 구정문까지 나가기 애매할 때 30분 공강 활용 최적지예요.',
  },
  {
    id: 'jin',
    name: '진수당 1층 북카페 & 라운지',
    category: '교내 카페',
    area: '교내 라운지·휴식',
    lat: 35.84502,
    lng: 127.12848,
    baseWait: 3,
    isCommercial: true,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#가성비'],
    tip: '교내 카페 중 가성비와 접근성이 우수해요. 진수당·사범대 수업 직전 커피 테이크아웃 및 카공 명소입니다.',
  },
  {
    id: 'team',
    name: '인터내셔널센터(뉴실크로드) 라운지·카페',
    category: '교내 라운지 · 카페',
    area: '교내 라운지·휴식',
    lat: 35.84545,
    lng: 127.12715,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#팀플가능', '#휴식·디톡스'],
    tip: '개방감 있는 통창 뷰와 쾌적한 좌석. 구정문과 진수당 사이에서 노트북 작업이나 조별 회의를 하기 좋아요.',
  },
  {
    id: 'sky',
    name: '인터내셔널센터 스카이라운지',
    category: '교내 휴식 라운지',
    area: '교내 라운지·휴식',
    lat: 35.84545,
    lng: 127.12715,
    baseWait: 1,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: false,
    tags: ['#휴식·디톡스', '#가성비'],
    tip: '뉴실크로드센터 4층 옥상 휴게공간입니다. 바람 쐬며 리프레시하기 좋으나 실제 개방 여부를 확인하세요.',
  },
  {
    id: 'tree',
    name: '느티나무카페',
    category: '교내 카페',
    area: '교내 라운지·휴식',
    lat: 35.84595,
    lng: 127.12705,
    baseWait: 4,
    isCommercial: true,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#가성비'],
    tip: '사범대·공대 동선에서 음료와 짧은 휴식을 교내에서 해결하고 싶을 때 부담 없는 선택지예요.',
  },
  {
    id: 'yard',
    name: '제1학생회관 휴게공간',
    category: '교내 휴식 · 식사',
    area: '교내 라운지·휴식',
    lat: 35.84415,
    lng: 127.12625,
    baseWait: 2,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: false,
    tags: ['#가성비', '#휴식·디톡스', '#빠른혼밥'],
    tip: '가볍게 쉬거나 간단한 간식·학식을 빠르게 해결하기 좋은 교내 대안 공간이에요.',
  },
  {
    id: 'plaza',
    name: '건지광장 & 문회루 산책 벤치',
    category: '야외 · 휴식',
    area: '교내 라운지·휴식',
    lat: 35.84635,
    lng: 127.12925,
    baseWait: 0,
    isCommercial: false,
    defaultCrowd: '여유',
    plug: false,
    tags: ['#휴식·디톡스', '#가성비'],
    tip: '스마트폰 화면에서 눈을 떼고 햇빛과 바람을 쐬며 머리를 환기하기 좋은 캠퍼스 중앙 녹지예요.',
  },
  {
    id: 'star',
    name: '구정문 스타벅스 전북대점',
    category: '구정문 카페',
    area: '구정문·상권',
    lat: 35.84655,
    lng: 127.12448,
    baseWait: 6,
    isCommercial: true,
    defaultCrowd: '혼잡',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#팀플가능'],
    tip: '점심 피크엔 사이렌 오더 필수! 2층 안쪽 테이블에 콘센트가 집중되어 있으며, 공강 60분 이상일 때 추천해요.',
  },
  {
    id: 'sub',
    name: '구정문 써브웨이 전북대점',
    category: '구정문 혼밥',
    area: '구정문·상권',
    lat: 35.84612,
    lng: 127.12422,
    baseWait: 5,
    isCommercial: true,
    defaultCrowd: '보통',
    plug: false,
    tags: ['#빠른혼밥', '#가성비'],
    tip: '45~60분 공강에도 안정적인 한 끼가 가능해요. 앱 미리주문 이용 시 대기 시간을 크게 줄일 수 있습니다.',
  },
  {
    id: 'mom',
    name: '구정문 맘스터치 전북대점',
    category: '구정문 혼밥',
    area: '구정문·상권',
    lat: 35.84568,
    lng: 127.12462,
    baseWait: 7,
    isCommercial: true,
    defaultCrowd: '혼잡',
    plug: false,
    tags: ['#빠른혼밥', '#가성비'],
    tip: '조리·점심 피크 시간에는 대기 변동이 큰 편이라 60분 이상 여유가 있을 때 방문하는 것을 권장합니다.',
  },
  {
    id: 'local_cafe',
    name: '구정문 골목 로스터리 개인카페',
    category: '구정문 카페',
    area: '구정문·상권',
    lat: 35.84585,
    lng: 127.12385,
    baseWait: 2,
    isCommercial: true,
    defaultCrowd: '여유',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#휴식·디톡스'],
    tip: '대형 프랜차이즈의 소음을 피해 조용히 에세이를 쓰거나 전공 서적을 읽기 좋은 골목 아지트예요.',
  },
  {
    id: 'planA',
    name: '플랜에이스터디카페 전북대센터',
    category: '스터디카페 · 구정문',
    area: '구정문·상권',
    lat: 35.84605,
    lng: 127.12355,
    baseWait: 3,
    isCommercial: true,
    defaultCrowd: '보통',
    plug: true,
    tags: ['#조용한카공', '#콘센트필수', '#팀플가능'],
    tip: '유료 스터디카페입니다. 긴 공강에 집중 작업이 필요할 때 이용권 및 좌석 상황을 확인하고 방문하세요.',
  },
];

export function isRealTimeLunchPeak(date: Date = new Date()): boolean {
  const mins = date.getHours() * 60 + date.getMinutes();
  return mins >= 11 * 60 + 40 && mins <= 13 * 60 + 10;
}

export function calcWalkMinutes(
  lat1: number,
  lng1: number,
  lat2: number,
  lng2: number
): number {
  const R = 6371e3;
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) ** 2;
  const dist = R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  // 1.2x sidewalk detour factor at ~72m/min walking pace
  return Math.max(1, Math.round((dist * 1.2) / 72));
}
