---
title: 2주차 디버깅 실습 & 개념 퀴즈
description: Work Area와 Internal Table 가공, Open SQL 조회 조건을 디버거로 확인하는 멘토링 실습
---

# 2주차 디버깅 실습 & 핵심 개념 퀴즈

## Part 1. 디버깅 실습 — 기대 결과와 다른 원인 찾아 고치기

1. 본인의 연습 프로그램(`REPORT` 줄 아래)에 코드를 복사해 활성화(`Ctrl+F3`)합니다.
2. **`CLEAR : gs_menu, gt_menu.`** 줄 왼쪽 회색 여백을 클릭해 빨간 점(브레이크포인트)을 찍고 실행(`F8`)합니다. *(실행 화면에서 `pa_carr`는 `'LH'`로 두고, `pa_curr`는 **비워둔 상태**로 실행)*
3. 디버거에서 `F5`(한 줄씩 실행)로 내려가며 각 구간의 **요구사항**과 실제 메모리 값을 비교하고, 원인을 찾아 코드를 수정해 보세요.

### 구간별 요구사항

아래 4개 구간은 모두 **의도와 다르게 동작하는 버그**가 하나씩 숨어 있습니다. 디버깅(`F5`)으로 메모리 값을 직접 확인해 이상한 점을 찾고 수정해 보세요.

* **[구간 1]** 홍길동(짜장면), 김철수(메뉴 미정) 2명의 주문 내역을 `gt_menu`에 담는다.
* **[구간 2]** 홍길동의 메뉴를 `'탕수육'`으로 수정한다.
* **[구간 3]** `SCARR`에서 항공사 코드·이름·통화를 조회해 `gt_scarr1`에 담는다.
* **[구간 4]** 항공사(`pa_carr`)는 1개만 입력받고, 통화(`pa_curr`)는 비워두면 모든 통화를 대상으로 조회한다.

```abap
*--- 화면 입력 (실행 시 pa_carr = 'LH' 입력, pa_curr는 비워두기) ---*
PARAMETERS : pa_carr TYPE scarr-carrid DEFAULT 'LH',
             pa_curr TYPE scarr-currcode.

*--- 변수 및 테이블 선언 ---*
DATA : BEGIN OF gs_menu,
         name(20),
         menu(30),
       END OF gs_menu,
       gt_menu LIKE TABLE OF gs_menu.

DATA : gt_scarr1 TYPE TABLE OF scarr,
       gt_scarr2 TYPE TABLE OF scarr.

*=====================================================================*
* [구간 1] 메뉴 주문 리스트 작성
*=====================================================================*
CLEAR : gs_menu, gt_menu.   " <--- 여기에 빨간 점(브레이크포인트) 찍고 F5로 진행

gs_menu-name = '홍길동'.
gs_menu-menu = '짜장면'.
APPEND gs_menu TO gt_menu.

gs_menu-name = '김철수'.    " 메뉴는 아직 미정
APPEND gs_menu TO gt_menu.
CLEAR gs_menu.

*=====================================================================*
* [구간 2] 1번 행(홍길동)의 메뉴를 '탕수육'으로 변경
*=====================================================================*
CLEAR gs_menu.
gs_menu-menu = '탕수육'.
MODIFY gt_menu FROM gs_menu INDEX 1.

*=====================================================================*
* [구간 3] 항공사 코드·이름·통화 조회
*=====================================================================*
SELECT carrid carrname currcode
  FROM scarr
  INTO TABLE gt_scarr1.

*=====================================================================*
* [구간 4] 입력 조건에 맞는 항공사 조회
*=====================================================================*
SELECT *
  FROM scarr
  INTO TABLE gt_scarr2
  WHERE carrid   = pa_carr
    AND currcode = pa_curr.

WRITE '실습 완료'.

```

---

## Part 2. 핵심 개념 O/X 퀴즈 (10문항)

아래 문장이 맞으면 **O**, 틀리면 **X**를 고르고 그 이유를 한 줄로 생각해 보세요.

1. `DELETE gt_scarr INDEX 1.`을 실행하면, 메모리(`gt_scarr`)뿐만 아니라 실제 DB 테이블(`SCARR`)의 1번 데이터도 함께 삭제된다.
2. `DATA gs_menu TYPE scarr.`를 먼저 선언했다면, 다음 줄에 `DATA gt_menu LIKE TABLE OF gs_menu.`라고 써서 인터널 테이블을 선언할 수 있다.
3. `CLEAR gs_menu.`를 실행하면 `gs_menu` 변수가 메모리에서 사라지므로, 아래 줄에서 다시 쓰려면 `DATA`로 새로 선언해야 한다.
4. `gt_menu`에 이미 3행이 들어있을 때 `INSERT gs_menu INTO gt_menu INDEX 2.`를 실행하면, 기존 2번 행은 3번으로 밀려나고 총 4행이 된다.
5. `READ TABLE gt_menu INTO gs_menu WITH KEY name = '홍길동' menu = '짜장면'.`처럼 조건 사이에 `AND`를 쓰지 않아도 정상 동작한다.
6. `SELECT carrid carrname FROM scarr INTO TABLE gt_scarr.`를 실행하면, `carrid`와 `carrname`이 `gt_scarr`의 같은 이름의 컬럼으로 찾아 들어간다.
7. `PARAMETERS pa_email TYPE c LENGTH 30.`으로 만든 화면에 `'abc@test.com'`을 입력하고 실행하면, 변수 `pa_email`에는 `'abc@test.com'`이 들어간다.
8. `SELECT-OPTIONS`로 선언한 `so_carr`는 단일 변수가 아니라, 내부적으로 여러 행을 담을 수 있는 인터널 테이블이다.
9. `SELECT-OPTIONS so_carr TYPE scarr-carrid.`처럼 `TYPE` 키워드로 DDIC 테이블의 필드를 바로 참조해 선언할 수 있다.
10. `SELECT-OPTIONS` 입력창을 비워둔 채 `WHERE carrid IN so_carr`로 조회하면 전체 데이터가 조회된다.
