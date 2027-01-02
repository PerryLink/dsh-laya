# dsh-laya

**"예/아니오, 어떤 선택, 몇 점"을 한 번의 로컬 순전파로—확률만 호스트로 돌아오고 state는 이 기기를 떠나지 않습니다.**

[简体中文](README.md) · [English](README-en.md) · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

![DeepSeek Harness Web UI 플러그인 목록의 dsh-laya 실제 카드 스크린샷](docs/assets/dsh-laya-plugins-card-2026-12-13.png)

*실제 캡처(2026-12-13): DeepSeek Harness Web UI 플러그인 패널의 `dsh-laya` 카드.*

## 소개

`dsh-laya`는 Laya 타입 지정 로컬 의사결정(`noul`, `choice`, `score`)을 일급 Cordis 서비스 `ctx.laya`와 동시성 안전한 2개 모델 도구(`laya_ask`, `laya_plan`)로 DeepSeek Harness에 노출합니다. 로컬 loopback HTTP(기본 `127.0.0.1:8787`)로 Python `laya-mcp serve` 사이드카와 통신해 구조화 라벨·보정 구간·척도 점수만 반환하며 원본 `state`는 로컬에 유지됩니다.

## 빠른 시작

1. Python `laya-mcp serve` 사이드카를 실행합니다(Python `>=3.10`, PyTorch, 약 650 MB 로컬 가중치 필요):

```sh
laya-mcp serve --host 127.0.0.1 --port 8787
```

2. DeepSeek Harness 프로필에 `dsh-laya`를 설치합니다:

```sh
dsh plugin --profile web add dsh-laya
```

3. 프로필을 다시 불러온 뒤 채팅에서 `laya_ask`(`noul` + 명확한 `boundary`)를 호출하거나 다른 플러그인에서 `ctx.laya.ask(...)`를 사용합니다.

## 핵심 기능

- **3가지 타입 지정 로컬 결정 원시 연산**: `noul`(`no` / `uncertain` / `yes` 구간), `choice`(후보 라벨 단일 선택), `score`(연속 척도 점수).
- **일급 Cordis 서비스 `ctx.laya`**: `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, `loopback` 제공.
- **동시성 안전 도구**: `laya_ask`와 `laya_plan` 모두 읽기 전용으로 병렬 멀티툴 호출에 안전.
- **3가지 사이드카 수명 주기 모드**: `never`(기존 서버만 연결), `attach`(헬스 체크 후 재사용), `spawn`(자식 프로세스 자동 실행).

## 동작 원리

![호스트에서 로컬 loopback 사이드카로 이어지는 dsh-laya 데이터 흐름도](docs/assets/dsh-laya-flow-v5-light.svg)

모델 또는 동료 플러그인이 `laya_ask` / `ctx.laya.ask`를 호출하면 `dsh-laya`가 `state`와 타입 지정 질문을 로컬 loopback의 `laya-mcp serve`로 전달합니다. 사이드카는 로컬에서 단일 순전파를 수행하고 라벨·확률 구간·점수·헬스 상태만 반환합니다.

## 명령, 도구 및 UI

| 항목 | 유형 | 설명 |
| :--- | :--- | :--- |
| `laya_ask` | 모델 도구 | 로컬 `state`에 대해 `noul` / `choice` / `score` 질문을 평가해 구조화 결과 반환 |
| `laya_plan` | 모델 도구 | 여러 후보 동작에 대한 로컬 타입 지정 결정 계획 생성 |
| `ctx.laya` | Cordis 서비스 | `ask`, `plan`, `health`, `capabilities`, `sidecarUrl`, `loopback` 제공 |

## 설정

전체 6개 설정 키의 스키마와 검증 규칙은 [docs/configuration.md](docs/configuration.md)를 참고하세요.

| 키 | 기본값 | 설명 |
| :--- | :--- | :--- |
| `sidecarUrl` | `127.0.0.1:8787` (로컬 HTTP) | 로컬 `laya-mcp serve` 엔드포인트(기본 loopback) |
| `requestTimeoutMs` | `30000` | 단일 결정 HTTP 요청 타임아웃(ms) |
| `lifecycle` | `never` | 사이드카 관리 모드: `never` / `attach` / `spawn` |
| `spawnCommand` | `laya-mcp serve` | `lifecycle: "spawn"` 시 사이드카 실행 명령 |
| `spawnTimeoutMs` | `20000` | 자동 실행 사이드카 준비 대기 타임아웃(ms) |
| `logLevel` | `info` | 플러그인 로그 수준(`debug` / `info` / `warn` / `error`) |

## 보안 경계, 권한 및 알려진 제한

- **선언 기능**: `network:egress`, `tools:register`, `subprocess`(`sidecarUrl`은 기본 loopback `127.0.0.1`로 제한).
- **로컬 데이터 유지**: 기본 설정에서는 `state`와 가중치가 로컬에만 머뭅니다. 원격 주소로 변경 시 전송 보안과 인증은 사용자가 책임져야 합니다.
- **실측 제약**: `noul` 질문에는 반드시 명확한 `boundary`를 지정해야 합니다. `confidence`는 분포 집중도이며 절대 정확도가 아닙니다. GPU 없이 CPU로 폴백하면 상태가 `degraded`로 표시됩니다. 자동 언어 감지는 `en`/`fr`/`de`/`es`/`pt`/`it`/`nl`을 지원합니다.

## 호환성

DSH `>=0.3.0-rc.4 <0.4.0-0 || >=0.4.0-alpha.1 <0.5.0-0` · Node `^24.22.3 || >=26.13.1` · 사이드카 요구사항 Python `>=3.10` + PyTorch(약 650 MB 가중치) · 라이선스 `Apache-2.0`

## 확장 및 고급 활용

- 다른 플러그인에서 `ctx.inject(['laya'], ...)`로 주입하고 `ctx.laya.health()` 결과에 따라 로컬 결정 분기를 적용할 수 있습니다.
- 동일 `state`에 대한 여러 질문은 한 번의 `laya_ask` 호출로 묶어 인코딩 비용을 줄이세요.

## FAQ

- **`noul` 판정이 부정확한 이유는?** 각 `noul` 질문에 명확한 `boundary`를 넣었는지 확인하세요. 누락 시 무작위에 가까운 결과가 나옵니다.
- **`127.0.0.1:8787`에 연결할 수 없다면?** `laya-mcp serve` 실행 여부를 확인하거나 `lifecycle`을 `spawn`으로 설정하고 `spawnCommand`를 지정하세요.
- **GPU 없이도 실행되나요?** CPU 폴백으로 동작하지만 상태가 `degraded`로 표시되며 추론 지연이 커집니다.

## 생태계 및 상호운용성

`dsh-laya`는 PerryLink DSH 플러그인 제품군의 일부로 승인·분류·라우팅 플러그인에 로컬 저지연 판별을 제공합니다. 전체 목록은 [docs/family.md](docs/family.md)를 확인하세요.

## 개발 및 라이선스

```sh
pnpm install
pnpm run check
```

라이선스: [Apache-2.0](LICENSE).
