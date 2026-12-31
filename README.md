# GroupWare AI Project

> Spring Boot 기반 사내 업무 포털의 학습용 시작 프로젝트입니다. 전자결재, 조직/회원, 메일, 메신저, 게시판, 커뮤니티 기능을 단계적으로 확장하고, 업무 자료를 검색하는 AI 챗봇은 Python 서비스로 연동하는 것을 목표로 합니다.

## 프로젝트 소개

GroupWare AI Project는 개인 학습을 위해 업무 협업 시스템의 구조를 직접 설계하고 구현하는 프로젝트입니다. 백엔드는 Spring Boot로 구성하고, AI 챗봇은 별도의 Python FastAPI 서비스로 분리합니다. 현재 저장소에는 STS에서 실행할 수 있는 Spring Boot 기반과 반응형 대시보드 UI, 챗봇 API 자리표시자가 포함되어 있습니다.

**현재 상태:** 로그인, 역할별 API 접근 제어, 직원 조회·등록·수정 및 시스템 권한 변경을 구현했습니다. 대시보드의 업무 카드와 결재·메일·메신저 화면은 샘플 UI이며, 해당 업무 API는 아직 연결되지 않았습니다.

## 릴리즈 노트

### 2026-12-31 · v0.4.0 — 직원 수정 및 권한 관리

- `PUT /api/members/{id}`로 이름, 이메일, 부서, 직급을 수정하고 수정 시각을 기록합니다.
- 기존 직급과 변경 직급을 비교해 하위 직급 변경을 제한합니다.
- `PUT /api/members/{id}/role`을 추가하고 프로그램 관리자만 접근하도록 설정했습니다.
- 일반 권한 변경은 `01`, `02`만 허용하며 기존 `03` 계정은 별도로 관리합니다.
- 직원 수정 창과 권한 변경 창을 연결하고 CSRF 토큰을 사용합니다.
- 관리자 전용 권한 관리 화면, 권한 배지와 관리 화면 디자인을 개선했습니다.
- H2 개발 데이터에 `03` 관리자 테스트 계정을 추가했습니다.

직급 비교 기준에 없는 `TEAM_LEAD`, `CEO`의 수정 정책은 추가 정의가 필요합니다.

## 2026-12-27 · v0.2.0

#### 로그인 및 인증
- Spring Security 기반 사번·비밀번호 로그인과 BCrypt 검증을 연결했습니다.
- 선택형 자동 로그인, 최초 로그인 기준 30일 만료, 로그아웃을 추가했습니다.
- 로그인 화면에서 CSRF 토큰을 받아 요청하고 실패 메시지를 표시합니다.

#### 회원 및 대시보드
- `MEMBER` 엔티티와 JPA Repository, 회원 조회 서비스를 구성했습니다.
- `GET /api/me`로 로그인한 회원의 사번, 이름, 부서, 직책을 조회합니다.
- 대시보드 프로필과 인사말을 회원 조회 API에 연결했습니다.

#### 개발 데이터와 권한 준비
- H2 시작 시 샘플 회원을 중복 없이 등록하도록 `data.sql`을 구성했습니다.
- 일반 사용자 `01`, 경영팀 담당자 `02`, 프로그램 관리자 `03` 코드 기준을 정리했습니다.
- 기존 샘플 회원의 권한 코드 갱신 SQL을 추가했습니다.

#### 남은 작업
- 현재 로그인 권한은 `ROLE_USER`로 고정되어 있습니다. `01`~`03`을 Spring Security 권한으로 변환하고 API별 접근 제어를 연결할 예정입니다.
- 샘플 권한 갱신 SQL은 시작할 때마다 실행되므로 실제 권한 관리 기능을 붙일 때 제거하거나 별도 마이그레이션으로 옮겨야 합니다.


### 2026-12-31 · v0.3.0 — 직원 관리 및 권한

- 회원 권한 코드 `01`, `02`, `03`을 Spring Security의 직원·경영팀 담당자·관리자 역할에 연결했습니다.
- 직원 조회 및 등록 API를 추가하고 경영팀 담당자와 관리자만 접근하도록 설정했습니다.
- 직원 등록 시 날짜 기반 사번 생성, BCrypt 비밀번호 해싱, 이메일 중복 검사와 입력값 검증을 연결했습니다.
- 직원 관리 화면에 목록과 등록 창을 추가했습니다. CSRF 토큰을 포함해 등록을 요청하고 결과를 안내합니다.
- 부서와 직책을 선택 목록으로 제공하고 영문 코드를 저장합니다. 기존 값은 H2 시작 시 변환하며 화면에는 한글 이름을 표시합니다.
- 부서 코드는 `MGT`, `MKT`, `DEV`, `SALES`, `HR`입니다. 직책 코드는 `STAFF`, `ASSOCIATE`, `MANAGER`, `DEPUTY_MANAGER`, `GENERAL_MANAGER`, `TEAM_LEAD`, `CEO`입니다.

사번 발급은 현재 날짜별 등록 수를 이용합니다. 삭제나 동시 등록으로 인한 충돌을 완전히 방지하는 발급 방식은 추후 보완할 예정입니다. 기존 부서·직책 값 변환 SQL은 앱 시작 시 실행되므로 기존 H2 데이터를 사용한다면 먼저 백업하세요.

전체 변경 기록은 [CHANGELOG.md](CHANGELOG.md)를 참고하세요.

## 주요 기능 계획

- **회원 및 조직 관리**: 회사원, 경영팀장, 프로그램 관리자 역할과 부서별 접근 권한
- **전자결재**: 결재선, 결재자/참조자별 문서 조회, 단계별 상태, 의견과 처리 이력, 이미지/파일 첨부
- **메일**: 발신·수신·참조, 읽음 상태, 첨부 파일
- **메신저**: 대화방, 참여자, 메시지, 수정·삭제 및 실시간 전송
- **게시판과 커뮤니티**: 공지사항, 자유 게시글, 답글과 댓글
- **모바일 업무 화면**: 반응형 웹으로 업무 기능 접근
- **AI 업무 도우미**: 권한이 허용된 업무 자료를 검색하고 근거와 함께 안내
- **감사 기록**: 주요 업무 변경과 처리 내역 기록

## 기술 스택

| 구분 | 기술 |
| --- | --- |
| Backend | Java 17, Spring Boot 3.4.5 |
| Web | Spring MVC, HTML, CSS, JavaScript |
| Persistence | Spring Data JPA, H2 (개발용 파일 DB) |
| Validation | Jakarta Bean Validation |
| AI service | Python, FastAPI (연동 자리표시자) |
| IDE / Build | Spring Tool Suite (STS), Maven |

## 시작하기

### 준비 사항

- JDK 17 이상
- Spring Tool Suite 4 이상 또는 Eclipse IDE for Enterprise Java
- Python 3.10 이상 (AI 서비스 작업 시)

### Spring Boot 실행 (STS)

1. 저장소를 로컬에 clone합니다.
2. STS에서 **File → Import → Maven → Existing Maven Projects**를 선택합니다.
3. 저장소 폴더를 **Root Directory**로 지정하고 `pom.xml`이 선택됐는지 확인한 뒤 **Finish**를 누릅니다.
4. Maven 의존성을 갱신합니다: 프로젝트 우클릭 → **Maven → Update Project…**
5. `src/main/java/com/groupware/GroupwareApplication.java`를 우클릭하고 **Run As → Spring Boot App**으로 실행합니다.
6. 콘솔에 `Started GroupwareApplication`이 표시되면 [http://localhost:8080](http://localhost:8080)을 엽니다.

> STS workspace 폴더와 프로젝트 폴더는 분리하세요. 예를 들어 workspace는 `C:\Users\<사용자>\sts-workspace`, 프로젝트는 별도 `C:\GroupWareAiProject` 경로에 둘 수 있습니다.

### H2 개발 데이터베이스

애플리케이션은 `./data/groupware` 파일 데이터베이스를 사용합니다. 같은 데이터베이스 파일은 동시에 한 개의 앱 인스턴스에서만 열 수 있습니다. 앱을 중복 실행하면 파일 잠금 오류가 날 수 있으니, 재실행 전에 이전 실행을 종료하세요.

H2 콘솔: [http://localhost:8080/h2-console](http://localhost:8080/h2-console)

| 항목 | 값 |
| --- | --- |
| JDBC URL | `jdbc:h2:file:./data/groupware` |
| Driver class | `org.h2.Driver` |
| User name | `sa` |
| Password | (비어 있음) |

H2 콘솔은 로컬 개발용입니다. 운영 배포 환경에서는 H2 콘솔을 비활성화하고 운영 데이터베이스를 별도로 구성해야 합니다.

### Python 챗봇 API 실행

```powershell
cd ai-chatbot
py -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn main:app --reload --port 8001
```

- 상태 확인: `GET http://localhost:8001/health`
- 질문 요청: `POST http://localhost:8001/chat`

```json
{
  "user_id": 1,
  "question": "이번 주 결재 대기 문서를 알려줘"
}
```

현재 `/chat`은 연결 예시만 반환합니다. 실제 모델, 문서 인덱스, 인증 연동은 구현되지 않았습니다.

## 저장소 구조

```text
GroupWareAiProject/
├─ ai-chatbot/
│  ├─ main.py                  # FastAPI 챗봇 API 시작점
│  └─ requirements.txt
├─ src/
│  ├─ main/
│  │  ├─ java/com/groupware/   # Spring Boot 애플리케이션
│  │  └─ resources/
│  │     ├─ application.yml    # 로컬 개발 설정
│  │     └─ static/            # 대시보드 HTML, CSS, JavaScript
│  └─ test/java/               # 테스트 코드 위치
├─ pom.xml
└─ README.md
```

기능을 늘릴 때는 `organization`, `member`, `approval`, `mail`, `messenger`, `board`, `community`, `audit`, `ai`처럼 도메인 단위로 패키지를 나누고, 각 도메인 안에서 Controller → Service → Repository 계층을 따라 구현하는 것을 권장합니다.

## 권한 및 보안 설계 원칙

- 화면에서 메뉴를 감추는 것만으로 접근을 통제하지 않습니다. 모든 API 요청에서 서버가 사용자, 역할, 부서, 문서별 권한을 확인해야 합니다.
- 경영팀장과 프로그램 관리자의 권한을 분리하고, 필요한 업무에 한해 최소 권한을 부여합니다.
- 결재 문서와 첨부 파일은 기안자, 결재자, 참조자 등 허용된 사용자만 조회할 수 있도록 서버에서 검사합니다.
- AI 서비스에 DB 전체 접근을 주지 않습니다. Spring Boot가 요청 사용자의 권한을 확인하고 허용된 검색 결과만 Python 서비스에 전달하도록 설계합니다.
- 운영 환경에서는 비밀번호 해시, 세션/토큰 보안, HTTPS, 입력값 검증, 파일 형식·용량 제한, 비밀값 환경변수 관리가 필요합니다.

## 개발 로드맵

1. 회원·부서·역할 모델과 로그인
2. 서버 측 권한 검사와 관리자 기능
3. 공지 게시판 및 커뮤니티 CRUD
4. 결재 문서·결재선·참조자·파일 첨부
5. 메일과 메신저, 실시간 통신
6. 감사 로그와 모바일 사용성 개선
7. 권한 필터를 적용한 AI 검색/요약 연동
8. H2에서 운영용 데이터베이스로 전환 및 배포 환경 구성

## 라이선스

학습 및 개인 개발 목적으로 작성 중입니다. 별도 라이선스가 추가되기 전까지 이 저장소의 코드를 재사용하거나 배포할 때는 저장소 소유자에게 확인하세요.
