"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";
import type {
  Seat,
  Seat_Available,
  SeatWithStatus,
} from "@/types/theater/Seat";
import { mergeSeatsWithAvailability } from "@/lib/seat-utils"; // 병합 함수 위치에 따라 수정

interface SeatSelectionProps {
  movie: Movie;
  schedule: Schedule;
  seats: Seat[];
  seatAvailability: Seat_Available[];
  onConfirm: (
    selectedSeats: Seat[],
    ticketCounts: { adult: number; teen: number; child: number }
  ) => void;
  onBack: () => void;
}

export default function SeatSelection({
  movie,
  schedule,
  seats,
  seatAvailability,
  onConfirm,
  onBack,
}: SeatSelectionProps) {
  const [ticketCounts, setTicketCounts] = useState({
    adult: 0,
    teen: 0,
    child: 0,
  });
  const [currentSeats, setCurrentSeats] = useState<SeatWithStatus[]>([]);
  const [selectedSeats, setSelectedSeats] = useState<SeatWithStatus[]>([]);

  const totalTickets =
    ticketCounts.adult + ticketCounts.teen + ticketCounts.child;
  const totalPrice =
    ticketCounts.adult * schedule.price.adult +
    ticketCounts.teen * schedule.price.teen +
    ticketCounts.child * schedule.price.child;

  useEffect(() => {
    const merged = mergeSeatsWithAvailability(seats, seatAvailability);
    setCurrentSeats(merged);
  }, [seats, seatAvailability]);

  useEffect(() => {
    if (selectedSeats.length > totalTickets) {
      const newSeats = currentSeats.map((seat) => ({
        ...seat,
        isSelected: false,
      }));
      setCurrentSeats(newSeats);
      setSelectedSeats([]);
    }
  }, [totalTickets]);

  const handleTicketCountChange = (
    type: "adult" | "teen" | "child",
    increment: boolean
  ) => {
    setTicketCounts((prev) => {
      const newCount = increment ? prev[type] + 1 : Math.max(0, prev[type] - 1);
      return { ...prev, [type]: newCount };
    });
  };

  const handleSeatClick = (clickedSeat: SeatWithStatus) => {
    if (clickedSeat.isBooked) return;

    const newSeats = currentSeats.map((seat) =>
      seat.seatId === clickedSeat.seatId
        ? { ...seat, isSelected: !seat.isSelected }
        : seat
    );

    const newSelectedSeats = newSeats.filter((seat) => seat.isSelected);

    if (newSelectedSeats.length <= totalTickets) {
      setCurrentSeats(newSeats);
      setSelectedSeats(newSelectedSeats);
    }
  };

  const handleConfirm = () => {
    if (selectedSeats.length !== totalTickets) {
      alert(`${totalTickets}개의 좌석을 선택해주세요.`);
      return;
    }

    onConfirm(selectedSeats, ticketCounts);
  };

  const seatsByRow = currentSeats.reduce((acc, seat) => {
    const rowKey = seat.rowNumber.toString();
    if (!acc[rowKey]) acc[rowKey] = [];
    acc[rowKey].push(seat);
    return acc;
  }, {} as Record<string, SeatWithStatus[]>);

  const rowNumbers = Object.keys(seatsByRow).sort();

  return (
    <div className="space-y-6">
      {/* 상단 정보 카드 생략... */}
      <div className="grid lg:grid-cols-4 gap-6">
        {/* 인원 선택 카드 생략... */}

        {/* 좌석 선택 카드 */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-center">좌석 선택</CardTitle>
          </CardHeader>
          <CardContent>
            {rowNumbers.map((row) => (
              <div
                key={row}
                className="flex items-center justify-center space-x-4"
              >
                <div className="w-6 text-center font-bold text-white">
                  {row}
                </div>
                {seatsByRow[row].map((seat) => (
                  <button
                    key={seat.seatId}
                    onClick={() => handleSeatClick(seat)}
                    disabled={seat.isBooked}
                    className={`w-10 h-10 border rounded-lg text-xs font-bold transition ${
                      seat.isBooked
                        ? "bg-gray-600 border-gray-700 text-gray-400 cursor-not-allowed"
                        : seat.isSelected
                        ? "bg-red-500 border-red-400 text-white"
                        : "bg-blue-500 border-blue-400 text-white hover:bg-blue-400 hover:border-blue-300"
                    }`}
                    title={`${seat.seatId} ${
                      seat.isBooked
                        ? "(예약됨)"
                        : seat.isSelected
                        ? "(선택됨)"
                        : "(선택 가능)"
                    }`}
                  >
                    {seat.isSelected ? "✓" : seat.seatId}
                  </button>
                ))}
                <div className="w-6 text-center font-bold text-white">
                  {row}
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>

      <Button
        className="w-full mt-4"
        size="lg"
        onClick={handleConfirm}
        disabled={totalTickets === 0 || selectedSeats.length !== totalTickets}
      >
        {selectedSeats.length === totalTickets
          ? `결제하기 (${totalPrice.toLocaleString()}원)`
          : `좌석을 선택해주세요 (${selectedSeats.length}/${totalTickets})`}
      </Button>
    </div>
  );
}
