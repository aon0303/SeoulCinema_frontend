import { create } from "zustand";

interface ModalStore {
  showLogin: boolean;
  showSignup: boolean;
  showGuestBooking: boolean;
  showGuestBookingCheck: boolean;
  openLogin: () => void;
  openSignup: () => void;
  openGuestBooking: () => void;
  openGuestBookingCheck: () => void;
  closeAll: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  showLogin: false,
  showSignup: false,
  showGuestBooking: false,
  showGuestBookingCheck: false,

  openLogin: () =>
    set(() => ({
      showLogin: true,
      showSignup: false,
      showGuestBooking: false,
      showGuestBookingCheck: false,
    })),

  openSignup: () =>
    set(() => ({
      showLogin: false,
      showSignup: true,
      showGuestBooking: false,
      showGuestBookingCheck: false,
    })),

  openGuestBooking: () =>
    set(() => ({
      showLogin: false,
      showSignup: false,
      showGuestBooking: true,
      showGuestBookingCheck: false,
    })),

  openGuestBookingCheck: () =>
    set(() => ({
      showLogin: false,
      showSignup: false,
      showGuestBooking: false,
      showGuestBookingCheck: true,
    })),

  closeAll: () =>
    set(() => ({
      showLogin: false,
      showSignup: false,
      showGuestBooking: false,
      showGuestBookingCheck: false,
    })),
}));
