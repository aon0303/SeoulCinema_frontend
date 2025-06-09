"use client";

import LoginModal from "@/components/auth/login-modal";
import SignupModal from "@/components/auth/signup-modal";
import GuestBookingModal from "@/components/auth/guest-booking-modal";
import { useModalStore } from "@/stores/modalStore";

export default function ModalManager() {
  const { showLogin, showSignup, showGuestBooking, closeAll } = useModalStore();

  return (
    <>
      {showLogin && (
        <LoginModal
          onClose={closeAll}
          onLogin={(email, pw) => {
            console.log("로그인 시도:", email, pw);
            closeAll();
          }}
          onSignupClick={() => {
            closeAll();
            useModalStore.getState().openSignup();
          }}
        />
      )}

      {showSignup && (
        <SignupModal
          onClose={closeAll}
          onSignup={(userData) => {
            console.log("회원가입 시도:", userData);
            closeAll();
            useModalStore.getState().openLogin();
          }}
          onLoginClick={() => {
            closeAll();
            useModalStore.getState().openLogin();
          }}
        />
      )}

      {showGuestBooking && (
        <GuestBookingModal
          movie={{ title: "임시 영화", movieId: 0 } as any}
          onClose={closeAll}
          onGuestBooking={(guestData) => {
            console.log("비회원 예매:", guestData);
            closeAll();
          }}
        />
      )}
    </>
  );
}
