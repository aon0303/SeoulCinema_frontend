import { create } from "zustand";

interface ModalStore {
  showLogin: boolean;
  showSignup: boolean;
  showGuestBooking: boolean;

  openLogin: () => void;
  openSignup: () => void;
  openGuestBooking: () => void;
  closeAll: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  showLogin: false,
  showSignup: false,
  showGuestBooking: false,

  openLogin: () =>
    set(() => ({
      showLogin: true,
      showSignup: false,
      showGuestBooking: false,
    })),

  openSignup: () =>
    set(() => ({
      showLogin: false,
      showSignup: true,
      showGuestBooking: false,
    })),

  openGuestBooking: () =>
    set(() => ({
      showLogin: false,
      showSignup: false,
      showGuestBooking: true,
    })),

  closeAll: () =>
    set(() => ({
      showLogin: false,
      showSignup: false,
      showGuestBooking: false,
    })),
}));
