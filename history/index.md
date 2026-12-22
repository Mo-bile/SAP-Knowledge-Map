---
title: MAP 히스토리
description: 주요 변경 시점에 보관한 SAP Knowledge Map
aside: false
prev: false
next: false
---

# MAP 히스토리

각 지도는 하루에 한 번, 그날 첫 변경 전 상태를 기준으로 보관합니다. **과거 MAP 보기**에서는 현재 지도와 내용이 다른 날짜만 표시합니다.

## 2026.12.21 · 일반 Dynpro와 모듈화 지도 추가 전

[Comprehensive Map](./2026-12-21/01.comprehensive%20map.md) · [DDIC Map](./2026-12-21/02.DDIC.md) · [ABAP Program Map](./2026-12-21/03.ABAP%20program.md) · [Open SQL Map](./2026-12-21/04.Open%20SQL.md) · [Screen Map](./2026-12-21/05.Screen.md)

## 2026.12.12~13 · Report와 선택 화면 흐름 개선 전

01~04번은 12일 첫 변경 전 상태입니다. 12일에 추가한 05번은 13일 검증 경로를 분리하기 전 상태입니다.

[Comprehensive Map](./2026-12-12/01.comprehensive%20map.md) · [DDIC Map](./2026-12-12/02.DDIC.md) · [ABAP Program Map](./2026-12-12/03.ABAP%20program.md) · [Open SQL Map](./2026-12-12/04.Open%20SQL.md) · [Screen Map](./2026-12-13/05.Screen.md)

## 2026.12.01 · ABAP 메모리·조회·디버깅 관계 정리

<!-- Source: 70ae99a98c8d6aecbdc4155917aa86ea73056a6e -->

- ABAP 지도에서 TYPE·LIKE 선언과 메모리 객체별 역할을 구분하고, 화면·가공·DB 조회를 디버깅으로 확인하는 관계를 정리했습니다.
- 전체 지도와 Open SQL 지도에서 입력 조건이 DB 조회로 이어지고, 결과가 Work Area 또는 Internal Table에 적재되는 흐름을 연결했습니다.

[Comprehensive Map](./2026-12-01/01.comprehensive%20map.md) · [DDIC Map](./2026-12-01/02.DDIC.md) · [ABAP Program Map](./2026-12-01/03.ABAP%20program.md) · [Open SQL Map](./2026-12-01/04.Open%20SQL.md)

## 2026.11.25 · Open SQL 지도 추가 및 실행 흐름 정리

<!-- Source: 25255d7762d05ffa6a4b922307af3ea6e7b9d690 -->

- Open SQL 지도를 추가해 ABAP의 DB 요청이 Database Interface와 Table Buffer를 거쳐 프로그램 메모리로 돌아오는 흐름을 담았습니다.
- ABAP 지도를 타입 준비, 메모리 객체 생성, 런타임 처리, 디버깅 순서로 정리했습니다.

[Comprehensive Map](./2026-11-25/01.comprehensive%20map.md) · [DDIC Map](./2026-11-25/02.DDIC.md) · [ABAP Program Map](./2026-11-25/03.ABAP%20program.md) · [Open SQL Map](./2026-11-25/04.Open%20SQL.md)
