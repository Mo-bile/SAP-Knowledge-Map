---
title: SAP Knowledge Map
description: SAP 전체 구조부터 데이터 설계, 프로그램 실행, DB 접근까지 연결해서 살펴보는 학습 지도
aside: false
outline: false
---

# SAP Knowledge Map

SAP 개념의 위치와 역할, 서로 연결되는 흐름을 살펴보는 지식 지도입니다. 전체 구조에서 시작해 각 영역을 자세히 탐색할 수 있습니다.

## [Comprehensive Map](./maps/01.comprehensive%20map.md)

**SAP 전체 아키텍처.** 화면, 백엔드 로직, 데이터 계층의 위치와 연결 관계를 한눈에 살펴봅니다.

## [DDIC Map](./maps/02.DDIC.md)

**데이터 설계 및 접근 구조.** Domain과 Data Element에서 테이블 정의, 활성화, 조회·유지보수로 이어지는 흐름을 살펴봅니다.

## [ABAP Program Map](./maps/03.ABAP%20program.md)

**실행 로직 및 메모리 흐름.** 데이터 타입을 참조해 메모리 객체를 만들고, Work Area와 Internal Table을 가공하는 과정과 재사용 모듈 호출, Report 이벤트 순서를 살펴봅니다.

## [Open SQL Map](./maps/04.Open%20SQL.md)

**DB 접근 및 데이터 조회 흐름.** ABAP의 요청이 Database Interface와 Table Buffer를 거쳐 DB 및 프로그램 메모리로 이어지는 경로를 살펴봅니다.

## [Screen Map](./maps/05.Screen.md)

**화면과 사용자 입력.** Report의 선택 화면과 Module Pool의 일반 Dynpro에서 입력 검증 이후 흐름이 어떻게 달라지는지 비교합니다.

## [Modularization Map](./maps/06.Modularization.md)

**로직 재사용과 데이터 전달.** 서브루틴이 원본 값을 바꾸는 시점과 Function Module이 업무 결과와 예외를 돌려주는 방식을 살펴봅니다.

## 학습 자료

### 멘토링 1주차

- [퀴즈](./mentoring/first-week/problem.md) — 지도에서 익힌 개념을 코드와 상황에 적용해 봅니다.
- [정답 및 해설](./mentoring/first-week/solution.md) — 퀴즈의 정답과 해설을 확인합니다.

### 멘토링 2주차

- [디버깅 실습 & 개념 퀴즈](./mentoring/second-week/problem.md) — 디버거로 변수와 테이블 값을 확인하고, 메모리 가공과 조회 조건을 점검합니다.
- [디버깅 해설 & 퀴즈 정답](./mentoring/second-week/solution.md) — 디버깅 실습의 수정 코드와 개념 퀴즈 정답을 확인합니다.

### 멘토링 3주차

- [퀴즈](./mentoring/third-week/problem.md) — Classic ABAP으로 전표 품목을 조회하고 계정·전표통화별 차변 금액을 집계합니다.

### 멘토링 4주차

- [퀴즈](./mentoring/fourth-week/problem.md) — Report 이벤트 순서와 선택 화면의 동작을 예측하고 3주차 전표 조회 코드를 역할별로 나눠 봅니다.
- [정답 및 해설](./mentoring/fourth-week/answer.md) — 이벤트 실행 순서와 화면 제어 결과를 확인하고 INCLUDE와 서브루틴의 역할을 살펴봅니다.

### 멘토링 5주차

- [퀴즈](./mentoring/fifth-week/problem.md) — O/X 12문항을 풀고 서브루틴으로 금액 등급을 판정한 뒤 두 프로그램에서 같은 Function Module로 전표를 조회합니다.
