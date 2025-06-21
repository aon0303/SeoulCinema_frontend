// 로그인 요청 타입
export interface AuthRequest {
  customerInputId: string;
  customerPw: string;
}

// 로그인 응답 타입
export interface AuthResponse {
  token: string;
  type: string;
  customerInputId: string;
  customerName: string;
  authority: string;
}

// 회원가입 요청 타입
export interface SignupRequest {
  customerInputId: string;
  customerName: string;
  customerPw: string;
  birthDate: string;
  phone: string;
}

// 비회원 로그인 요청 타입
export interface GuestLoginRequest {
  phone: string;
  password: string;
}

// 비회원 가입 요청 타입
export interface GuestSignupRequest {
  customerName: string;
  birthDate: string;  // YYYY-MM-DD 형식
  phone: string;
  customerPw: string;
}

// 비회원 가입/로그인 응답 타입
export interface GuestSignupResponse {
  authority: string;
  token: string;
  customerInputId: string;
  customerName: string;
  phone: string;
  joinDate: string;
  message: string;
}

// 에러 응답 타입
export interface ErrorResponse {
  status: number;
  error: string;
  message: string;
  path: string;
  details?: Record<string, string>;
  timestamp: string;
}

// 사용자 정보 타입
export interface User {
  customerInputId: string;
  customerName?: string;
  authority: string;
  token: string;
} 