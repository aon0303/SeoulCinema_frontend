import { Seat } from "@/types/theater/Seat";
import { Seat_Available, SeatWithStatus } from "@/types/theater/Seat";

export const mergeSeatsWithAvailability = (
  baseSeats: Seat[],
  availability: Seat_Available[]
): SeatWithStatus[] => {
  return baseSeats.map((seat) => {
    const match = availability.find((a) => a.seatId === seat.seatId);

    return {
      ...seat,
      isSelected: false,
      isBooked: match?.isBooked === "Y" || match?.isBooked === "true",
    };
  });
};
