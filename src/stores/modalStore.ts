import { create } from "zustand";

interface ModalStore {
  showLoginModal: boolean;
  showSignupModal: boolean;
  showGuestBookingModal: boolean;

  openLoginModal: () => void;
  openSignupModal: () => void;
  openGuestBookingModal: () => void;
  closeAllModals: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  showLoginModal: false,
  showSignupModal: false,
  showGuestBookingModal: false,

  openLoginModal: () =>
    set(() => ({
      showLoginModal: true,
      showSignupModal: false,
      showGuestBookingModal: false,
    })),

  openSignupModal: () =>
    set(() => ({
      showLoginModal: false,
      showSignupModal: true,
      showGuestBookingModal: false,
    })),

  openGuestBookingModal: () =>
    set(() => ({
      showLoginModal: false,
      showSignupModal: false,
      showGuestBookingModal: true,
    })),

  closeAllModals: () =>
    set(() => ({
      showLoginModal: false,
      showSignupModal: false,
      showGuestBookingModal: false,
    })),
}));
