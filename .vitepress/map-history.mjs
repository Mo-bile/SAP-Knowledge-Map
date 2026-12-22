// Keep archived filenames and labels independent of the current map catalog.
const initialMapSet = [
  { id: 'comprehensive', file: '01.comprehensive map.md', title: 'Comprehensive Map', description: 'SAP 전체 아키텍처' },
  { id: 'ddic', file: '02.DDIC.md', title: 'DDIC Map', description: '데이터 설계 및 접근 구조' },
  { id: 'abap', file: '03.ABAP program.md', title: 'ABAP Program Map', description: '실행 로직 및 메모리 흐름' },
  { id: 'open-sql', file: '04.Open SQL.md', title: 'Open SQL Map', description: 'DB 접근 및 데이터 조회 흐름' }
]

const screenMapSet = [
  ...initialMapSet,
  { id: 'screen', file: '05.Screen.md', title: 'Screen Map', description: '선택 화면의 동적 제어와 입력 검증' }
]

// Screen first appeared after the December 12 snapshot. Only its December 13
// copy completes the combined entry. Other December 13 URLs remain accessible.
const reportAndScreen = '2026.12.12~13 · Report와 선택 화면 흐름 개선 전'

// Keep intermediate snapshots routable for previously shared links.
export const snapshots = [
  {
    folder: 'history/2026-12-21/',
    label: '2026.12.21 · 일반 Dynpro와 모듈화 지도 추가 전',
    maps: screenMapSet
  },
  {
    folder: 'history/2026-12-13/',
    label: reportAndScreen,
    menuMapIds: ['screen'],
    maps: screenMapSet
  },
  {
    folder: 'history/2026-12-12-report/',
    label: '2026.12.12 · Report 실행 단계별 협력 설명 추가 전',
    maps: screenMapSet
  },
  {
    folder: 'history/2026-12-12/',
    label: reportAndScreen,
    maps: initialMapSet
  },
  {
    folder: 'history/2026-12-01/',
    label: '2026.12.01 · ABAP 메모리·조회·디버깅 관계 정리',
    maps: initialMapSet
  },
  {
    folder: 'history/2026-11-25/',
    label: '2026.11.25 · Open SQL 지도 추가 및 실행 흐름 정리',
    hasNodeLinks: false,
    maps: initialMapSet
  }
]

// Only the first, pre-change snapshot in each YYYY-MM-DD folder appears in the menu.
export const dailySnapshots = snapshots.filter(({ folder }) => /^history\/\d{4}-\d{2}-\d{2}\/$/.test(folder))
