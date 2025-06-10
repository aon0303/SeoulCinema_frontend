import {
  AuthRequest,
  AuthResponse,
  SignupRequest,
  GuestLoginRequest,
  GuestSignupRequest,
  GuestSignupResponse,
  ErrorResponse
} from '@/types/member/auth';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

// API 에러 처리 함수
const handleApiError = async (response: Response): Promise<never> => {
  const contentType = response.headers.get('content-type');
  
  if (contentType && contentType.includes('application/json')) {
    const errorData: ErrorResponse = await response.json();
    throw new Error(errorData.message || '서버 오류가 발생했습니다.');
  } else {
    const errorText = await response.text();
    throw new Error(errorText || '서버 오류가 발생했습니다.');
  }
};

// API 요청 공통 함수
const apiRequest = async <T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> => {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const defaultHeaders: Record<string, string> = {
    'Content-Type': 'application/json',
  };

  // 로컬 스토리지에서 토큰 가져오기
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config: RequestInit = {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    console.log('🚀 Making API request:', url, config);
    const response = await fetch(url, config);
    console.log('📡 Response status:', response.status, response.statusText);
    
    if (!response.ok) {
      await handleApiError(response);
    }

    const contentType = response.headers.get('content-type');
    if (contentType && contentType.includes('application/json')) {
      const result = await response.json();
      console.log('📦 JSON Response:', result);
      return result;
    } else {
      const result = await response.text() as T;
      console.log('📦 Text Response:', result);
      return result;
    }
  } catch (error) {
    console.error(`🚨 API Error [${endpoint}]:`, error);
    if (error instanceof TypeError && error.message.includes('Failed to fetch')) {
      console.error('🌐 Network Error: Please check if backend server is running on', API_BASE_URL);
    }
    throw error;
  }
};

// 로그인 API
export const login = async (loginData: AuthRequest): Promise<AuthResponse> => {
  return apiRequest<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(loginData),
  });
};

// 회원가입 API
export const signup = async (signupData: SignupRequest): Promise<string> => {
  return apiRequest<string>('/auth/signup', {
    method: 'POST',
    body: JSON.stringify(signupData),
  });
};

// 아이디 중복 확인 API
export const checkUsername = async (customerInputId: string): Promise<{available: boolean, message: string}> => {
  console.log('🔍 Checking username:', customerInputId);
  console.log('🌐 API Base URL:', API_BASE_URL);
  
  try {
    const result = await apiRequest<{available: boolean, message: string}>(`/auth/check-username?customerInputId=${encodeURIComponent(customerInputId)}`, {
      method: 'GET',
    });
    console.log('✅ Username check result:', result);
    return result;
  } catch (error) {
    console.error('❌ Username check error:', error);
    throw error;
  }
};

// 비회원 가입 API
export const guestSignup = async (guestData: GuestSignupRequest): Promise<GuestSignupResponse> => {
  return apiRequest<GuestSignupResponse>('/auth/guest-signup', {
    method: 'POST',
    body: JSON.stringify(guestData),
  });
};

// 비회원 로그인 API
export const guestLogin = async (guestLoginData: GuestLoginRequest): Promise<GuestSignupResponse> => {
  return apiRequest<GuestSignupResponse>('/auth/guest-login', {
    method: 'POST',
    body: JSON.stringify(guestLoginData),
  });
};

// 토큰 저장
export const saveToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('token', token);
  }
};

// 관리자 토큰 저장 (일반 사용자 토큰과 구분)
export const saveAdminToken = (token: string): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('admin_token', token);
  }
};

// 관리자 토큰 가져오기
export const getAdminToken = (): string | null => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('admin_token');
  }
  return null;
};

// 관리자 토큰 제거
export const removeAdminToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('admin_token');
  }
};

// 관리자 권한 확인
export const isAdmin = (): boolean => {
  if (typeof window !== 'undefined') {
    const user = getUser();
    const adminToken = getAdminToken();
    return !!(user?.authority === 'ADMIN' && adminToken);
  }
  return false;
};

// 토큰 제거
export const removeToken = (): void => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem('token');
    localStorage.removeItem('admin_token'); // 관리자 토큰도 함께 제거
    localStorage.removeItem('user');
  }
};

// 사용자 정보 저장
export const saveUser = (user: { customerInputId: string; customerName?: string; authority: string }): void => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('user', JSON.stringify(user));
  }
};

// 사용자 정보 가져오기
export const getUser = (): { customerInputId: string; customerName?: string; authority: string } | null => {
  if (typeof window !== 'undefined') {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }
  return null;
};

// 로그인 상태 확인
export const isLoggedIn = (): boolean => {
  if (typeof window !== 'undefined') {
    return !!localStorage.getItem('token');
  }
  return false;
}; 