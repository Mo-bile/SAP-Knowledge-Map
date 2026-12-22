# 5주차 멘토링 실습 — Subroutine과 Function Module

**12월 14일~18일 · Classic ABAP**

## O/X 퀴즈

1차 답을 기록한 뒤 2차를 풉니다. X로 판단한 문장은 틀린 부분을 고쳐 씁니다. FM은 Function Module을 뜻합니다.

### 1차 · 개념 확인

1. 하나의 ABAP 프로그램에서 `_F` INCLUDE에 정의한 `FORM`은 `_TOP`에 선언한 전역변수를 직접 읽을 수 있다. (O / X)
2. `PERFORM`은 호출부의 변수명과 `FORM`의 매개변수명이 같은 것끼리 연결한다. (O / X)
3. `FORM test USING pv_amt.`에서 `pv_amt`에 대입해도 호출자가 넘긴 숫자 변수의 값은 보존된다. (O / X)
4. 타입을 생략한 `FORM` 매개변수는 호출할 때 실제 인자의 타입 속성을 이어받는다. (O / X)
5. FM의 Import 탭에 정의한 회사코드에 값을 넘기려면 호출부의 `EXPORTING`에 적는다. (O / X)
6. FM이 예외 없이 끝나면 조회한 전표 품목이 한 건 이상임을 보장한다. (O / X)

### 2차 · 실행 상황 판단

7. FM의 Export 탭에 `EV_MSG`를 정의했다면 호출부도 `EXPORTING ev_msg = gv_msg`로 메시지를 받는다. (O / X)
8. `TYPE c LENGTH 4`인 변수를 `CHANGING VALUE(pv_grade)`로 전달했다. 서브루틴이 마지막으로 `pv_grade = 'HIGH'.`를 실행하고 정상 종료하면 호출자의 변수에 `'HIGH'`가 남는다. (O / X)
9. 프로그램 A가 `pa_bukrs`를 선언했으므로 별도 Function Group의 FM에서도 그 이름만 적으면 A의 입력값을 읽을 수 있다. (O / X)
10. 같은 FM의 `EXPORTING` 안에서 `iv_bukrs = pa_bukrs`와 `iv_gjahr = pa_gjahr` 두 줄의 위치만 맞바꿔도 각각 같은 값이 전달된다. (O / X)
11. `FORM`의 매개변수 `pv_amt`에 타입을 지정하지 않았다. 정수 변수 `lv_total`에 `pv_amt`를 더할 때, 전달한 문자값 `'ABC'`는 자동으로 숫자 0으로 처리된다. (O / X)
12. `gt_docu`에 3행이 있다. 다음 코드에서 `WRITE`의 출력값은 3이다. (O / X)

    **호출 프로그램**

    ```abap
    DATA lv_count TYPE i.

    CLEAR pa_belnr.
    CALL FUNCTION 'Z_GET_DOCU'
      EXPORTING iv_belnr = pa_belnr
      TABLES    et_docu  = gt_docu.

    DESCRIBE TABLE gt_docu LINES lv_count.
    WRITE lv_count.
    ```

    **`Z_GET_DOCU` 내부**

    ```abap
    IF iv_belnr IS INITIAL.
      RETURN.
    ENDIF.

    REFRESH et_docu.
    ```

## 실습 진행 방법

두 문제는 독립적으로 풉니다. 각 프로그램의 `REPORT` 아래에 제공 코드를 넣고, 문제 1의 STEP 1에 따라 프로그램마다 세 개의 INCLUDE로 나눕니다. 문제 1의 기준 변경 전후 결과와 문제 2의 두 프로그램 실행 결과를 함께 제출하세요.

## 문제 1. 하나의 ABAP 프로그램에서 품목과 합계의 등급 판정하기

전표 상세 화면에 품목별 등급과 합계 등급을 함께 표시하세요. 같은 조건으로 결과를 비교할 수 있도록 차변 품목 세 건을 제공합니다. 이 문제의 연습용 금액과 등급 기준은 모두 정수로 입력합니다.

### 제공 코드

```abap
DATA : BEGIN OF gs_item,
         buzei TYPE bseg-buzei,
         dmbtr TYPE i,
         grade TYPE c LENGTH 4,
       END OF gs_item,
       gt_item LIKE TABLE OF gs_item.

DATA : gv_total TYPE i,
       gv_grade TYPE c LENGTH 4.

SELECTION-SCREEN BEGIN OF BLOCK pa1 WITH FRAME.
  PARAMETERS : pa_high TYPE i,
               pa_mid  TYPE i.
SELECTION-SCREEN END OF BLOCK pa1.

SELECTION-SCREEN BEGIN OF BLOCK pa2 WITH FRAME.
  PARAMETERS : pa_thigh TYPE i,
               pa_tmid  TYPE i.
SELECTION-SCREEN END OF BLOCK pa2.

INITIALIZATION.
  PERFORM set_init_data.

START-OF-SELECTION.
  PERFORM get_data.
  PERFORM make_result.
  PERFORM display_data.

FORM set_init_data .
  pa_high  = 1000000.
  pa_mid   = 500000.
  pa_thigh = 10000000.
  pa_tmid  = 5000000.
ENDFORM.

FORM get_data .
  REFRESH gt_item.
  CLEAR gs_item.
  gs_item-buzei = '001'.
  gs_item-dmbtr = 1000000.
  APPEND gs_item TO gt_item.
  gs_item-buzei = '002'.
  gs_item-dmbtr = 4000000.
  APPEND gs_item TO gt_item.
  gs_item-buzei = '003'.
  gs_item-dmbtr = 200000.
  APPEND gs_item TO gt_item.
ENDFORM.

FORM make_result .
  " 품목별 등급과 전체 합계를 계산합니다.
ENDFORM.

FORM display_data .
  cl_demo_output=>write( gt_item ).
  cl_demo_output=>write( gv_total ).
  cl_demo_output=>display( gv_grade ).
ENDFORM.
```

### STEP 1. 세 개의 `INCLUDE`로 실행 흐름 정리

전역 데이터는 `_TOP`, 선택 화면은 `_S`, 서브루틴 정의는 `_F`에 옮깁니다. 주 프로그램에는 `_TOP`과 `_S`를 먼저 포함하고, `INITIALIZATION`과 `START-OF-SELECTION`에서 `PERFORM`으로 처리 순서를 지정한 뒤 `_F`를 포함합니다.

선택 화면에 네 기준값이 채워지는지, 실행하면 세 품목이 한 번씩 표시되는지 확인합니다.

### STEP 2. 품목별 등급 표시

품목 금액이 `pa_high` 이상이면 HIGH, 그보다 작고 `pa_mid` 이상이면 MID, 나머지는 LOW입니다. 등급 판정은 별도 서브루틴으로 만들고 결과를 각 행의 `grade`에 반영합니다. 기준은 항상 HIGH가 MID보다 크게 입력합니다.

### STEP 3. 합계에도 같은 판정 규칙 적용

회계팀이 합계 등급을 요청했습니다. 전체 금액은 `gv_total`, 등급은 `gv_grade`에 담습니다. 합계에는 `pa_thigh`와 `pa_tmid`를 적용합니다.

- STEP 2의 판정 서브루틴을 다시 호출합니다. 판정 조건은 프로그램 전체에 한 벌만 둡니다.
- 판정 서브루틴 안에서는 전역 데이터와 선택 화면 필드를 직접 읽지 않습니다. 어떤 값을 받고 무엇을 돌려줄지 직접 정합니다.
- 먼저 기본값으로 실행하고, 다음에는 **합계 HIGH 기준만 5,200,000**으로 바꿉니다. 어느 등급이 바뀌어야 할까요?

### 자가 검증

- [ ] 첫 품목처럼 금액이 HIGH 기준과 같을 때도 HIGH가 되는가?
- [ ] 세 행의 합계가 5,200,000이고 마지막 품목과 합계의 등급이 서로 다른가?
- [ ] 합계 기준을 바꿔도 각 품목의 등급은 유지되는가?

<details>
<summary>힌트 · 마지막 품목과 합계가 같은 등급이라면</summary>

반복이 끝난 뒤 work area에 남은 금액과 합계 변수를 비교하세요. 판정 서브루틴에서 실제로 읽은 값은 어느 쪽인가요? `PERFORM`에 전달한 값의 순서도 확인하세요.

</details>

## 문제 2. 두 개의 ABAP 프로그램에서 한 전표의 차변 품목 조회하기

프로그램 A는 품목을 한 줄씩, 프로그램 B는 건수와 합계만 표시합니다. 두 화면에서 차변의 정의가 달라지지 않도록 조회 조건과 입력 검증을 한 곳에서 관리하세요. 두 프로그램 모두 통화별 표시 변환 없이 `BSEG-DMBTR`에 저장된 수치로 금액을 비교합니다.

### STEP 1. 공통 조회 기능 만들기

본인 실습용 Function Group에 일반 Function Module을 만듭니다.

| 인터페이스 탭 | 이름 | 타입 또는 참조 구조 | 의미 |
| --- | --- | --- | --- |
| Import | `IV_BUKRS` | `BUKRS` | 회사코드 |
| Import | `IV_GJAHR` | `GJAHR` | 회계연도 |
| Import | `IV_BELNR` | `BELNR_D` | 전표번호 |
| Export | `EV_RESULT` | `CHAR1` | 성공 T, 실패 F |
| Export | `EV_MSG` | `SGTXT` | 처리 결과 설명 |
| Tables | `ET_DOCU` | `BSEG` | 차변 품목 목록 |

세 입력값은 모두 호출할 때 전달합니다. 값이 초기값인 경우도 FM 안에서 처리하세요. 회사코드, 회계연도, 전표번호로 `BSEG`를 조회하고 `SHKZG = 'S'`인 품목만 품목번호순으로 반환합니다. 이번 출력에는 헤더 필드가 필요하지 않습니다.

| 상황 | 결과 | 메시지에 담을 내용 | 반환 행 |
| --- | :---: | --- | --- |
| 입력값 하나 이상 누락 | F | 필수값 누락 | 0건 |
| 조건에 맞는 차변 품목 없음 | F | 조회 결과 없음 | 0건 |
| 차변 품목 있음 | T | 조회 성공 | 해당 품목 전체 |

### STEP 2. 프로그램 A에서 상세 목록 출력

아래 코드를 두 프로그램에 각각 사용합니다. FM과 Function Group을 활성화한 뒤 `_F`에 FM 호출용 서브루틴을 작성하고, 주 프로그램의 `START-OF-SELECTION`에서 `PERFORM`으로 호출합니다. 성공하면 품목번호, 계정, 현지통화 금액을 출력하고, 실패하면 받은 메시지만 표시합니다.

```abap
DATA : gt_docu TYPE STANDARD TABLE OF bseg,
       gv_result TYPE c LENGTH 1,
       gv_msg TYPE sgtxt.

SELECTION-SCREEN BEGIN OF BLOCK pa1 WITH FRAME.
  PARAMETERS : pa_bukrs TYPE bkpf-bukrs,
               pa_gjahr TYPE bkpf-gjahr,
               pa_belnr TYPE bkpf-belnr.
SELECTION-SCREEN END OF BLOCK pa1.

INITIALIZATION.
  PERFORM set_init_data.

START-OF-SELECTION.
  " 여기에 각 프로그램의 조회 및 출력 흐름을 작성합니다.

FORM set_init_data .
  pa_bukrs = '1000'.
  pa_gjahr = '2025'.
ENDFORM.
```

### STEP 3. 프로그램 B에서 합계 출력

새 프로그램에 STEP 2의 공통 코드를 넣고 `_F`에 다음 출력 서브루틴을 추가합니다. 주 프로그램의 `START-OF-SELECTION`에서 같은 FM을 사용하는 조회 서브루틴을 호출하고 성공할 때만 `display_summary`를 호출합니다. 실패하면 프로그램 A와 같이 FM이 반환한 메시지만 표시합니다. 조회 SQL은 FM에만 작성합니다.

```abap
FORM display_summary .
  DATA : ls_docu TYPE bseg,
         lv_count TYPE i,
         lv_total TYPE p LENGTH 16 DECIMALS 2.

  DESCRIBE TABLE gt_docu LINES lv_count.
  LOOP AT gt_docu INTO ls_docu.
    lv_total = lv_total + ls_docu-dmbtr.
  ENDLOOP.
  WRITE : / '품목 수', lv_count,
          / '차변 합계', lv_total.
ENDFORM.
```

### 자가 검증

- [ ] 실습 시스템에서 차변 품목이 있는 전표를 골라 두 프로그램에 같은 키를 입력했는가?
- [ ] A의 행 수와 금액을 직접 더한 값이 B의 건수와 합계에 일치하는가?
- [ ] 전표번호를 비운 경우와 존재하지 않는 키를 입력한 경우에 서로 다른 메시지가 나오는가?
- [ ] 조회 성공 직후 같은 internal table을 사용해 전표번호를 비우고 다시 호출하면 이전 행이 모두 사라지는가?

<details>
<summary>힌트 · 두 번째 호출에서 이전 품목이 보인다면</summary>

같은 프로그램 실행 중에 FM을 두 번 호출해 보세요. 두 번째 호출에서 입력 검증으로 바로 빠져나간다면 internal table을 비우는 문장까지 도달하는지 확인합니다.

</details>

### 마무리 질문

품목 등급 기준이 바뀔 때와 두 화면의 조회 조건이 바뀔 때 각각 어느 소스를 수정하겠습니까? 해당 소스가 속한 프로그램이나 그룹을 찾아 이유를 한 문장씩 적어 보세요.
