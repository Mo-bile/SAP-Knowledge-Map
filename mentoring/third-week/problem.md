# 3주차 멘토링 실전 구현 실습

Classic ABAP에서 전표 품목을 조회하고, 같은 조회 조건으로 계정·전표통화별 차변 금액을 집계합니다.

## 진행 방법

1. 두 문제를 각각 별도의 연습 프로그램에서 풉니다. 제공 코드를 프로그램의 `REPORT` 줄 아래에 붙여넣습니다.
2. 조회 결과를 담을 데이터 객체를 먼저 선언하고, selection screen(선택 화면)의 입력 필드와 기본값을 정의합니다.
3. 선택 화면에서 실행하면 `START-OF-SELECTION`으로 넘어갑니다. 이 블록에 Open SQL 조회와 internal table 후처리를 작성합니다.
4. 먼저 스스로 구현해 보고, 막히면 문제별 힌트를 1단계부터 순서대로 펼칩니다.
5. 결과는 실행 화면에서 각 문제의 자가 검증 항목과 비교합니다.

## 문제 1. 전표 품목 조회와 internal table 후처리

### 구현 요구사항

1. `BKPF`와 `BSEG`를 회사코드(`BUKRS`), 회계연도(`GJAHR`), 전표번호(`BELNR`)로 결합합니다. 조회에는 selection screen의 `pa_bukrs`, `pa_gjahr`, `so_belnr`를 적용합니다. `so_belnr`가 비어 있으면 입력한 회사코드·회계연도의 전표 품목을 조회합니다.
2. 품목의 세금코드(`MWSKZ`)에 해당하는 `T007S-TEXT1`을 함께 조회합니다. 로그온 언어(`sy-langu`)와 세금 계산 절차 `'TAXKR'`에 해당하는 설명을 품목당 최대 한 건 연결합니다. 세금코드 또는 설명이 없는 품목도 결과에 포함합니다.
3. 전표번호(`BELNR`), 품목번호(`BUZEI`) 순으로 오름차순 정렬합니다.
4. 조회 결과인 internal table `gt_detail`을 순회하며 다음 두 필드를 채워 같은 internal table에 반영합니다.
   - `shkzg_txt`는 `SHKZG`가 `'S'`이면 `차변`, `'H'`이면 `대변`, 그 외에는 `기타`입니다.
   - `amt_grade`는 현지통화 금액 필드 `DMBTR`의 수치가 `10000` 이상이면 `고액`, 미만이면 `일반`입니다.

### 자가 검증

- [ ] `so_belnr`를 비우면 회사코드와 회계연도에 해당하는 전표 품목이 조회되는가?
- [ ] 세금코드 또는 설명이 없는 품목이 결과에 포함되는가?
- [ ] 같은 전표번호와 품목번호 조합이 한 번씩 표시되고, 전표번호와 품목번호 순으로 정렬되는가?
- [ ] 차변·대변 구분과 금액 등급이 요구사항대로 표시되는가?

### 예상 실행 결과

회사코드 `1000`, 회계연도 `2025`, 전표번호 `0019000027`~`0019000030`의 조회 예시입니다. 이미지를 누르면 원본 크기로 볼 수 있습니다.

[![GT_DETAIL 결과 화면. 전표 4건의 품목 8행에 차변·대변 구분, 금액 등급, 세금코드 설명이 표시됩니다.](/mentoring/third-week/images/detail-result.png)](/mentoring/third-week/images/detail-result.png)

### 제공 코드

```abap
TABLES: bkpf.

DATA: BEGIN OF gs_detail,
        bukrs     TYPE bkpf-bukrs,
        gjahr     TYPE bkpf-gjahr,
        belnr     TYPE bkpf-belnr,
        blart     TYPE bkpf-blart,
        buzei     TYPE bseg-buzei,
        hkont     TYPE bseg-hkont,
        shkzg     TYPE bseg-shkzg,
        shkzg_txt TYPE c LENGTH 10,
        dmbtr     TYPE bseg-dmbtr,
        amt_grade TYPE c LENGTH 10,
        mwskz     TYPE bseg-mwskz,
        text1     TYPE t007s-text1,
      END OF gs_detail,
      gt_detail LIKE TABLE OF gs_detail.

SELECTION-SCREEN BEGIN OF BLOCK b1 WITH FRAME.
  PARAMETERS: pa_bukrs TYPE bkpf-bukrs DEFAULT '1000',
              pa_gjahr TYPE bkpf-gjahr DEFAULT '2025'.
  SELECT-OPTIONS: so_belnr FOR bkpf-belnr.
SELECTION-SCREEN END OF BLOCK b1.

" 선택 화면에서 실행하면 아래 블록으로 넘어갑니다.
START-OF-SELECTION.
  " 1. 전표 품목과 세금코드 설명을 조회하여 gt_detail에 저장합니다.

  " 2. gt_detail을 순회하며 차변·대변 구분과 금액 등급을 채웁니다.

  cl_demo_output=>display( gt_detail ).
```

### 단계별 힌트

<details>
<summary>1단계 · 조회와 후처리 나누기</summary>

- Open SQL 지도의 **SQL 요청부**와 **프로그램 메모리**를 참고합니다. 전표 헤더와 품목을 연결할 때 회사코드·회계연도·전표번호를 모두 비교합니다.
- ABAP Program 지도의 **메모리 공간 할당 & 협력**을 참고합니다. internal table의 행을 work area(작업 영역)인 `gs_detail`로 읽어 가공합니다.

</details>

<details>
<summary>2단계 · 설명이 없는 품목 유지하기</summary>

- 품목을 기준으로 세금코드 설명을 `LEFT OUTER JOIN`합니다. `T007S`의 언어와 세금 계산 절차는 `ON` 절에 둡니다.
- `INTO CORRESPONDING FIELDS OF TABLE`을 사용하면 조회한 필드가 같은 이름의 internal table 필드에 들어갑니다.
- `LOOP AT ... INTO`는 행을 work area에 복사합니다. 바꾼 두 필드를 `MODIFY ... TRANSPORTING`으로 현재 행에 반영합니다.

</details>

<details>
<summary>3단계 · <code>SELECT</code>와 <code>LOOP</code> 뼈대</summary>

```abap
SELECT a~bukrs a~gjahr a~belnr a~blart
       b~buzei b~hkont b~shkzg b~dmbtr b~mwskz
       c~text1
  INTO CORRESPONDING FIELDS OF TABLE gt_detail
  FROM bkpf AS a
  INNER JOIN bseg AS b
    ON a~bukrs = b~bukrs AND a~gjahr = b~gjahr AND a~belnr = b~belnr
  LEFT OUTER JOIN t007s AS c
    ON c~mwskz = b~mwskz AND c~spras = sy-langu AND c~kalsm = 'TAXKR'
  WHERE ...
  ORDER BY a~belnr b~buzei.

LOOP AT gt_detail INTO gs_detail.
  " CASE와 IF로 두 필드의 값을 채웁니다.
  MODIFY gt_detail FROM gs_detail TRANSPORTING shkzg_txt amt_grade.
ENDLOOP.
```

</details>

## 문제 2. 계정·전표통화별 차변 금액 집계와 정렬

**문제 1에서의 기술 확장** — 문제 1에서 작성한 `BKPF`·`BSEG` 복합 키 `INNER JOIN`과 `WHERE`/`IN` 조건을 그대로 활용합니다. 이번에는 `GROUP BY`와 `HAVING`으로 집계하고, `AS`로 붙인 alias(별칭)를 internal table 필드에 매핑한 뒤 ABAP의 `SORT`로 정렬합니다.

### 구현 요구사항

1. 문제 1과 동일한 입력 조건을 사용하고, 차변(`SHKZG = 'S'`) 품목을 집계합니다.
2. G/L 계정(`BSEG-HKONT`)과 전표통화(`BKPF-WAERS`) 조합별로 품목 건수(`item_cnt`)와 전표통화 금액(`BSEG-WRBTR`) 합계(`total_amt`)를 계산해 internal table `gt_summary`에 저장합니다.
3. 합계가 최소 기준값 `pa_min` 이상인 그룹을 결과에 남깁니다.
4. `gt_summary`를 `total_amt` 내림차순으로 정렬하고 `cl_demo_output=>display( gt_summary ).`로 출력합니다. 기준값과 정렬에는 조회한 금액 필드의 수치를 사용합니다.

### 자가 검증

- [ ] 결과의 `item_cnt`와 `total_amt`가 해당 계정·전표통화의 기대 건수 및 합계와 일치하는가?
- [ ] `WHERE`(집계 전 조건)와 `HAVING`(집계 후 조건)이 올바른 위치에 분리되어 있는가?
- [ ] 대변 품목이 집계에서 제외되는가?
- [ ] `pa_min`보다 합계가 작은 그룹이 제외되고, 기준값과 같은 그룹은 포함되는가?
- [ ] 결과가 `total_amt` 내림차순으로 표시되는가?

### 예상 실행 결과

같은 전표의 차변 품목을 계정·전표통화별로 집계한 예시입니다. `TOTAL_AMT`가 큰 그룹부터 표시됩니다.

![GT_SUMMARY 결과 화면. 계정·전표통화별 4개 그룹이 합계 금액 내림차순으로 표시됩니다.](/mentoring/third-week/images/summary-result.png)

### 제공 코드

```abap
TABLES: bkpf.

DATA: BEGIN OF gs_summary,
        hkont     TYPE bseg-hkont,
        waers     TYPE bkpf-waers,
        item_cnt  TYPE i,
        total_amt TYPE bseg-wrbtr,
      END OF gs_summary,
      gt_summary LIKE TABLE OF gs_summary.

SELECTION-SCREEN BEGIN OF BLOCK b1 WITH FRAME.
  PARAMETERS: pa_bukrs TYPE bkpf-bukrs DEFAULT '1000',
              pa_gjahr TYPE bkpf-gjahr DEFAULT '2025',
              pa_min   TYPE bseg-wrbtr DEFAULT '10000'.
  SELECT-OPTIONS: so_belnr FOR bkpf-belnr.
SELECTION-SCREEN END OF BLOCK b1.

" 선택 화면에서 실행하면 아래 블록으로 넘어갑니다.
START-OF-SELECTION.
  " 조회, 집계, 정렬, 출력 코드를 작성합니다.
```

### 단계별 힌트

<details>
<summary>1단계 · 집계 전과 집계 후의 조건 구분하기</summary>

- 집계할 품목은 selection screen의 입력값과 차변 조건으로 정합니다.
- 계정과 전표통화로 그룹을 만든 후, 각 그룹의 건수와 합계를 구합니다.
- 최소 기준값은 그룹별 합계를 구한 후 적용합니다.

</details>

<details>
<summary>2단계 · 결과 필드에 이름으로 매핑하기</summary>

- `WHERE`에 원본 품목 조건을, `HAVING`에 그룹별 합계 조건을 작성합니다.
- `COUNT( * )`와 `SUM( b~wrbtr )`에 `AS`로 alias를 붙여 각각 `item_cnt`와 `total_amt`에 매핑합니다.
- 조회 후 `SORT`로 internal table의 `total_amt`를 내림차순 정렬합니다.

</details>

<details>
<summary>3단계 · 집계 구문의 뼈대</summary>

```abap
SELECT b~hkont a~waers
       COUNT( * )     AS item_cnt
       SUM( b~wrbtr ) AS total_amt
  INTO CORRESPONDING FIELDS OF TABLE gt_summary
  FROM bkpf AS a
  INNER JOIN bseg AS b
    ON ...
  WHERE ...
  GROUP BY b~hkont a~waers
  HAVING ....

SORT gt_summary BY total_amt DESCENDING.
```

</details>

## 보너스. 원본이 0건인데 집계 결과는 왜 1행일까?

문제 2의 `START-OF-SELECTION` 블록 끝에 다음 코드를 추가하고, 출력 화면에서 `gv_cnt`, `gv_dbcnt`, `gv_subrc`를 확인합니다. 이 예제의 두 조건을 동시에 만족하는 회사코드는 없습니다.

```abap
DATA: gv_cnt   TYPE i,
      gv_dbcnt TYPE i,
      gv_subrc TYPE i.

SELECT COUNT( * ) AS item_cnt
  FROM bkpf
  INTO gv_cnt
  WHERE bukrs = '1000'
    AND bukrs <> '1000'.

gv_dbcnt = sy-dbcnt.
gv_subrc = sy-subrc.

WRITE: / 'gv_cnt',   gv_cnt,
       / 'sy-dbcnt', gv_dbcnt,
       / 'sy-subrc', gv_subrc.
```
