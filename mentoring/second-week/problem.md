---
title: 2주차 디버깅 실습 & 개념 퀴즈
description: Work Area와 Internal Table 가공, Open SQL 조회 조건을 디버거로 확인하는 멘토링 실습
---

# 2주차 디버깅 실습 & 개념 퀴즈

## Part 1. 디버깅 실습 — 이상한 결과 찾아내기

아래 코드를 실행(F8)한 뒤, 각 `BREAK-POINT.`에서 멈춰 변수와 테이블 내부 값을 확인해 보세요.

::: tip 실행 조건
실행 화면에서 `pa_carr`는 `'LH'`로 두고, `pa_curr`는 **비워둔 상태**로 실행합니다.
:::

```abap
REPORT z_mentoring_debug_week2.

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
CLEAR : gs_menu, gt_menu.

gs_menu-name = '홍길동'.
gs_menu-menu = '짜장면'.
APPEND gs_menu TO gt_menu.

gs_menu-name = '김철수'. " 메뉴는 아직 미정
APPEND gs_menu TO gt_menu.
CLEAR gs_menu.

BREAK-POINT. " [체크 1] gt_menu 2번 행(김철수) 확인

*=====================================================================*
* [구간 2] 1번 행(홍길동)의 메뉴를 '탕수육'으로 변경
*=====================================================================*
CLEAR gs_menu.
gs_menu-menu = '탕수육'.
MODIFY gt_menu FROM gs_menu INDEX 1.

BREAK-POINT. " [체크 2] gt_menu 1번 행(홍길동) 확인

*=====================================================================*
* [구간 3] 항공사 코드·이름·통화 조회
*=====================================================================*
SELECT carrid carrname currcode
  FROM scarr
  INTO TABLE gt_scarr1.

BREAK-POINT. " [체크 3] gt_scarr1 내부 데이터 확인

*=====================================================================*
* [구간 4] 입력 조건에 맞는 항공사 조회
*=====================================================================*
SELECT *
  FROM scarr
  INTO TABLE gt_scarr2
  WHERE carrid   = pa_carr
    AND currcode = pa_curr.

BREAK-POINT. " [체크 4] gt_scarr2 조회 건수 확인
```

## Part 2. 핵심 개념 퀴즈 (OX & 2지선다)

1. **[O / X]** `DELETE gt_scarr INDEX 1.`을 실행하면, 메모리(`gt_scarr`)뿐만 아니라 실제 DB 테이블(`SCARR`)의 1번 데이터도 함께 삭제된다.

2. **[O / X]** `CLEAR gs_menu.`를 실행하면 `gs_menu` 변수가 메모리에서 완전히 사라져서, 그 아래 줄부터는 다시 `DATA`로 선언해야 쓸 수 있다.

3. **[2지선다]** DB에서 조건에 맞는 데이터 **딱 1건**만 가져와 `Work Area(gs_scarr)`에 담고 싶을 때 쓰는 구문은?

   - ① `SELECT SINGLE ... INTO gs_scarr`
   - ② `SELECT ... INTO TABLE gs_scarr`

4. **[2지선다]** `SELECT carrid carrname FROM scarr ...`처럼 일부 컬럼만 골라 `SCARR` 구조의 인터널 테이블에 담을 때, `MANDT` 밀림을 막으려면 어떤 옵션을 써야 할까?

   - ① `INTO TABLE`
   - ② `INTO CORRESPONDING FIELDS OF TABLE`

5. **[O / X]** `PARAMETERS pa_email TYPE c LENGTH 30.`으로 화면을 만들고 사용자가 소문자 `'abc@test.com'`을 입력하면, 별도 옵션이 없을 때 자동으로 대문자(`'ABC@TEST.COM'`)로 변환된다.

6. **[2지선다]** 화면에서 여러 옵션 중 **하나만 선택**하게 만들고 싶을 때 사용하는 요소와 짝꿍 옵션은?

   - ① `AS CHECKBOX`
   - ② `RADIOBUTTON GROUP gr1`

7. **[O / X]** `SELECT-OPTIONS so_carr FOR scarr-carrid.`를 선언하고 실행 화면에서 아무 값도 입력하지 않은 채 `WHERE carrid IN so_carr`로 조회하면, 조건이 없는 것처럼 동작해 **전체 데이터**가 조회된다.
