---
title: 2주차 디버깅 해설 & 퀴즈 정답
description: 멘토용 디버깅 확인 포인트, 수정 코드와 핵심 개념 퀴즈 해설
prev: false
next: false
---

# 디버깅 해설 & 퀴즈 정답

## Part 1. 디버깅 실습 해설 & 수정 코드

| 구간 | 문제 위치 & 원인 | 디버거 확인 포인트 | 수정 코드 |
| --- | --- | --- | --- |
| **[구간 1]** | 첫 번째 `APPEND` 직후 **`CLEAR gs_menu.` 누락**<br><br>`APPEND`는 복사만 할 뿐 작업대(`gs_menu`)를 비워주지 않음 | `gt_menu` 2번 행(`김철수`)의 `menu`에 이전 행 값 `'짜장면'`이 남아있음 | 첫 번째 `APPEND gs_menu TO gt_menu.` 바로 아래에<br><br>`CLEAR gs_menu.` 추가 |
| **[구간 2]** | `MODIFY` 구문에 **`TRANSPORTING menu` 누락**<br><br>`gs_menu`의 빈 `name`까지 통째로 덮어씌움 | `gt_menu` 1번 행의 `name`(`홍길동`)이 공백으로 날아감 | `MODIFY gt_menu FROM gs_menu INDEX 1 TRANSPORTING menu.` |
| **[구간 3]** | **`INTO TABLE` 위치 기준 매핑 사용**<br><br>`SCARR`의 첫 컬럼은 `MANDT`인데 `carrid`부터 순서대로 밀어 넣음 | `MANDT` 칸에 `'AA'`, `CARRID` 칸에 항공사 이름 앞 3글자가 잘려 들어감 *(※ 활성화 시 컬럼 수 불일치 경고는 무시하고 실행)* | `INTO CORRESPONDING FIELDS OF TABLE gt_scarr1.` |
| **[구간 4]** | **`PARAMETERS`의 `=` 조건에 빈 값 입력**<br><br>비워둔 `pa_curr`가 `currcode = ''`(공백) 조건으로 걸림 | `'LH'`를 넣었는데도 `gt_scarr2`가 **0건** 조회됨 | **핵심 원리:** `SELECT-OPTIONS ... FOR`는 메모리에 올라간 실제 변수를 참조해야 함 (`pa_carr`는 `PARAMETERS` 유지)<br><br>**방법 1 (전역 WA):** `TABLES scarr.` ➔ `SELECT-OPTIONS so_curr FOR scarr-currcode.`<br><br>**방법 2 (명시적 변수):** `DATA gv_curr TYPE scarr-currcode.` ➔ `SELECT-OPTIONS so_curr FOR gv_curr.`<br><br>이후 `WHERE` 절을 `AND currcode IN so_curr.`로 변경 |

**`[구간 4]` 마무리 정리 포인트 (`PARAMETERS` 오해 방지)**

| 구분 | 언제 쓰나? (용도 차이) | 예시 |
| --- | --- | --- |
| **`PARAMETERS`** | **값 1개만 딱 받아야 할 때** (필수 기준값 · UI 옵션) | 기준 코드 1개, 체크박스(`AS CHECKBOX`), 라디오 버튼(`RADIOBUTTON GROUP`) |
| **`SELECT-OPTIONS`** | **검색 필터**로 쓸 때 (비우면 전체 · 여러 개 · 구간) | 조회 기간(From~To), 선택적 검색 조건(통화·항공사 목록) |

> **핵심 정리:** `PARAMETERS`는 **'값 1개나 버튼 옵션'** 담당이고, `SELECT-OPTIONS`는 **'비워두면 전체 조회되는 검색 필터'** 담당입니다. 우열의 문제가 아니라 용도 차이이므로 실무에서도 한 화면에 둘을 역할에 맞게 섞어 씁니다.

---

## Part 2. 개념 퀴즈 정답 & 1줄 해설 (O 5개 / X 5개)

1. **X** — `DELETE gt_scarr`는 메모리(임시 작업대)의 행만 삭제하며, 원본 DB 테이블(`SCARR`)은 건드리지 않습니다.
2. **O** — `gs_menu`는 이미 메모리에 생성된 실제 변수(Data Object)이므로 `TYPE`이 아니라 `LIKE TABLE OF`로 참조합니다.
3. **X** — `CLEAR`는 메모리 방을 없애는 게 아니라, 방은 유지한 채 안에 든 값만 초기값(공백/0)으로 비웁니다.
4. **O** — `INSERT ... INDEX 2`는 덮어쓰기가 아니라 기존 2·3번 행을 한 칸씩 뒤로 밀어내고 2번 자리에 끼워 넣습니다.
5. **O** — `READ TABLE ... WITH KEY`는 `WHERE` 절과 달리 조건 사이에 `AND`를 쓰지 않고 공백으로 나열합니다.
6. **X** — 일반 `INTO TABLE`은 컬럼 순서(위치) 기준으로 넣으므로 `MANDT` 때문에 값이 밀립니다. 이름 기준 매핑은 `INTO CORRESPONDING FIELDS OF TABLE`을 써야 합니다.
7. **X** — `LOWER CASE` 옵션이 없으면 ABAP 입력 필드는 소문자를 자동으로 대문자(`'ABC@TEST.COM'`)로 변환합니다.
8. **O** — `SELECT-OPTIONS`는 `SIGN`, `OPTION`, `LOW`, `HIGH` 4개 컬럼을 가진 Range Table(인터널 테이블)을 생성합니다.
9. **X** — `SELECT-OPTIONS`는 `TYPE`이 아니라 `FOR`를 쓰며, 뒤에는 메모리에 선언된 변수(`TABLES` 또는 `DATA`)가 와야 합니다.
10. **O** — `PARAMETERS`의 `=`와 달리 `SELECT-OPTIONS`의 `IN`은 입력 테이블이 비어 있으면 조건을 생략해 전체 데이터를 조회합니다.
