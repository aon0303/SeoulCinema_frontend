# 백엔드 연결 설정 가이드

## 환경 변수 설정

프로젝트 루트(`frontend/`)에 `.env.local` 파일을 생성하고 다음 내용을 추가하세요:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

## 수정된 컴포넌트

### 1. 로그인 모달 (`src/components/login-modal.tsx`)
- 이메일 → 아이디(`customerInputId`)로 변경
- 백엔드 `/auth/login` API와 연결
- Zustand 스토어를 통한 상태 관리

**사용법:**
```tsx
import LoginModal from "@/components/login-modal";

const [showLogin, setShowLogin] = useState(false);

<LoginModal
  onClose={() => setShowLogin(false)}
  onSignupClick={() => {/* 회원가입 로직 */}}
/>
```

### 2. 비회원 예매 모달 (`src/components/guest-booking-modal.tsx`)
- 백엔드 `/auth/guest-signup` API와 연결
- 통신사/인증번호 필드 제거
- 이름, 생년월일, 전화번호, 4-6자리 숫자 비밀번호
- 전화번호 자동 포맷팅 (010-0000-0000)

**사용법:**
```tsx
import GuestBookingModal from "@/components/guest-booking-modal";

<GuestBookingModal
  movie={selectedMovie}
  onClose={() => setShowGuestModal(false)}
  onGuestBooking={(guestData) => {
    // 비회원 등록 성공 후 예매 로직
    console.log('Guest registered:', guestData);
  }}
/>
```

## 인증 상태 관리

### Zustand 스토어 (`src/stores/authStore.ts`)
```tsx
import { useAuthStore } from "@/stores/authStore";

function MyComponent() {
  const { user, isLoggedIn, login, logout, error, isLoading } = useAuthStore();
  
  // 로그인 확인
  if (isLoggedIn) {
    return <div>안녕하세요, {user?.customerInputId}님!</div>;
  }
  
  return <div>로그인이 필요합니다.</div>;
}
```

## API 연결 상태

✅ **일반 로그인**: `POST /auth/login`
- customerInputId (아이디)
- customerPw (비밀번호)

✅ **비회원 가입**: `POST /auth/guest-signup`
- customerName (이름)
- birthDate (YYYY-MM-DD)
- phone (010-0000-0000)
- customerPw (4-6자리 숫자)

## 테스트 방법

1. 백엔드 서버 실행 확인 (localhost:8080)
2. 프론트엔드 개발 서버 실행: `npm run dev`
3. 로그인/비회원 예매 모달 테스트

## 주의사항

- 백엔드와 프론트엔드의 CORS 설정 확인
- 비회원은 JWT 토큰이 없으므로 권한이 제한됨
- 생년월일은 YYYYMMDD → YYYY-MM-DD로 자동 변환
- 전화번호는 자동으로 하이픈 포맷팅됨 