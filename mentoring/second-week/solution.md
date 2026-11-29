---
title: 2주차 디버깅 해설 & 퀴즈 정답
description: 멘토용 디버깅 확인 포인트, 수정 코드와 핵심 개념 퀴즈 해설
prev: false
next: false
---

# 2주차 디버깅 해설 & 퀴즈 정답

## Part 1. 디버깅 실습 해설 & 수정 코드

### 구간 1. 이전 주문의 메뉴가 남는 이유

**원인:** 첫 번째 `APPEND` 직후 `CLEAR gs_menu.`가 누락되었습니다. `APPEND`는 Work Area를 인터널 테이블에 복사할 뿐, `gs_menu`를 비워주지 않습니다.

**디버거 확인 포인트:** `gt_menu` 2번 행(김철수)의 `menu`에 이전 행의 값인 `'짜장면'`이 남아 있습니다.

**수정 코드:** 첫 번째 `APPEND` 바로 아래에 `CLEAR gs_menu.`를 추가합니다.

```abap
gs_menu-name = '홍길동'.
gs_menu-menu = '짜장면'.
APPEND gs_menu TO gt_menu.
CLEAR gs_menu.

gs_menu-name = '김철수'. " 메뉴는 아직 미정
APPEND gs_menu TO gt_menu.
CLEAR gs_menu.
```

### 구간 2. 메뉴를 바꿨더니 이름이 사라지는 이유

**원인:** `MODIFY` 구문에 `TRANSPORTING menu`가 누락되었습니다. `CLEAR gs_menu.`로 초기화된 빈 `name`까지 행 전체에 덮어씁니다.

**디버거 확인 포인트:** `gt_menu` 1번 행의 `name`에 있던 `'홍길동'`이 공백으로 바뀝니다.

**수정 코드:** `menu` 필드만 변경하도록 지정합니다.

```abap
CLEAR gs_menu.
gs_menu-menu = '탕수육'.
MODIFY gt_menu FROM gs_menu INDEX 1 TRANSPORTING menu.
```

### 구간 3. 항공사 데이터가 다른 필드에 들어가는 이유

**원인:** `INTO TABLE`은 위치 기준으로 매핑합니다. 대상인 `SCARR` 구조의 첫 필드는 `MANDT`인데, 조회 결과는 `carrid`부터 시작하므로 필드가 밀립니다.

**디버거 확인 포인트:** `MANDT`에 항공사 코드(예: `'AA'`)가 들어가고, `CARRID`에는 항공사 이름 앞 3글자가 잘려 들어갑니다. 실제 값은 실습 시스템의 `SCARR` 데이터에 따라 확인합니다.

**수정 코드:** 이름이 같은 필드끼리 매핑하도록 변경합니다.

```abap
SELECT carrid carrname currcode
  FROM scarr
  INTO CORRESPONDING FIELDS OF TABLE gt_scarr1.
```

### 구간 4. 통화를 비웠는데 조회가 안 되는 이유

**원인:** `PARAMETERS`를 비워도 `=` 조건이 사라지지 않습니다. 빈 `pa_curr`는 통화가 공백인 행을 찾는 조건으로 적용됩니다.

**디버거 확인 포인트:** `pa_carr`에 `'LH'`를 넣었는데도 `gt_scarr2`는 0건입니다.

**수정 코드:** 통화를 선택 조건으로 바꾸고 `IN`으로 조회합니다. 비어 있는 선택 테이블은 모든 값을 허용합니다. 단, `carrid = pa_carr` 조건은 그대로 적용됩니다.

`SELECT-OPTIONS ... FOR`에는 참조할 데이터 객체가 필요하므로, 다음 두 방법 중 하나로 선언합니다. 기존 `pa_curr` 선언은 제거합니다.

**방법 1. 전역 Work Area 사용**

```abap
TABLES scarr.

PARAMETERS pa_carr TYPE scarr-carrid DEFAULT 'LH'.
SELECT-OPTIONS so_curr FOR scarr-currcode.
```

**방법 2. 명시적 변수 사용**

```abap
DATA gv_curr TYPE scarr-currcode.

PARAMETERS pa_carr TYPE scarr-carrid DEFAULT 'LH'.
SELECT-OPTIONS so_curr FOR gv_curr.
```

두 방법 모두 조회 구문은 다음과 같이 변경합니다.

```abap
SELECT *
  FROM scarr
  INTO TABLE gt_scarr2
  WHERE carrid   = pa_carr
    AND currcode IN so_curr.
```

## Part 2. 개념 퀴즈 정답 & 1줄 해설

1. **X** — `DELETE gt_scarr INDEX 1.`은 프로그램 메모리의 인터널 테이블 행만 지우며, 원본 DB 테이블은 건드리지 않습니다.

2. **X** — `CLEAR`는 변수를 없애지 않고, 변수 안의 값만 타입별 초기값(공백/0 등)으로 비웁니다.

3. **① `SELECT SINGLE ... INTO gs_scarr`** — 조건에 맞는 행을 최대 1건 조회해 Work Area에 담습니다. 다건 결과를 인터널 테이블에 담을 때는 `INTO TABLE`을 씁니다.

4. **② `INTO CORRESPONDING FIELDS OF TABLE`** — 순서가 아니라 필드 이름 기준으로 매핑해 밀림을 방지합니다.

5. **O** — 이 문자형 입력 필드는 기본적으로 대문자 변환이 적용되므로, 소문자를 유지하려면 `LOWER CASE` 옵션을 붙여야 합니다.

6. **② `RADIOBUTTON GROUP gr1`** — 체크박스는 중복 선택, 라디오 버튼은 같은 그룹 내 단일 선택입니다.

7. **O** — `PARAMETERS`의 `=`와 달리, `SELECT-OPTIONS`의 `IN`은 선택 테이블이 비어 있으면 모든 값을 허용합니다. 다른 조건이 없다면 전체 데이터가 조회됩니다.
