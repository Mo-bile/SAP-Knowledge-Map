# 5주차 멘토링 실습 — Subroutine과 Function Module

**12월 14일~18일 · Classic ABAP**

## O/X 퀴즈

1차와 2차 문항을 모두 풉니다. X로 판단한 문장은 틀린 부분을 고쳐 씁니다. FM은 Function Module을 뜻합니다.

### 1차 · 개념 확인

1. 하나의 ABAP 프로그램에서 `_F` INCLUDE에 정의한 `FORM`은 `_TOP`에 선언한 전역변수를 직접 읽을 수 있다. (O / X)
2. `PERFORM`은 호출부의 변수명과 `FORM`의 매개변수명이 같은 것끼리 연결한다. (O / X)
3. `FORM test USING pv_amt.`에서 `pv_amt`에 대입해도 호출자가 넘긴 숫자 변수의 값은 보존된다. (O / X)
4. `FORM`의 매개변수에 타입을 지정하지 않으면 호출할 때 넘긴 변수의 타입을 따른다. (O / X)
5. FM의 Import 탭에 정의한 `IV_NUM1`에 값을 넘기려면 호출부의 `EXPORTING`에 적는다. (O / X)
6. FM이 `RETURN`까지 오류 없이 실행되면 `EV_RESULT`는 자동으로 `'T'`가 된다. (O / X)

### 2차 · 실행 상황 판단

7. FM의 Export 탭에 `EV_MSG`를 정의했다면 호출부도 `EXPORTING ev_msg = gv_msg`로 메시지를 받는다. (O / X)
8. 일반 FM 안에서 `TABLES`로 전달받은 internal table을 `REFRESH`하면 호출한 프로그램의 internal table도 비워진다. (O / X)
9. 서브루틴에서 사용할 수 있는 주 프로그램의 전역변수는 FM에서도 별도의 전달 없이 사용할 수 있다. (O / X)
10. `CALL FUNCTION`의 `EXPORTING`에서 `iv_num1 = gv_num1`과 `iv_num2 = gv_num2` 두 줄의 순서를 바꿔도 각각 같은 값이 전달된다. (O / X)
11. `FORM`의 매개변수 `pv_amt`에 타입을 지정하지 않았다. 정수 변수 `lv_total`에 `pv_amt`를 더할 때, 전달한 문자값 `'ABC'`는 자동으로 숫자 0으로 처리된다. (O / X)
12. 다음 코드를 실행하면 `B`가 출력된다. (O / X)

    ```abap
    START-OF-SELECTION.

      PERFORM test.
      WRITE : / 'B'.

    FORM test .

      WRITE : / 'A'.
      RETURN.
      WRITE : / 'C'.

    ENDFORM.
    ```

## 실습 · 품목과 합계에 서로 다른 등급 기준 적용하기

회계팀은 전표의 각 품목과 전체 합계에 등급을 표시하려고 합니다. 품목과 합계는 등급을 매기는 방법이 같지만 기준 금액은 다릅니다. 기준을 바꿀 때마다 프로그램을 고치지 않도록 선택 화면에서 네 값을 입력받으세요.

하나의 ABAP 프로그램에서 실습합니다. 등급 판정은 처음부터 일반 FM 하나에 작성합니다. 프로그램의 서브루틴이 FM을 호출하고 결과를 화면에 표시합니다. 전표 조회 없이 아래의 연습용 정수 금액을 사용합니다.

### STEP 1. 품목을 담을 구조와 프로그램 준비

프로그램과 FM이 함께 사용할 구조를 ABAP Dictionary에 만들어 활성화하세요. `ZS_W05_GRADE`는 예시 이름입니다. 개인별 이름을 사용하면 제공 코드와 FM에도 같은 이름을 적용하세요.

| 필드 | 타입 | 내용 |
| --- | --- | --- |
| `BUZEI` | NUMC 3 | 품목번호 |
| `DMBTR` | INT4 | 연습용 금액 |
| `GRADE` | CHAR 4 | 등급 |

아래 코드를 `REPORT` 아래에 넣고 `_TOP`, `_S`, `_F` 세 개의 INCLUDE로 나누세요. 주 프로그램에는 INCLUDE와 이벤트별 호출 흐름을 둡니다. 선택 화면의 기본값과 품목 세 건을 먼저 확인하세요.

```abap
DATA : gt_item   TYPE STANDARD TABLE OF zs_w05_grade,
       gt_total  TYPE STANDARD TABLE OF zs_w05_grade,
       gs_item   TYPE zs_w05_grade,
       gs_total  TYPE zs_w05_grade,
       gv_result TYPE zesubrc,
       gv_msg    TYPE sgtxt.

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
  " STEP 3과 STEP 4에서 완성합니다.
ENDFORM.

FORM display_data .
  LOOP AT gt_item INTO gs_item.
    WRITE : / gs_item-buzei, gs_item-dmbtr, gs_item-grade.
  ENDLOOP.
  " STEP 4에서 합계 출력을 추가합니다.
ENDFORM.
```

<details>
<summary>힌트 · 어디까지 옮겨야 할까요?</summary>

`DATA`는 `_TOP`, 선택 화면은 `_S`, `FORM`부터 `ENDFORM`까지는 `_F`에 둡니다. 주 프로그램의 `INITIALIZATION`에서 `set_init_data`를 호출하세요. 첫 실행에서는 등급이 비어 있어도 됩니다.

</details>

### STEP 2. 금액 등급을 판정하는 FM 만들기

Function Group에 아래 인터페이스로 일반 FM을 만들고 활성화하세요. 프로그램이 보낸 internal table의 모든 행에 등급을 채워 돌려줍니다. 품목번호와 금액, 행 수는 그대로 유지하세요.

| 구분 | 이름 | 타입 | 용도 |
| --- | --- | --- | --- |
| Import | `IV_HIGH` | `INT4` | HIGH 기준 |
| Import | `IV_MID` | `INT4` | MID 기준 |
| Export | `EV_RESULT` | `ZESUBRC` | 성공 `'T'`, 실패 `'F'` |
| Export | `EV_MSG` | `SGTXT` | 처리 메시지 |
| Tables | `ET_ITEM` | `STRUCTURE ZS_W05_GRADE` | 금액을 받아 같은 행에 등급을 채움 |

- HIGH 기준이 MID 기준 이하이거나 금액이 음수인 행이 하나라도 있으면 `'F'`와 원인을 돌려주세요. 이때 어느 행의 등급도 바꾸지 않습니다.
- 금액이 HIGH 기준 이상이면 HIGH, 그보다 작고 MID 기준 이상이면 MID, 나머지는 LOW입니다.
- 판정이 끝나면 `'T'`와 성공 메시지를 돌려주세요. FM 안에서는 화면에 출력하지 않습니다.

<details>
<summary>힌트 · 마지막 행의 금액이 음수라면?</summary>

앞의 두 행을 먼저 수정하면 실패 시 일부 등급만 남습니다. 첫 번째 `LOOP`에서 금액을 모두 확인하고, 두 번째 `LOOP`에서 등급을 채워 보세요. work area의 등급을 바꾼 뒤 `MODIFY ... TRANSPORTING grade`로 해당 행에 반영합니다.

</details>

### STEP 3. 품목 세 건을 한 번에 판정하기

`_F`에 `FORM get_grade`를 작성하세요. `TABLES`로 internal table 하나를, `USING`으로 두 기준을 받아 FM을 호출합니다. `make_result`에서 `gt_item`과 품목 기준을 넘기세요. 세 품목을 판정하는 동안 FM은 한 번만 호출합니다.

실패하면 받은 메시지만 표시하고 이후 처리를 중단하세요. 기본값에서 품목 세 건의 등급이 표시되면 다음 단계로 넘어갑니다.

<details>
<summary>힌트 · 세 행을 넘기려면 어디에서 호출할까요?</summary>

FM 안에 이미 `LOOP`가 있습니다. 호출할 때는 한 행을 담는 `gs_item`과 전체 행을 담는 `gt_item` 중 어느 쪽이 필요할까요?

```abap
FORM get_grade TABLES pt_item STRUCTURE zs_w05_grade
               USING  pv_high pv_mid.
  " 두 기준은 EXPORTING, 결과와 메시지는 IMPORTING
  " 등급을 채울 internal table은 TABLES
ENDFORM.
```

</details>

### STEP 4. 합계 한 건에도 같은 FM 사용하기

회계팀이 합계에도 등급을 요청했습니다. `gt_item`의 금액을 더해 `gt_total`에 한 행만 넣으세요. 같은 `get_grade`를 다시 호출하되 이번에는 합계 기준을 넘깁니다. 등급 판정식과 `CALL FUNCTION`은 각각 한 곳에만 작성하세요.

품목 아래에 `TOTAL`, 합계 금액, 합계 등급을 표시합니다. 합계 판정에 실패해도 메시지만 출력하세요.

<details>
<summary>힌트 · 합계가 한 개여도 같은 방식으로 넘길 수 있을까요?</summary>

`LOOP` 안에서는 `gs_total-dmbtr`에 금액을 더합니다. `APPEND`를 반복문 안에 두면 합계가 몇 행 생길까요? 합계 한 행을 넘긴 뒤에는 FM이 수정한 `gt_total`에서 등급을 읽으세요.

| 전달할 값 | 첫 호출 | 두 번째 호출 |
| --- | --- | --- |
| internal table | `gt_item` | `gt_total` |
| HIGH 기준 | `pa_high` | `pa_thigh` |
| MID 기준 | `pa_mid` | `pa_tmid` |

</details>

### STEP 5. 기준을 바꾸고 결과 확인하기

매번 기본값에서 시작합니다. 아래 세 경우를 실행해 결과를 확인하세요.

| 실행 | 변경할 값 | 확인할 내용 |
| --- | --- | --- |
| 1 | 기본값 유지 | 첫 품목은 HIGH 기준과 같습니다. 등급과 합계 금액을 확인하세요. |
| 2 | `pa_thigh`만 5,200,000 | 어떤 행의 등급만 바뀌나요? |
| 3 | `pa_thigh`를 `pa_tmid`와 같은 5,000,000으로 변경 | 품목 판정이 성공해도 오류 메시지만 보이나요? |

<details>
<summary>힌트 · 합계 기준을 바꿨는데 품목 등급도 달라진다면?</summary>

두 `PERFORM`에서 넘긴 기준의 순서를 비교하세요. `get_grade` 안에서 선택 화면 변수를 직접 읽고 있지는 않은지도 확인하세요.

</details>

### 마무리 질문

합계에 포함할 품목을 바꿀 때와 HIGH 판정식을 바꿀 때 각각 어느 소스를 수정할까요? 그 이유를 한 줄씩 적으세요.
