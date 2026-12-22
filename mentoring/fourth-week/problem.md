# 4주차 멘토링 실습 — Report 이벤트와 동적 화면 제어

3주차에는 선택 화면에서 실행한 뒤 `START-OF-SELECTION`에서 전표를 조회했습니다. 이번에는 선택 화면이 열릴 때부터 조회가 시작될 때까지 어떤 이벤트가 발생하는지 확인하고, 3주차 코드를 역할별로 나눠 봅니다.

## 진행 방법

1. 문제 1~3의 제공 코드를 각각 별도의 Classic ABAP 연습 프로그램에서 `REPORT` 줄 아래에 붙여넣습니다.
2. 실행 결과를 먼저 예측합니다. 프로그램을 실행한 뒤 선택 화면에서 문제에 제시된 순서로 조작하고 예측과 실제 결과를 비교합니다.
3. 문제 4는 별도 코딩 없이 3주차 문제 1의 코드를 기준으로 풉니다.

## 문제 1. 이벤트 실행 순서와 `START-OF-SELECTION` 경계

### 제공 코드

```abap
DATA: gv_log TYPE c LENGTH 50,
      gt_log LIKE TABLE OF gv_log.

SELECTION-SCREEN BEGIN OF BLOCK b1 WITH FRAME.
  PARAMETERS: pa_bukrs TYPE bkpf-bukrs DEFAULT '1000',
              pa_date  TYPE sy-datum.
SELECTION-SCREEN END OF BLOCK b1.

END-OF-SELECTION.
  APPEND '1. END-OF-SELECTION' TO gt_log.
  cl_demo_output=>display( gt_log ).

AT SELECTION-SCREEN.
  APPEND '2. AT SELECTION-SCREEN' TO gt_log.

START-OF-SELECTION.
  APPEND '3. START-OF-SELECTION' TO gt_log.

INITIALIZATION.
  pa_date = sy-datum.
  APPEND '4. INITIALIZATION' TO gt_log.
```

### 실행 결과 예측

1. 처음 열린 selection screen(선택 화면)에서 `pa_date`에는 어떤 날짜가 표시될까요? 바로 `F8`을 누르면 `gt_log`에는 어떤 순서로 행이 추가될까요?
2. `START-OF-SELECTION.` 한 줄만 맨 앞에 `*`를 붙여 주석 처리합니다. 아래의 `APPEND` 문은 그대로 두고 프로그램을 새로 실행합니다. 선택 화면에서 `Enter`를 두 번 누른 다음 `F8`을 누르면 `3. START-OF-SELECTION` 문구는 몇 번 출력될까요?

### 확인 포인트

- [03. ABAP Program Map](../../maps/03.ABAP%20program.md)의 **Report 실행 생명주기**와 소스 코드의 이벤트 배치 순서를 비교합니다.
- 이벤트 블록의 시작을 알리는 줄을 주석 처리하면 그 아래 실행문이 어느 블록에 속하는지 확인합니다.

## 문제 2. PBO와 동적 화면 제어

### 제공 코드

```abap
SELECTION-SCREEN BEGIN OF BLOCK b1 WITH FRAME.
  PARAMETERS: pa_hide  AS CHECKBOX USER-COMMAND uc1,
              pa_plain AS CHECKBOX,
              pa_bukrs TYPE bkpf-bukrs DEFAULT '1000' MODIF ID g1,
              pa_gjahr TYPE bkpf-gjahr DEFAULT '2025' MODIF ID g2.
SELECTION-SCREEN END OF BLOCK b1.

AT SELECTION-SCREEN OUTPUT.
  LOOP AT SCREEN.
    IF screen-group1 = 'G1' AND pa_hide = 'X'.
      screen-active = '0'.
      MODIFY SCREEN.
    ENDIF.
  ENDLOOP.

START-OF-SELECTION.
  cl_demo_output=>display( pa_bukrs ).
```

### 실행 결과 예측

1. `pa_plain`과 `pa_hide`를 각각 클릭했을 때 체크 표시와 `pa_bukrs` 입력 필드는 어떻게 바뀔까요? `pa_hide`에서 `USER-COMMAND uc1`을 제거한 뒤에는 체크 직후와 `Enter`를 누른 뒤의 화면을 비교해 보세요.
2. 원래 코드로 복원한 뒤 `pa_hide`를 체크했다가 해제합니다. `screen-active = '1'`을 지정하는 구문이 없어도 `pa_bukrs`가 다시 표시될까요?
3. 선언부의 `MODIF ID g1`과 조건문의 `screen-group1 = 'G1'`은 대소문자가 다릅니다. 조건이 일치할까요?
4. `pa_bukrs`에 `1000`이 입력된 상태에서 `pa_hide`를 체크해 입력 필드를 숨기고 `F8`을 누르면 어떤 값이 출력될까요?

### 확인 포인트

- [05. Screen Map](../../maps/05.Screen.md)의 **Dynpro 순환 흐름**을 참고해 어떤 조작으로 PAI가 발생하고 PBO(`AT SELECTION-SCREEN OUTPUT`)가 다시 실행되는지 확인합니다.
- `G1`과 `G2`에 속한 필드를 비교하고, 화면에 입력 필드가 보이는지와 프로그램에 어떤 값이 남는지를 구분합니다.

## 문제 3. PAI 입력 검증과 메시지 유형별 실행 흐름

### 제공 코드

```abap
SELECTION-SCREEN BEGIN OF BLOCK b1 WITH FRAME.
  PARAMETERS: pa_bukrs TYPE bkpf-bukrs DEFAULT '9999',
              pa_mode  TYPE c LENGTH 1 DEFAULT 'E'. " E / S / D
SELECTION-SCREEN END OF BLOCK b1.

AT SELECTION-SCREEN.
  IF pa_bukrs NE '1000'.
    CASE pa_mode.
      WHEN 'E'.
        MESSAGE '회사코드는 1000만 입력할 수 있습니다.' TYPE 'E'.
      WHEN 'S'.
        MESSAGE '회사코드는 1000만 입력할 수 있습니다.' TYPE 'S'.
      WHEN 'D'.
        MESSAGE '회사코드는 1000만 입력할 수 있습니다.' TYPE 'S' DISPLAY LIKE 'E'.
    ENDCASE.
  ENDIF.

START-OF-SELECTION.
  cl_demo_output=>display( 'START-OF-SELECTION 진입' ).
```

### 실행 결과 예측

`pa_bukrs`를 `9999`로 유지하고 `pa_mode`에 `E`, `S`, `D`를 각각 입력해 `F8`으로 실행합니다. `D`는 이 실습에서 `DISPLAY LIKE` 구문을 선택하기 위해 정한 값입니다.

1. 각 경우에 메시지는 어느 화면의 상태 표시줄에 어떤 아이콘으로 표시될까요?
2. 선택 화면에 머무를까요, 아니면 `START-OF-SELECTION 진입`이라는 출력 결과를 볼 수 있을까요?

### 확인 포인트

- [05. Screen Map](../../maps/05.Screen.md)의 **PAI**와 **메시지 처리**를 참고합니다.
- `TYPE`과 `DISPLAY LIKE`가 메시지 표시와 프로그램 실행 흐름에 각각 어떤 영향을 주는지 확인합니다.

## 문제 4. `INCLUDE`와 `FORM / PERFORM`으로 프로그램 나누기

[3주차 문제 1](../third-week/problem.md)의 전표 품목 조회 코드를 주 프로그램과 세 개의 INCLUDE로 나눠 보세요. [03. ABAP Program Map](../../maps/03.ABAP%20program.md)을 참고해 ①~④에 **주 프로그램**, `_TOP`, `_S`, `_F`를 한 번씩 적어 보세요.

| 코드 구역 | 역할 | 작성 위치 |
| --- | --- | :---: |
| `TABLES`, `DATA` (`gs_detail`, `gt_detail`) | 전역 데이터 선언 | ① |
| `SELECTION-SCREEN BEGIN OF BLOCK ...` | 조회 조건 입력 필드 정의 | ② |
| `START-OF-SELECTION` 등 이벤트 블록 | 실행 시점과 처리 순서 지정 | ③ |
| `LOOP` 안의 차변·대변 구분과 금액 등급 판정 | 세부 처리 로직을 `FORM`으로 정의 | ④ |

이벤트 블록에서 세부 처리 로직을 호출할 때 어떤 구문을 사용하는지도 적어 보세요.
