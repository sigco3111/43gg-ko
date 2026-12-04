# 43gg 대형 게임 (한국어판)

> **비공식 한국어 번역판입니다.** 원작은 [JerryLiu369/43gg](https://github.com/JerryLiu369/43gg)(MIT 라이선스)이며, 이 저장소는 UI와 게임 안 문구를 한국어로 옮긴 파생본입니다. 모든 게임의 원저작권은 원작자에게 있습니다. 게임 ID, `?app=<id>` 주소, 저장 키 (`43gg.<id>.*`)는 원작과 동일하게 유지했습니다. `docs/`, `AGENTS.md`, `CONTRIBUTING.md` 등 개발 문서는 아직 중국어 원문 그대로입니다.

설치 없이 눌러서 바로 하는 웹 게임 모음집입니다. 데스크톱 키보드/마우스와 휴대폰 터치를 모두 지원하고, 실전 형식의 입문 안내와 3단계 난이도가 들어 있으며, 진행 상황은 브라우저에 자동 저장됩니다.

원작 데모: <https://jerryliu369.github.io/43gg/>

한국어판 데모: <https://sigco3111.github.io/43gg-ko/>

## 스크린샷

한국어판 라이브 주소(GitHub Pages)에서 직접 캡처한 화면입니다.

| 로비 (데스크톱) | 로비 (모바일 폭 390px) |
| :--- | :--- |
| ![로비](docs/images/ko-hub.png) | ![모바일 로비](docs/images/ko-hub-mobile.png) |

| 경위철도: 목적지 승차권 고르기 | 경위철도 (모바일 폭) |
| :--- | :--- |
| ![경위철도 플레이 화면](docs/images/ko-meridian-play.png) | ![경위철도 모바일](docs/images/ko-meridian-mobile.png) |

| 선기파진 시작 화면 | 천추혼의 시작 화면 |
| :--- | :--- |
| ![선기파진](docs/images/ko-xuanji.png) | ![천추혼의](docs/images/ko-astral.png) |

## 게임 목록

| 게임 | 장르 | 소개 | 작자 / 모델 | 바로가기 |
| :--- | :--- | :--- | :--- | :--- |
| 촌음 | 빛과 그림자 퍼즐 | 주황 고양이는 그늘만 걷습니다. 시간을 돌려 그림자 방향을 바꾸고, 화분을 밀고 구름 그림자를 빌려 해 지기 전에 말린 생선을 물어 오세요 (20스테이지). | JerryLiu369 / Claude Opus 5.5 | `?app=inch-of-shade` |
| 월경정 | 광학 퍼즐 | 손으로 만든 9개 밤 정원에서 은거울을 돌리고 옮겨, 분광, 도약, 삼색 합류로 꽃 방울을 밝힙니다. | JerryLiu369 / Kimi K3.1 Pro | `?app=moon-mirror` |
| 안개바다 굴절 | 광로 퍼즐 | 거울탑을 돌리고 조수와 이색 합광을 이용해 12개 미니 해역의 귀항 등대를 밝힙니다. [항해 안내서](docs/mistlight-voyage.md) | JerryLiu369 / GPT 6 Astra | `?app=mistlight-voyage` |
| 선기파진 | 모래판 전략 | 중앙 선기 고리를 돌려 적의 탄도를 꺾고, 전체 공개 지형 연쇄를 추리합니다. | JerryLiu369 / Gemini 4 Carbon | `?app=xuanji-breach` |
| 묵인: 일섬 | 순간이동 액션 | 수묵풍 탑뷰 검극 액션. 처치하면 일섬이 갱신되고, 찰나의 패링으로 방어를 깹니다. | JerryLiu369 / Gemini 4 Carbon | `?app=ink-blade` |
| 천추혼의 | 방치형 | 태엽 별궤도 공명, 별궁 프리즘 구성, 약 20분에 세 번의 환생. | JerryLiu369 / Gemini 4 Carbon | `?app=astral-orrery` |
| 길성 임대왕 | 빌드 로그라이크 | 4×5 장부 칸에서 월세를 걷고, 인테리어와 3장 합성 승급으로 매 기 청구서를 채웁니다. | JerryLiu369 / Gemini 4 Carbon | `?app=lucky-landlord` |
| CHRONO STAGE | 3D 레이싱 | 6개 랠리 구간, 4륜 서스펜션 물리, 챔피언십 모드. [주행 세팅 안내서](docs/chrono-stage.md) | JerryLiu369 / Gemini 4 Carbon | `?app=chrono-stage` |
| 경위철도 | 영역 전략 | 같은 색 객차 카드를 모아 유럽 지도에 철도를 놓고 터널, 여객선, 역으로 승차권을 잇습니다 (싱글, AI 1~4명). | JerryLiu369 / Claude Opus 5.5 | `?app=meridian-rails` |
| 방촌산하 | 타일 이어 붙이기 | 작은 타일로 성, 역참길, 절, 밭을 잇고 졸개로 땅을 차지합니다. 11개 규칙 모듈을 자유 조합 (2~6명 한 화면). | JerryLiu369 / Claude Opus 5.5 | `?app=fangcun-realms` |
| 치궁탄로 | 물리 로그라이크 | 물리 튕기기, 공중 송풍과 자기 충격으로 공을 조종하며 8종 탄환과 12종 성물로 3막 철 도철을 토벌합니다. | JerryLiu369 / Gemini 4 Neon | `?app=ember-forge` |
| 회향성가 | 3D 시공 레이드 | 일인 군대 사중주 성당 보스전. 16초 악장마다 이동과 기술을 별혼 잔영으로 기록합니다. | JerryLiu369 / Gemini 4 Carbon | `?app=symphony-raid` |
| 급급풍 | 리듬 액션 | 전통극 북잡이로 판, 북, 징, 바라를 두드려 무대의 무사가 창을 내지르게 합니다. 3마당을 완창해 보스들을 토벌하세요. [징북 안내서](docs/ji-ji-feng.md) | JerryLiu369 / MiniMax-M4 | `?app=ji-ji-feng` |
| 예성 | 액션 로그라이크 | 천구가 달을 먹는 밤, 쇠사슬로 별을 휘두릅니다. 열을 모으고 던지고 공중에서 받아 귀신 무리를 날려 보내세요. [야순 안내서](docs/comet-flail.md) | JerryLiu369 / Claude Sonnet 5.5 | `?app=comet-flail` |
| 딩동 빌딩 | 배차 로그라이크 | 건물 하나, 엘리베이터 몇 대, 이레 영업. 배달원, 사장, 이삿짐꾼, 직장인을 문 앞까지 모십니다. [배차 안내서](docs/ding-dong-tower.md) | JerryLiu369 / Qoder | `?app=ding-dong-tower` |

## 로컬 실행

Node.js 22 이상이 필요합니다.

```bash
npm install
npm run dev          # 개발 서버, http://localhost:3000
npm test             # 단위 테스트 (src/**/*.test.ts 자동 탐색)
npm run typecheck    # TypeScript 타입 검사
npm run build        # dist/ 로 빌드
npm run apps:check   # 커밋 전 전체 검사: 키 검사, 타입 검사, 단위 테스트, 빌드, 산출물 감사
```

## 기술 스택과 구조

React 19 + Vite + TypeScript + Tailwind CSS 4, 3D 부분은 Three.js를 씁니다. 모든 게임이 하나의 셸을 공유하며, 로비는 게임 엔진을 불러오지 않고 게임에 들어갈 때만 필요한 코드를 불러옵니다.

```text
src/
├── App.tsx               셸: 라우팅과 상단바
├── apps/
│   ├── registry.ts       게임 등록부. 새 게임은 여기에 등록
│   └── <id>/             각 게임 소스 (engine.ts 순수 로직 + engine.test.ts + *App.tsx 뷰)
├── shell/                로비, 라우팅, 오류 처리
├── game/ render/ components/   CHRONO STAGE의 물리, 렌더링, UI
docs/                     게임 안내서와 장기 호환 규약 (중국어 원문)
skills/kasidia-frontend-law/SKILL.md   프런트엔드 디자인 규범 (KFL)
```

개발 규범은 [AGENTS.md](AGENTS.md)를 참고하세요 (중국어 원문).

## 한국어판 작업 내용

- 로비, 셸, 15개 게임의 화면 문구(버튼, 안내, 도움말, 튜토리얼, 결과 화면, 접근성 라벨)와 경위철도 지도 SVG를 한국어로 옮겼습니다.
- 한글이 깨지지 않도록 글꼴 목록에 Noto Sans KR, Malgun Gothic, Apple SD Gothic Neo 등을 추가했고, 예성의 구글 폰트는 Nanum Brush Script로 바꿨습니다.
- 개발 문서(`docs/`, `AGENTS.md`, `CONTRIBUTING.md`, `kfl-spec.md`, `skills/`)와 코드 주석은 중국어 원문 그대로입니다.

## 검증 상태

확인함:
- `npm run typecheck`, 단위 테스트 199건, `npm run apps:check`(빌드 포함) 통과.
- 배포된 라이브 주소에서 로비와 여러 게임의 시작 화면이 한국어로 표시됨 (데스크톱 폭, 일부는 390px 모바일 폭). 경위철도는 시작 설정과 목적지 승차권 고르기 화면까지 확인.

확인하지 못함:
- 각 게임의 플레이 전 과정(승리/패배, 결과 화면, 도움말 모달 등)을 한국어 문구 기준으로 끝까지 확인하지는 못했습니다.
- 실제 휴대폰 터치 조작, 소리 재생, 3D 효과(에이전트의 클라우드 브라우저는 소프트웨어 렌더링)는 확인하지 못했습니다.
- 번역은 기계 번역 기반이라 어색한 표현이 남아 있을 수 있습니다.

## 라이선스와 출처

원작 저장소의 MIT 라이선스를 그대로 따릅니다 ([LICENSE](LICENSE)). 원작: <https://github.com/JerryLiu369/43gg>

한국어판에서 추가한 글꼴 참조: Noto Sans KR (SIL OFL 1.1, Google Fonts), Nanum Brush Script (SIL OFL 1.1, Google Fonts). 자세한 내용은 [CREDITS.md](CREDITS.md)를 참고하세요.
