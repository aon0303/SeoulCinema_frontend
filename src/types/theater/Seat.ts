export type Seat = {
  seatId: number;
  rowNumber: number;
  columnNumber: number;
  isBooked: "Y" | "N" | string;
  isSelected: boolean; //사용자가 선택한 좌석
};
