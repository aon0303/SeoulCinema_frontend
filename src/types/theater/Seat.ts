export type Seat = {
  seatId: number;
  theater: Theater;
  rowNumber: number;
  columnNumber: number;
};
export type Theater = {
  theaterId: number;
  theaterName: string;
  totalSeats: number;
};
export interface Seat_Available {
  seatId: number;
  scheduleId: number;
  isBooked: "Y" | "N" | string;
}
export type SeatWithStatus = Seat & {
  isSelected: boolean;
  isBooked: boolean;
};

