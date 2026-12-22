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
| 5 | **O** | FM의 Import 탭에 정의한 `IV_NUM1`에 값을 보낼 때 호출부에서는 `EXPORTING` 아래에 `iv_num1 = gv_num1`을 적는다. |
| 6 | **X** | `RETURN`은 실행을 끝낸다. 성공 여부는 FM에서 `EV_RESULT`에 직접 넣어야 한다. |

### 2차 · 실행 상황 판단

| 번호 | 정답 | 해설 |
| :---: | :---: | --- |
| 7 | **X** | FM에서 내보낸 메시지는 호출부의 `IMPORTING ev_msg = gv_msg`로 받는다. |
| 8 | **O** | 일반 FM에서 `TABLES`로 받은 internal table에 `REFRESH`를 실행하면 모든 행이 삭제된다. 호출한 프로그램에서도 같은 internal table이 비어 있다. |
| 9 | **X** | 같은 프로그램의 서브루틴은 주 프로그램의 전역변수를 직접 읽을 수 있다. 별도 Function Group에 속한 FM에는 필요한 값을 매개변수로 전달해야 한다. |
| 10 | **O** | `CALL FUNCTION`은 매개변수 이름으로 값을 연결한다. 두 줄의 순서를 바꿔도 `iv_num1`에는 `gv_num1`이, `iv_num2`에는 `gv_num2`가 전달된다. |
| 11 | **X** | 매개변수에 타입을 지정하지 않아도 덧셈에는 숫자가 필요하다. `lv_total = lv_total + pv_amt.`에서 `'ABC'`를 숫자로 바꿀 수 없어 실행 중 오류가 발생한다. |
| 12 | **O** | `A`를 출력한 뒤 `RETURN`으로 서브루틴을 빠져나가므로 `C`는 출력되지 않는다. `PERFORM test.` 다음 줄에서 실행을 이어가므로 `B`가 출력된다. 출력 순서는 `A`, `B`다. |

## 통합 실습 정답

### STEP 1. 공통 구조와 주 프로그램

예시 구조 `ZS_W05_GRADE`의 필드는 `BUZEI`(NUMC 3), `DMBTR`(INT4), `GRADE`(CHAR 4)입니다. 구조를 먼저 활성화합니다. 아래의 프로그램, INCLUDE, 구조, FM 이름은 실제로 만든 이름에 맞춥니다.

```text
주 프로그램
├─ INITIALIZATION
│  └─ set_init_data
└─ START-OF-SELECTION
   ├─ get_data
   ├─ make_result
   │  ├─ get_grade (품목 3행, 품목 기준) → FM
   │  ├─ 합계 계산 후 1행 추가
   │  └─ get_grade (합계 1행, 합계 기준) → 같은 FM
   └─ display_data (실패 시 메시지만 출력)
```

#### 주 프로그램

```abap
REPORT zrep_w05_grade.

INCLUDE zrep_w05_grade_top.
INCLUDE zrep_w05_grade_s.

INITIALIZATION.
  PERFORM set_init_data.

START-OF-SELECTION.
  PERFORM get_data.
  PERFORM make_result.
  PERFORM display_data.

INCLUDE zrep_w05_grade_f.
```

#### `_TOP`

```abap
DATA : gt_item   TYPE STANDARD TABLE OF zs_w05_grade,
       gt_total  TYPE STANDARD TABLE OF zs_w05_grade,
       gs_item   TYPE zs_w05_grade,
       gs_total  TYPE zs_w05_grade,
       gv_result TYPE zesubrc,
       gv_msg    TYPE sgtxt.
```

#### `_S`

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

#### `_F` · 초기값과 품목 준비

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
```

### STEP 2. FM에서 입력 검사와 등급 판정

예시 FM 이름은 `Z_W05_SET_GRADE`입니다. 아래 인터페이스를 설정하고 자동 생성된 `FUNCTION`과 `ENDFUNCTION` 사이에 본문을 넣습니다.

| 구분 | 이름 | 타입 | 용도 |
| --- | --- | --- | --- |
| Import | `IV_HIGH` | `INT4` | HIGH 기준 |
| Import | `IV_MID` | `INT4` | MID 기준 |
| Export | `EV_RESULT` | `ZESUBRC` | 성공 `'T'`, 실패 `'F'` |
| Export | `EV_MSG` | `SGTXT` | 처리 메시지 |
| Tables | `ET_ITEM` | `STRUCTURE ZS_W05_GRADE` | 금액을 받아 같은 행에 등급을 채움 |

```abap
  DATA ls_item TYPE zs_w05_grade.

  IF iv_high LE iv_mid.
    ev_result = 'F'.
    ev_msg    = 'HIGH 기준은 MID 기준보다 커야 합니다.'.
    RETURN.
  ENDIF.

  LOOP AT et_item INTO ls_item.
    IF ls_item-dmbtr LT 0.
      ev_result = 'F'.
      ev_msg    = '금액은 0 이상이어야 합니다.'.
      RETURN.
    ENDIF.
  ENDLOOP.

  LOOP AT et_item INTO ls_item.
    IF ls_item-dmbtr GE iv_high.
      ls_item-grade = 'HIGH'.
    ELSEIF ls_item-dmbtr GE iv_mid.
      ls_item-grade = 'MID'.
    ELSE.
      ls_item-grade = 'LOW'.
    ENDIF.
    MODIFY et_item FROM ls_item TRANSPORTING grade.
  ENDLOOP.

  ev_result = 'T'.
  ev_msg    = '등급 판정이 완료되었습니다.'.
```

`ET_ITEM`에는 호출자가 보낸 금액이 이미 들어 있습니다. 시작할 때 `REFRESH et_item`을 실행하면 판정할 행이 모두 사라집니다. 먼저 모든 금액을 검사한 뒤 등급만 수정하면 마지막 행에서 음수를 발견해도 앞 행의 등급은 바뀌지 않습니다.

### STEP 3. `_F` · FM 호출을 한 곳에 모으기

아래부터는 모두 같은 `_F` INCLUDE에 작성합니다. `PERFORM`은 넘긴 순서로 값을 연결하고 `CALL FUNCTION`은 왼쪽의 매개변수 이름으로 연결합니다.

```abap
FORM get_grade TABLES pt_item STRUCTURE zs_w05_grade
               USING  pv_high pv_mid.

  CALL FUNCTION 'Z_W05_SET_GRADE'
    EXPORTING
      iv_high   = pv_high
      iv_mid    = pv_mid
    IMPORTING
      ev_result = gv_result
      ev_msg    = gv_msg
    TABLES
      et_item   = pt_item.

ENDFORM.
```

`pt_item`은 첫 호출에서는 품목 세 행, 두 번째 호출에서는 합계 한 행을 가리킵니다. `gv_result`와 `gv_msg`에는 방금 끝난 호출의 상태와 메시지가 들어갑니다.

### STEP 4. `_F` · 두 번 호출하고 결과 출력하기

```abap
FORM make_result .
  REFRESH gt_total.
  CLEAR gs_total.

  PERFORM get_grade TABLES gt_item
                    USING  pa_high pa_mid.

  IF gv_result EQ 'F'.
    RETURN.
  ENDIF.

  LOOP AT gt_item INTO gs_item.
    gs_total-dmbtr = gs_total-dmbtr + gs_item-dmbtr.
  ENDLOOP.
  APPEND gs_total TO gt_total.

  PERFORM get_grade TABLES gt_total
                    USING  pa_thigh pa_tmid.
ENDFORM.

FORM display_data .
  IF gv_result EQ 'F'.
    WRITE : / gv_msg.
    RETURN.
  ENDIF.

  LOOP AT gt_item INTO gs_item.
    WRITE : / gs_item-buzei, gs_item-dmbtr, gs_item-grade.
  ENDLOOP.

  LOOP AT gt_total INTO gs_total.
    WRITE : / 'TOTAL', gs_total-dmbtr, gs_total-grade.
  ENDLOOP.
ENDFORM.
```

첫 호출이 실패하면 `make_result`를 바로 끝내서 두 번째 호출이 실패 메시지를 덮어쓰지 않도록 합니다. 어느 호출에서 실패해도 `display_data`가 출력 전에 확인합니다.

`APPEND`는 work area의 값을 한 행으로 복사합니다. FM이 수정한 등급을 표시하려면 호출 후 `gt_total`에서 다시 읽어야 합니다.

### STEP 5. 실행 결과와 해설

#### 1회 · 기본값

```text
001    1,000,000    HIGH
002    4,000,000    HIGH
003      200,000    LOW
TOTAL  5,200,000    MID
```

첫 품목은 HIGH 기준과 같으므로 `GE` 조건을 만족합니다. 합계는 5,000,000 이상이고 10,000,000보다 작습니다.

#### 2회 · 합계 HIGH 기준만 5,200,000

```text
001    1,000,000    HIGH
002    4,000,000    HIGH
003      200,000    LOW
TOTAL  5,200,000    HIGH
```

두 번째 호출에 전달한 HIGH 기준만 바뀌었습니다. 합계가 새 기준과 같아져 MID에서 HIGH로 바뀝니다.

#### 3회 · 합계 HIGH와 MID 기준이 모두 5,000,000

```text
HIGH 기준은 MID 기준보다 커야 합니다.
```

첫 호출은 성공하지만 두 번째 호출에서 `IV_HIGH LE IV_MID`가 참이 됩니다. `EV_RESULT`는 `'F'`이고 화면에는 메시지만 표시됩니다.

### 서브루틴과 FM의 역할

| 변경 요청 | 수정 위치 | 이유 |
| --- | --- | --- |
| 합계 HIGH 기본값 변경 | `FORM set_init_data` | 선택 화면의 기본값을 정합니다. |
| 합계에 포함할 품목 변경 | `FORM make_result` | 어떤 행을 더할지 프로그램이 정합니다. |
| 금액이 기준과 같을 때의 등급 변경 | FM | 두 호출이 같은 판정식을 사용합니다. |
| 합계 표시 위치 변경 | `FORM display_data` | 출력 순서는 프로그램에서 정합니다. |

이 프로그램의 `FORM get_grade`는 두 호출에 공통인 FM 연결 코드를 모읍니다. FM은 선택 화면이나 전역변수 이름을 몰라도 전달받은 금액과 두 기준만으로 등급을 판정할 수 있습니다.
