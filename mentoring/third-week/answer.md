---
prev: false
next: false
head:
  - [meta, { name: robots, content: noindex }]
---

# 3주차 멘토링 정답 및 해설

각 정답 코드를 별도의 Classic ABAP 연습 프로그램에서 `REPORT` 줄 아래에 붙여넣어 실행합니다.

문제 1·2는 조회 결과를 담을 데이터 객체를 먼저 선언하고, `SELECTION-SCREEN` 블록에서 입력 필드와 기본값을 정의합니다. 선택 화면에서 실행하면 `START-OF-SELECTION`에서 조회와 후처리를 시작합니다.

## 문제 1. 전표 품목 조회와 internal table 후처리

### 정답 코드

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
  SELECT a~bukrs a~gjahr a~belnr a~blart
         b~buzei b~hkont b~shkzg b~dmbtr b~mwskz
         c~text1
    INTO CORRESPONDING FIELDS OF TABLE gt_detail
    FROM bkpf AS a
    INNER JOIN bseg AS b
      ON a~bukrs = b~bukrs
     AND a~gjahr = b~gjahr
     AND a~belnr = b~belnr
    LEFT OUTER JOIN t007s AS c
      ON c~mwskz = b~mwskz
     AND c~spras = sy-langu
     AND c~kalsm = 'TAXKR'
    WHERE a~bukrs = pa_bukrs
      AND a~gjahr = pa_gjahr
      AND a~belnr IN so_belnr
    ORDER BY a~belnr b~buzei.

  LOOP AT gt_detail INTO gs_detail.
    CASE gs_detail-shkzg.
      WHEN 'S'.
        gs_detail-shkzg_txt = '차변'.
      WHEN 'H'.
        gs_detail-shkzg_txt = '대변'.
      WHEN OTHERS.
        gs_detail-shkzg_txt = '기타'.
    ENDCASE.

    IF gs_detail-dmbtr >= 10000.
      gs_detail-amt_grade = '고액'.
    ELSE.
      gs_detail-amt_grade = '일반'.
    ENDIF.

    MODIFY gt_detail FROM gs_detail TRANSPORTING shkzg_txt amt_grade.
  ENDLOOP.

  cl_demo_output=>display( gt_detail ).
```

### 핵심 해설

1. **헤더와 품목의 `JOIN` 기준.** 회사코드, 회계연도, 전표번호를 모두 비교해야 해당 품목이 올바른 전표 헤더와 연결됩니다. `so_belnr`가 비어 있으면 `IN so_belnr`는 참으로 평가되므로 회사코드와 회계연도 조건이 조회 범위를 결정합니다.
2. **세금코드 설명의 `ON` 조건.** `LEFT OUTER JOIN`의 `ON` 절에서 세금코드, 언어, 세금 계산 절차를 모두 비교합니다. 이 조건으로 설명이 조회되지 않아도 품목은 결과에 남고 `TEXT1`은 초기값으로 표시됩니다. 오른쪽 테이블의 언어 조건을 `WHERE`의 동등 비교로 적용하면 해당 설명이 없는 품목이 결과에서 제외됩니다.
3. **internal table 적재와 후처리.** `INTO CORRESPONDING FIELDS OF TABLE`은 조회 결과를 같은 이름의 필드에 넣습니다. `LOOP AT ... INTO`는 현재 행을 work area(작업 영역)에 복사합니다. `MODIFY ... TRANSPORTING`은 지정한 두 필드의 값을 internal table의 현재 행에 반영합니다.

`INTO TABLE`은 조회 결과로 internal table을 채웁니다. 기존 행을 유지하면서 새 조회 행을 추가할 때는 `APPENDING TABLE`을 사용합니다. 필드 이름으로 매핑하면서 추가할 때는 `APPENDING CORRESPONDING FIELDS OF TABLE`을 사용합니다.

## 문제 2. 계정·전표통화별 차변 금액 집계와 정렬

### 정답 코드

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
  SELECT b~hkont
         a~waers
         COUNT( * )     AS item_cnt
         SUM( b~wrbtr ) AS total_amt
    INTO CORRESPONDING FIELDS OF TABLE gt_summary
    FROM bkpf AS a
    INNER JOIN bseg AS b
      ON a~bukrs = b~bukrs
     AND a~gjahr = b~gjahr
     AND a~belnr = b~belnr
    WHERE a~bukrs = pa_bukrs
      AND a~gjahr = pa_gjahr
      AND a~belnr IN so_belnr
      AND b~shkzg = 'S'
    GROUP BY b~hkont a~waers
    HAVING SUM( b~wrbtr ) >= pa_min.

  SORT gt_summary BY total_amt DESCENDING.

  cl_demo_output=>display( gt_summary ).
```

### 핵심 해설

1. **문제 1과의 기술 연결.** 문제 1에서 `ON`으로 결합 조건을, `WHERE`로 결과 행의 조회 조건을 지정했습니다. 문제 2에서는 `WHERE`로 집계 대상 품목을, `HAVING`으로 결과에 남길 그룹을 지정합니다. 원본 필드명으로 매핑하던 방식은 `AS`로 붙인 alias(별칭)로 확장합니다. 문제 1의 `ORDER BY`는 DB 조회 결과를 정렬하고, 문제 2의 `SORT`는 조회를 마친 internal table을 정렬합니다.
2. **집계의 단위와 통화.** `GROUP BY`는 G/L 계정과 전표통화 조합별로 품목을 묶습니다. `COUNT( * )`는 그룹의 품목 건수를 계산합니다. `BKPF-WAERS`는 전표통화이므로 금액은 같은 통화 기준의 `BSEG-WRBTR`를 합산합니다. [SAP FI 통화 필드 설명](https://help.sap.com/docs/SUPPORT_CONTENT/fiaccounting/3361880798.html)
3. **필터가 적용되는 대상.** `b~shkzg = 'S'`는 개별 품목을 판정하는 조건이므로 `WHERE`에 둡니다. `SUM( b~wrbtr ) >= pa_min`은 계정·전표통화별 합계를 판정하는 조건이므로 `HAVING`에 둡니다.
4. **집계 열의 필드 매핑.** `COUNT( * ) AS item_cnt`와 `SUM( b~wrbtr ) AS total_amt`의 alias를 대상 필드 이름에 맞춥니다. 해당 alias를 빠뜨리면 집계값이 대상 필드에 들어가지 않습니다. 검증할 때는 대상 그룹의 기대 건수와 합계를 확인합니다.

## 보너스. `COUNT( * )` 비교

### 정답 코드

별도 연습 프로그램의 `REPORT` 줄 아래에 붙여넣어 실행하면 alias 사용 여부에 따른 결과가 한 표에 표시됩니다.

```abap
DATA: BEGIN OF gs_count,
        test_case TYPE c LENGTH 20,
        item_cnt  TYPE i,
        dbcnt     TYPE i,
        subrc     TYPE i,
      END OF gs_count,
      gt_count LIKE TABLE OF gs_count.

gs_count-test_case = 'WITH ALIAS'.
gs_count-item_cnt  = -1.

SELECT COUNT( * ) AS item_cnt
  FROM bkpf
  INTO gs_count-item_cnt
  WHERE bukrs = '1000'
    AND bukrs <> '1000'.

gs_count-dbcnt = sy-dbcnt.
gs_count-subrc = sy-subrc.
APPEND gs_count TO gt_count.

gs_count-test_case = 'WITHOUT ALIAS'.
gs_count-item_cnt  = -1.

SELECT COUNT( * )
  FROM bkpf
  INTO gs_count-item_cnt
  WHERE bukrs = '1000'
    AND bukrs <> '1000'.

gs_count-dbcnt = sy-dbcnt.
gs_count-subrc = sy-subrc.
APPEND gs_count TO gt_count.

cl_demo_output=>display( gt_count ).
```

### 실행 결과 및 해설

![GT_COUNT 결과 화면. ITEM_CNT, DBCNT, SUBRC는 WITH ALIAS에서 0, 1, 0이고 WITHOUT ALIAS에서 0, 0, 4입니다.](/mentoring/third-week/images/count-result.png)

두 회사코드 조건을 동시에 만족하는 전표가 없으므로 `item_cnt`는 `0`입니다. `GROUP BY` 없이 전체를 집계하고 `COUNT( * )`에 alias를 붙이면, ABAP에 `0`을 담은 집계 결과 한 행이 전달됩니다. 그 결과 `sy-dbcnt`는 `1`, `sy-subrc`는 `0`입니다. [SAP ABAP 7.52 집계 구문](https://help.sap.com/doc/abapdocu_752_index_htm/7.52/en-US/abapselect_clause_col_spec.htm)

이 예제처럼 `COUNT( * )`가 유일한 조회 항목일 때 alias를 생략하면, 원본 0건에 대해 `sy-dbcnt = 0`, `sy-subrc = 4`가 적용됩니다.
