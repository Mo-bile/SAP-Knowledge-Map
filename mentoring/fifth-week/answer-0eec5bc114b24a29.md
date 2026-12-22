---
prev: false
next: false
head:
  - [meta, { name: robots, content: noindex }]
---

# 5주차 멘토링 정답 및 해설

## O/X 정답 및 해설

### 1차 · 개념 확인

| 번호 | 정답 | 해설 |
| :---: | :---: | --- |
| 1 | **O** | INCLUDE의 소스는 주 프로그램에 포함된다. 같은 프로그램의 전역변수에 접근할 수 있다. |
| 2 | **X** | 전달 순서로 연결한다. 호출부와 정의부에서 변수명이 달라도 된다. |
| 3 | **X** | `VALUE`가 없는 이 선언은 참조 전달이다. `USING`은 입력 의도를 나타내지만 대입을 막지 않는다. |
| 4 | **O** | 예를 들어 타입을 지정하지 않은 매개변수에 `TYPE i` 변수를 넘기면 해당 매개변수도 정수 타입으로 사용된다. |
| 5 | **O** | FM이 받는 값을 호출 프로그램이 보내므로 관점에 따라 방향이 바뀐다. |
| 6 | **X** | 정상적으로 호출을 마친 FM도 빈 결과를 반환할 수 있다. 문제 2에서는 결과 코드와 반환된 internal table을 확인한다. |

### 2차 · 실행 상황 판단

| 번호 | 정답 | 해설 |
| :---: | :---: | --- |
| 7 | **X** | FM에서 내보낸 메시지는 호출부의 `IMPORTING ev_msg = gv_msg`로 받는다. |
| 8 | **O** | 값과 결과 전달이다. 정상 종료할 때 복사본의 값을 호출자에게 돌려주며, 길이가 4이므로 `HIGH` 네 글자가 모두 들어간다. |
| 9 | **X** | FM은 소속 Function Group의 전역 데이터를 사용한다. 호출자의 화면 값은 `IV_BUKRS`로 전달한다. |
| 10 | **O** | `CALL FUNCTION`은 이름으로 연결한다. 각 줄의 좌변과 우변이 그대로이므로 연결도 같다. |
| 11 | **X** | 매개변수에 타입을 지정하지 않아도 덧셈에는 숫자가 필요하다. `lv_total = lv_total + pv_amt.`에서 `'ABC'`를 숫자로 바꿀 수 없어 실행 중 오류가 발생한다. |
| 12 | **X** | 전표번호가 비어 있으면 `RETURN`으로 FM을 바로 빠져나가므로 `REFRESH`는 실행되지 않는다. |

문제 1에서는 하나의 ABAP 프로그램에서 **판정할 값과 기준**을 바꿔 같은 서브루틴을 호출합니다. 문제 2에서는 두 개의 ABAP 프로그램이 **같은 품목 목록**을 받아 각자 필요한 형태로 표시합니다.

## 문제 1. 하나의 ABAP 프로그램에서 품목과 합계의 등급 판정하기

### 예상 실행 결과

| 대상 | 금액 | 기본값 | 합계 HIGH 기준만 5,200,000으로 변경 |
| --- | ---: | :---: | :---: |
| 001 | 1,000,000 | HIGH | HIGH |
| 002 | 4,000,000 | HIGH | HIGH |
| 003 | 200,000 | LOW | LOW |
| 합계 | 5,200,000 | MID | HIGH |

품목 001은 HIGH 경계값에 걸립니다. 합계는 처음에는 5,000,000 이상이고 10,000,000 미만입니다. 변경 후에는 HIGH 기준과 같으므로 HIGH입니다.

### 정답 예시

#### 주 프로그램 — 실행 순서

주 프로그램의 `REPORT` 아래에 다음 코드를 넣습니다. 예시의 `zrep_w05_01`은 본인 프로그램명으로 바꿉니다.

```abap
INCLUDE zrep_w05_01_top.
INCLUDE zrep_w05_01_s.

INITIALIZATION.
  PERFORM set_init_data.

START-OF-SELECTION.
  PERFORM get_data.
  PERFORM make_result.
  PERFORM display_data.

INCLUDE zrep_w05_01_f.
```

`_S`에서 정의한 선택 화면이 처음 표시되기 전에 `INITIALIZATION`이 실행됩니다. 이때 `_F`의 `set_init_data`가 기본값을 채웁니다. 사용자가 기준을 바꾸고 실행하면 `START-OF-SELECTION`에서 그 값을 사용합니다.

#### `_TOP` — 전역 데이터

```abap
DATA : BEGIN OF gs_item,
         buzei TYPE bseg-buzei,
         dmbtr TYPE i,
         grade TYPE c LENGTH 4,
       END OF gs_item,
       gt_item LIKE TABLE OF gs_item.

DATA : gv_total TYPE i,
       gv_grade TYPE c LENGTH 4.
```

#### `_S` — 선택 화면

```abap
SELECTION-SCREEN BEGIN OF BLOCK pa1 WITH FRAME.
  PARAMETERS : pa_high TYPE i,
               pa_mid  TYPE i.
SELECTION-SCREEN END OF BLOCK pa1.

SELECTION-SCREEN BEGIN OF BLOCK pa2 WITH FRAME.
  PARAMETERS : pa_thigh TYPE i,
               pa_tmid  TYPE i.
SELECTION-SCREEN END OF BLOCK pa2.
```

#### `_F` — 데이터 준비, 판정, 출력

```abap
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
  CLEAR : gv_total, gv_grade.

  LOOP AT gt_item INTO gs_item.
    PERFORM get_grade USING    gs_item-dmbtr
                               pa_high
                               pa_mid
                      CHANGING gs_item-grade.
    MODIFY gt_item FROM gs_item TRANSPORTING grade.
    gv_total = gv_total + gs_item-dmbtr.
  ENDLOOP.

  PERFORM get_grade USING    gv_total
                             pa_thigh
                             pa_tmid
                    CHANGING gv_grade.
ENDFORM.

FORM get_grade USING    pv_amount
                        pv_high
                        pv_mid
               CHANGING pv_grade.
  IF pv_amount >= pv_high.
    pv_grade = 'HIGH'.
  ELSEIF pv_amount >= pv_mid.
    pv_grade = 'MID'.
  ELSE.
    pv_grade = 'LOW'.
  ENDIF.
ENDFORM.

FORM display_data .
  LOOP AT gt_item INTO gs_item.
    WRITE : / gs_item-buzei, gs_item-dmbtr, gs_item-grade.
  ENDLOOP.
  WRITE : / 'TOTAL', gv_total, gv_grade.
ENDFORM.
```

### 핵심 해설

1. **호출 위치는 두 곳이고 실행 횟수는 네 번입니다.** 반복 안에서 세 품목을 처리하고 반복 밖에서 합계를 한 번 처리합니다. `MODIFY`가 work area의 등급을 현재 행에 반영합니다.
2. **마지막 품목의 금액은 200,000입니다.** 판정식이 `gs_item-dmbtr`만 읽으면 합계 5,200,000을 전달해도 LOW가 나옵니다. `pv_amount`를 읽어야 호출할 때마다 지정한 값으로 판정합니다.
3. **기준도 입력값입니다.** 판정 순서는 같고 두 경계값이 달라집니다. 예시에서는 금액과 두 기준을 순서대로 받고 결과를 호출자가 지정한 곳에 기록합니다. 다른 매개변수 구성으로도 같은 요구사항을 만족할 수 있습니다.
4. **타입과 전달 방식은 따로 봅니다.** 매개변수에 타입을 지정하지 않으면 호출할 때 넘긴 변수의 타입을 따릅니다. 이 예시에서는 `VALUE`도 생략했으므로 `FORM` 안에서 `pv_amount`를 바꾸면 호출할 때 넘긴 변수의 값도 바뀝니다.

**확인 실험** — 첫 호출에서 `pa_high`와 `pa_mid`의 순서만 바꾸면 HIGH 기준이 500,000으로 전달됩니다. 제공된 세 금액은 두 기준 사이에 든 행이 없어 등급이 그대로입니다. 003을 700,000으로 바꿔 정상 순서와 뒤바뀐 순서를 비교하면 MID와 HIGH의 차이가 보입니다. 실험 후 원래 값과 순서로 복원합니다.

## 문제 2. 두 개의 ABAP 프로그램에서 한 전표의 차변 품목 조회하기

### STEP 1. Function Module

Function Group 아래에 일반 FM을 만듭니다. Import에 `IV_BUKRS TYPE BUKRS`, `IV_GJAHR TYPE GJAHR`, `IV_BELNR TYPE BELNR_D`를 등록합니다. Export에는 `EV_RESULT TYPE ZESUBRC`, `EV_MSG TYPE SGTXT`를, Tables에는 `ET_DOCU STRUCTURE BSEG`를 등록합니다.

편집기가 만든 `FUNCTION`과 `ENDFUNCTION` 사이에 아래 본문을 넣습니다. 두 프로그램의 `CALL FUNCTION`에서 `<FM_NAME>`은 이 함수 모듈의 이름을 넣을 자리입니다.

```abap
  REFRESH et_docu.

  IF iv_bukrs IS INITIAL OR iv_gjahr IS INITIAL
                         OR iv_belnr IS INITIAL.
    ev_result = 'F'.
    ev_msg    = '회사코드, 회계연도, 전표번호를 입력하세요.'.
    RETURN.
  ENDIF.

  SELECT bukrs belnr gjahr buzei hkont dmbtr shkzg
    INTO CORRESPONDING FIELDS OF TABLE et_docu
    FROM bseg
    WHERE bukrs = iv_bukrs
      AND gjahr = iv_gjahr
      AND belnr = iv_belnr
      AND shkzg = 'S'.

  IF et_docu[] IS INITIAL.
    ev_result = 'F'.
    ev_msg    = '조회된 차변 품목이 없습니다.'.
    RETURN.
  ENDIF.

  SORT et_docu BY buzei.
  ev_result = 'T'.
  ev_msg    = '차변 품목을 조회했습니다.'.
```

`ET_DOCU`는 BSEG 행 구조를 사용하며 조회 목록에 적은 필드만 채웁니다. `REFRESH`를 입력 검사 앞에 두어 조기 종료할 때도 빈 목록을 돌려줍니다. `et_docu[]`는 internal table의 전체 행을 뜻합니다. 입력값이 빠졌거나 조회한 행이 없으면 `EV_RESULT`에 `'F'`를 넣고 메시지와 함께 반환합니다. 차변 품목이 있으면 `'T'`를 반환합니다.

### STEP 2. 프로그램 A — 상세 목록

프로그램 A와 B는 각각 세 개의 INCLUDE를 사용합니다. 아래 예시의 `zrep_docu_a`와 `zrep_docu_b`를 각 프로그램명으로 바꾸고, 주 프로그램 코드는 `REPORT` 아래에 넣습니다.

#### 주 프로그램

```abap
INCLUDE zrep_docu_a_top.
INCLUDE zrep_docu_a_s.

INITIALIZATION.
  PERFORM set_init_data.

START-OF-SELECTION.
  PERFORM get_data.
  IF gv_result EQ 'F'.
    WRITE : / gv_msg.
    RETURN.
  ENDIF.
  PERFORM display_detail.

INCLUDE zrep_docu_a_f.
```

#### `_TOP` — 전역 데이터

```abap
DATA : gt_docu TYPE STANDARD TABLE OF bseg,
       gv_result TYPE zesubrc,
       gv_msg TYPE sgtxt.
```

#### `_S` — 선택 화면

```abap
SELECTION-SCREEN BEGIN OF BLOCK pa1 WITH FRAME.
  PARAMETERS : pa_bukrs TYPE bkpf-bukrs,
               pa_gjahr TYPE bkpf-gjahr,
               pa_belnr TYPE bkpf-belnr.
SELECTION-SCREEN END OF BLOCK pa1.
```

#### `_F` — 초기값 설정, FM 호출, 출력

```abap
FORM set_init_data .
  pa_bukrs = '1000'.
  pa_gjahr = '2025'.
ENDFORM.

FORM get_data .
  CALL FUNCTION '<FM_NAME>'
    EXPORTING
      iv_bukrs = pa_bukrs
      iv_gjahr = pa_gjahr
      iv_belnr = pa_belnr
    IMPORTING
      ev_result = gv_result
      ev_msg    = gv_msg
    TABLES
      et_docu   = gt_docu.
ENDFORM.

FORM display_detail .
  DATA ls_docu TYPE bseg.

  LOOP AT gt_docu INTO ls_docu.
    WRITE : / ls_docu-buzei, ls_docu-hkont, ls_docu-dmbtr.
  ENDLOOP.
ENDFORM.
```

### STEP 3. 프로그램 B — 건수와 합계

#### 주 프로그램

```abap
INCLUDE zrep_docu_b_top.
INCLUDE zrep_docu_b_s.

INITIALIZATION.
  PERFORM set_init_data.

START-OF-SELECTION.
  PERFORM get_data.
  IF gv_result EQ 'F'.
    WRITE : / gv_msg.
    RETURN.
  ENDIF.
  PERFORM display_summary.

INCLUDE zrep_docu_b_f.
```

#### `_TOP` — 전역 데이터

```abap
DATA : gt_docu TYPE STANDARD TABLE OF bseg,
       gv_result TYPE zesubrc,
       gv_msg TYPE sgtxt.
```

#### `_S` — 선택 화면

```abap
SELECTION-SCREEN BEGIN OF BLOCK pa1 WITH FRAME.
  PARAMETERS : pa_bukrs TYPE bkpf-bukrs,
               pa_gjahr TYPE bkpf-gjahr,
               pa_belnr TYPE bkpf-belnr.
SELECTION-SCREEN END OF BLOCK pa1.
```

#### `_F` — 초기값 설정, FM 호출, 출력

```abap
FORM set_init_data .
  pa_bukrs = '1000'.
  pa_gjahr = '2025'.
ENDFORM.

FORM get_data .
  CALL FUNCTION '<FM_NAME>'
    EXPORTING
      iv_bukrs = pa_bukrs
      iv_gjahr = pa_gjahr
      iv_belnr = pa_belnr
    IMPORTING
      ev_result = gv_result
      ev_msg    = gv_msg
    TABLES
      et_docu   = gt_docu.
ENDFORM.

FORM display_summary .
  DATA : ls_docu TYPE bseg,
         lv_count TYPE i,
         lv_total TYPE p LENGTH 16 DECIMALS 2.

  LOOP AT gt_docu INTO ls_docu.
    lv_count = lv_count + 1.
    lv_total = lv_total + ls_docu-dmbtr.
  ENDLOOP.
  WRITE : / '품목 수', lv_count,
          / '차변 합계', lv_total.
ENDFORM.
```

### 검증과 해설

| 입력 상황 | 프로그램 A | 프로그램 B |
| --- | --- | --- |
| 차변 100, 250과 대변 350이 있는 예시 전표 | 차변 두 행을 품목번호순으로 표시 | 2건, 합계 350 |
| 전표번호 공란 | 필수값 입력 안내 | 필수값 입력 안내 |
| 존재하지 않는 전표 키 | 차변 품목 없음 | 차변 품목 없음 |

첫 행은 계산 예시입니다. 프로그램 A에 표시된 차변 금액을 더하면 프로그램 B의 합계와 같아야 합니다.

**연속 호출 확인** — 정상 전표로 프로그램 A를 실행하기 전에 `START-OF-SELECTION`의 첫 `PERFORM get_data.` 바로 아래에 다음 세 줄을 임시로 넣습니다. 첫 호출의 결과가 있는지 디버거에서 확인하고 두 번째 호출을 진행합니다.

```abap
  CLEAR pa_belnr.
  PERFORM get_data.
  cl_demo_output=>display( gt_docu ).
```

두 번째 호출 직후 `gv_result`는 F이고 `gt_docu`는 0행입니다. 이때 이전 행이 보이면 FM의 입력 검사와 internal table 초기화 순서를 확인합니다. 확인 후 세 줄을 제거합니다.

### 마무리 질문 해설

| 비교 항목 | 문제 1의 서브루틴 | 문제 2의 Function Module |
| --- | --- | --- |
| 소속과 위치 | 프로그램의 `_F` INCLUDE | Function Group 아래의 FM |
| 호출할 때 값을 연결하는 기준 | `PERFORM`에 나열한 순서 | `CALL FUNCTION`의 매개변수 이름 |
| 이번 실습에서 공유하는 것 | 한 화면의 품목·합계 판정식 | 두 화면의 입력 검사와 차변 조회 조건 |
| 변경 확인 | 품목 기준만 바꾸면 합계 기준은 유지 | FM의 차변 조건을 바꾸면 두 프로그램의 조회 대상이 함께 바뀜 |

기본 기준 금액을 바꾸려면 `_F`의 `set_init_data`를, 경계값을 포함할지 바꾸려면 `_F`의 판정식을 수정합니다. 두 화면의 공통 조회 조건은 FM에서 고칩니다. 각 화면의 출력 형식은 해당 프로그램이 결정합니다.
