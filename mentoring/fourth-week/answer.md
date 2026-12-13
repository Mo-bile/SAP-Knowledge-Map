---
prev: false
next: false
head:
  - [meta, { name: robots, content: noindex }]
---

# 4주차 멘토링 정답 및 해설

선택 화면에서 어떤 조작을 했는지에 따라 실행되는 이벤트와 화면에 표시되는 결과를 비교합니다.

## 문제 1. 이벤트 실행 순서와 `START-OF-SELECTION` 경계

### 정답 및 예상 결과

1. 처음 열린 선택 화면에서 `pa_date`에는 현재 시스템 날짜(`sy-datum`)가 표시됩니다. 바로 `F8`을 누르면 `gt_log`에 다음 네 행이 순서대로 추가됩니다.

   ```text
   4. INITIALIZATION
   2. AT SELECTION-SCREEN
   3. START-OF-SELECTION
   1. END-OF-SELECTION
   ```

2. `START-OF-SELECTION.` 한 줄을 주석 처리하고 `Enter` 두 번, `F8` 한 번을 누르면 `3. START-OF-SELECTION` 문구가 **총 3회** 출력됩니다. 각 행의 번호를 순서대로 읽으면 `4 → 2 → 3 → 2 → 3 → 2 → 3 → 1`입니다.

### 핵심 해설

**이벤트 실행 순서**는 ABAP 런타임이 결정합니다. 이 예제에서는 `INITIALIZATION`에서 날짜를 설정하고, 선택 화면에서 `F8`을 누르면 `AT SELECTION-SCREEN`에서 입력을 처리합니다. 검증을 통과하면 `START-OF-SELECTION`을 거쳐 `END-OF-SELECTION`에서 로그를 출력합니다. 소스 코드를 읽기 쉽도록 이벤트 블록을 일반적인 실행 순서에 맞춰 배치하는 것을 권장합니다.

**이벤트 블록의 경계**는 다음 처리 블록이 시작되는 지점입니다. 주석 처리한 뒤에는 두 `APPEND` 문이 모두 `AT SELECTION-SCREEN`에 속합니다.

```abap
AT SELECTION-SCREEN.
  APPEND '2. AT SELECTION-SCREEN' TO gt_log.

*START-OF-SELECTION.
  APPEND '3. START-OF-SELECTION' TO gt_log.
```

`Enter`를 누를 때마다 두 행이 추가되고, `F8`을 눌렀을 때도 두 행이 추가됩니다. 세 번 실행된 것은 3번 문구를 기록하는 `APPEND` 문입니다. 로그의 문구만 보고 `START-OF-SELECTION` 이벤트가 세 번 발생했다고 해석하면 안 됩니다.

## 문제 2. PBO와 동적 화면 제어

### 정답 및 예상 결과

1. `pa_plain`은 클릭하면 체크 표시만 바뀝니다. `pa_hide`는 체크 즉시 `pa_bukrs`를 숨깁니다. `USER-COMMAND uc1`을 제거하면 체크 직후에는 입력 필드가 그대로 보이고, `Enter`를 누르면 숨겨집니다.
2. 원래 코드에서 `pa_hide`를 해제하면 `pa_bukrs` 입력 필드가 **다시 표시됩니다**.
3. `MODIF ID g1`으로 지정한 그룹은 `SCREEN-GROUP1`에서 대문자 `'G1'`로 비교할 수 있습니다. `G2`에 속한 `pa_gjahr`는 이 조건에 해당하지 않습니다.
4. 입력 필드를 숨긴 채 `F8`을 누르면 **`1000`**이 출력됩니다. 화면 속성을 바꿔도 데이터 객체 `pa_bukrs`에는 입력한 값이 남아 있습니다.

### 핵심 해설

**체크박스와 화면 갱신.** `USER-COMMAND uc1`을 지정한 체크박스를 클릭하면 PAI에서 사용자 입력을 처리한 뒤 선택 화면을 다시 표시하기 전에 PBO(`AT SELECTION-SCREEN OUTPUT`)가 실행됩니다. 이때 `LOOP AT SCREEN`으로 화면 요소를 순회하며 `G1`에 속하는 요소만 변경합니다. `pa_plain`은 숨김 조건에 사용하지 않으므로 `Enter`를 눌러도 그 값만으로는 `pa_bukrs`가 숨겨지지 않습니다.

**정적 정의**는 선택 화면 선언부에서 `PARAMETERS ... OBLIGATORY`로 필수 입력을 지정하거나 `SELECTION-SCREEN COMMENT`로 안내 문구를 배치하는 등 화면 요소와 속성을 미리 정하는 것입니다. 문제 1의 `INITIALIZATION`은 첫 화면이 열리기 전에 `pa_date`의 값을 설정하며, PBO마다 다시 실행되지 않습니다.

**`MODIFY SCREEN`의 적용 범위**는 한 번의 화면 표시입니다. 다음 PBO가 시작되면 `SCREEN-ACTIVE`는 `'1'`로 설정되고 `INPUT`, `OUTPUT`, `INVISIBLE` 등은 각 요소의 정적 정의를 따릅니다.

| 시점 | PBO에서 실행되는 처리 | `pa_bukrs` |
| --- | --- | --- |
| 처음 표시 | `pa_hide`가 비어 있어 변경하지 않음 | 표시 |
| 체크 후 | `G1`에 `screen-active = '0'`을 적용하고 `MODIFY SCREEN` 실행 | 숨김 |
| 체크 해제 후 | 새 PBO에서 숨김 조건이 거짓이므로 변경하지 않음 | 다시 표시 |

`PARAMETERS ... NO-DISPLAY`를 선언하면 선택 화면에 해당 입력 필드가 생성되지 않습니다. 이 경우에는 `MODIFY SCREEN`으로 필드를 표시할 수 없습니다.

## 문제 3. PAI 입력 검증과 메시지 유형별 실행 흐름

### 정답 및 예상 결과

`pa_bukrs`가 `9999`일 때의 결과입니다. `D`는 실습용 분기값이며 이 분기에서 실행하는 메시지의 실제 유형은 `S`입니다.

| `pa_mode` | 메시지 구문 | 기본 표시 위치와 형식 | `START-OF-SELECTION` 진입 |
| :---: | --- | --- | :---: |
| `E` | `TYPE 'E'` | 선택 화면 상태 표시줄에 오류 아이콘 | 차단 |
| `S` | `TYPE 'S'` | 다음 화면 상태 표시줄에 상태 메시지 아이콘 | 진입 |
| `D` | `TYPE 'S' DISPLAY LIKE 'E'` | 다음 화면 상태 표시줄에 오류 아이콘 | 진입 |

### 핵심 해설

1. **`TYPE 'E'`**가 `AT SELECTION-SCREEN`에서 발생하면 현재 입력 처리가 중단됩니다. 사용자는 선택 화면에서 값을 수정한 뒤 다시 실행할 수 있습니다.
2. **`TYPE 'S'`**는 `MESSAGE` 다음 문장부터 처리를 계속합니다. 메시지는 기본적으로 다음 화면의 상태 표시줄에 나타납니다. 이 예제에서는 `F8`으로 실행했으므로 `START-OF-SELECTION`에 진입합니다.
3. **`DISPLAY LIKE 'E'`**는 표시 아이콘을 오류 형태로 바꿉니다. 실제 메시지 유형은 `S`이므로 실행은 계속됩니다. 아이콘과 별개로 `cl_demo_output`에 `START-OF-SELECTION 진입`이 출력되는지 확인하면 실행 흐름을 구분할 수 있습니다.

실습에서는 메시지 문구를 코드에 직접 작성했습니다. 여러 프로그램에서 공유할 메시지는 `SE91`의 Message Class에서 관리할 수 있습니다. 선택 화면에 표시할 필드 레이블은 Selection Text로, 프로그램에서 사용하는 일반 문구는 Text Symbol로 관리합니다.

## 문제 4. `INCLUDE`와 `FORM / PERFORM`으로 프로그램 나누기

### 정답

| 코드 구역 | INCLUDE 접미사 | 역할 |
| --- | :---: | --- |
| ① `TABLES`, `DATA` | `_TOP` | `gs_detail`, `gt_detail` 등 전역 데이터 선언 |
| ② `SELECTION-SCREEN` 블록 | `_S` | 회사코드, 회계연도, 전표번호 입력 조건 정의 |
| ③ `START-OF-SELECTION` | `_E` | `PERFORM`으로 조회, 후처리, 출력 순서 지정 |
| ④ `LOOP`과 차변·대변 구분, 금액 등급 판정 | `_F` | `FORM ... ENDFORM`으로 세부 처리 정의 |

### 구조 예시

3주차 문제 1의 전역 선언과 선택 화면을 각각 `_TOP`과 `_S`에 둔 뒤 아래처럼 나눌 수 있습니다. 조회와 후처리 코드는 주석으로 줄여 표시했습니다.

**`_E`에서 처리 순서를 지정합니다.**

```abap
START-OF-SELECTION.
  PERFORM get_data.
  PERFORM process_data.
  PERFORM display_data.
```

**`_F`에서 각 Subroutine을 정의합니다.**

```abap
FORM get_data.
  " SELECT로 전표 품목과 세금코드 설명을 gt_detail에 저장합니다.
ENDFORM.

FORM process_data.
  " LOOP에서 차변·대변과 금액 등급을 판정하고 gt_detail에 반영합니다.
ENDFORM.

FORM display_data.
  cl_demo_output=>display( gt_detail ).
ENDFORM.
```

### 핵심 해설

1. **`INCLUDE`**는 프로그램을 생성할 때 해당 위치에 별도의 소스를 포함합니다. `_TOP`, `_S`, `_E`, `_F`는 이 실습에서 역할을 구분하기 위해 사용하는 명명 관례입니다.
2. **`PERFORM`**은 `FORM ... ENDFORM`으로 정의한 Subroutine을 호출합니다. 처리가 끝나면 호출한 위치로 돌아와 다음 문장을 실행합니다.
3. **변수의 범위.** Subroutine 내부에서 선언한 지역 변수는 해당 Subroutine에서만 사용할 수 있습니다. 같은 프로그램의 전역 데이터에도 접근할 수 있으므로 `display_data`에서 `_TOP`에 선언한 `gt_detail`을 바로 출력할 수 있습니다.
