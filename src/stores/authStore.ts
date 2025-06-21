import { create } from "zustand";
import { persist } from "zustand/middleware";
import { User } from "@/types/member/auth";
import {
  login as apiLogin,
  guestLogin as apiGuestLogin,
  saveToken,
  removeToken,
  saveUser,
  getUser,
  isLoggedIn as checkLoggedIn,
  saveAdminToken,
  getAdminToken,
  isAdmin as checkIsAdmin,
} from "@/lib/api/auth";
import { AuthRequest, GuestLoginRequest } from "@/types/member/auth";

interface AuthStore {
  user: User | null;
  isLoggedIn: boolean;
  isLoading: boolean;
  error: string | null;

  // Actions
  login: (data: AuthRequest) => Promise<{ isAdmin: boolean }>;
  guestLogin: (data: GuestLoginRequest) => Promise<void>;
  logout: () => void;
  checkAuthStatus: () => void;
  updateUserInfo: (userInfo: Partial<User>) => void;
  clearError: () => void;
  isAdmin: () => boolean;
  isGuest: () => boolean;
  isMember: () => boolean;
  getUserType: () => "ADMIN" | "USER" | "GUEST" | null;
}

export const useAuthStore = create<AuthStore>()(
  persist(
    (set, get) => ({
      user: null,
      isLoggedIn: false,
      isLoading: false,
      error: null,

      login: async (data: AuthRequest) => {
        try {
          set({ isLoading: true, error: null });

          const response = await apiLogin(data);

          const user: User = {
            customerInputId: response.customerInputId,
            customerName: response.customerName,
            authority: response.authority,
            token: response.token,
          };

          // 관리자 권한 확인
          const isAdminUser = response.authority === "ADMIN";

          if (isAdminUser) {
            // 관리자 토큰 저장 (일반 토큰도 함께 저장)
            saveAdminToken(response.token);
            saveToken(response.token);
            saveUser({
              customerInputId: response.customerInputId,
              customerName: response.customerName,
              authority: response.authority,
            });
          } else {
            // 일반 사용자 토큰 저장
            saveToken(response.token);
            saveUser({
              customerInputId: response.customerInputId,
              customerName: response.customerName,
              authority: response.authority,
            });
          }

          set({
            user,
            isLoggedIn: true,
            isLoading: false,
            error: null,
          });

          return { isAdmin: isAdminUser };
        } catch (error) {
          const errorMessage =
            error instanceof Error ? error.message : "로그인에 실패했습니다.";
          set({
            error: errorMessage,
            isLoading: false,
            isLoggedIn: false,
            user: null,
          });
          throw error;
        }
      },

      guestLogin: async (data: GuestLoginRequest) => {
        try {
          set({ isLoading: true, error: null });

          const response = await apiGuestLogin(data);

          console.log("비회원 로그인 응답");
          console.log(response);

          const user: User = {
            customerInputId: response.customerInputId,
            customerName: response.customerName,
            authority: response.authority,
            token: response.token,
          };

          // 비회원 정보만 저장 (토큰은 저장하지 않음)
          saveToken(response.token);
          saveUser({
            customerInputId: response.customerInputId,
            customerName: response.customerName,
            authority: "GUEST",
          });

          set({
            user,
            isLoggedIn: true,
            isLoading: false,
            error: null,
          });
        } catch (error) {
          const errorMessage =
            error instanceof Error
              ? error.message
              : "비회원 로그인에 실패했습니다.";
          set({
            error: errorMessage,
            isLoading: false,
            isLoggedIn: false,
            user: null,
          });
          throw error;
        }
      },

      logout: () => {
        removeToken();
        set({
          user: null,
          isLoggedIn: false,
          error: null,
        });
      },

      checkAuthStatus: () => {
        const isAuthenticated = checkLoggedIn();
        const savedUser = getUser();

        if (isAuthenticated && savedUser) {
          // 비회원의 경우 토큰이 없어도 유효한 상태
          const token =
            typeof window !== "undefined"
              ? localStorage.getItem("token")
              : null;
          const user: User = {
            customerInputId: savedUser.customerInputId,
            customerName: savedUser.customerName,
            authority: savedUser.authority,
            token: token || "", // 비회원의 경우 빈 문자열
          };

          set({
            user,
            isLoggedIn: true,
          });
        } else {
          set({
            user: null,
            isLoggedIn: false,
          });
        }
      },

      updateUserInfo: (userInfo: Partial<User>) => {
        set({ user: { ...get().user, ...userInfo } as User });
      },

      clearError: () => {
        set({ error: null });
      },

      isAdmin: () => {
        const adminToken = getAdminToken();
        return !!adminToken;
      },

      isGuest: () => {
        const user = getUser();
        return !!(user && user.authority === "GUEST");
      },

      isMember: () => {
        const user = getUser();
        return !!(user && user.authority !== "GUEST");
      },

      getUserType: () => {
        const user = getUser();
        if (user) {
          if (user.authority === "ADMIN") return "ADMIN";
          if (user.authority === "USER") return "USER";
          if (user.authority === "GUEST") return "GUEST";
        }
        return null;
      },
    }),
    {
      name: "auth-store",
      partialize: (state) => ({
        user: state.user,
        isLoggedIn: state.isLoggedIn,
      }),
    }
  )
);
