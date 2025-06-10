"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Minus, Plus } from "lucide-react";
import type { Movie } from "@/types/movie/Movie";
import type { Schedule } from "@/types/theater/Schedule";
import type { Seat } from "@/types/theater/Seat";

interface SeatSelectionProps {
  movie: Movie;
  schedule: Schedule;
  seats: Seat[];
  onConfirm: (
    selectedSeats: Seat[],
    ticketCounts: { adult: number; teen: number; child: number }
  ) => void;
  onBack: () => void;
  onSeatClick: (clickedSeat: Seat) => void;
  isLoggedIn: boolean;
  onShowLoginModal: () => void;
}

export default function SeatSelection({
  movie,
  schedule,
  seats,
  onConfirm,
  onBack,
  isLoggedIn,
  onShowLoginModal,
}: SeatSelectionProps) {
  const [selectedSeats, setSelectedSeats] = useState<Seat[]>([]);
  const [ticketCounts, setTicketCounts] = useState({
    adult: 0,
    teen: 0,
    child: 0,
  });
  const [currentSeats, setCurrentSeats] = useState<Seat[]>(seats);

  const totalTickets =
    ticketCounts.adult + ticketCounts.teen + ticketCounts.child;
  const totalPrice =
    ticketCounts.adult * schedule.price.adult +
    ticketCounts.teen * schedule.price.teen +
    ticketCounts.child * schedule.price.child;

  useEffect(() => {
    setCurrentSeats(seats);
  }, [seats]);

  useEffect(() => {
    // 선택된 좌석 수가 티켓 수와 맞지 않으면 초기화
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

  const handleSeatClick = (clickedSeat: Seat) => {
    if (clickedSeat.isBooked === "Y") return; // 이미 예약된 좌석은 선택 불가
    if (totalTickets === 0) {
      alert("인원을 먼저 선택해주세요.");
      return;
    }

    const newSeats = currentSeats.map((seat) => {
      if (seat.seatId === clickedSeat.seatId) {
        return { ...seat, isSelected: !seat.isSelected }; // isSelected 토글
      }
      return seat;
    });

    const newSelectedSeats = newSeats.filter((seat) => seat.isSelected); // isSelected가 true인 좌석만 필터링

    // 선택된 좌석 수가 티켓 수를 초과하지 않도록 제한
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

    if (!isLoggedIn) {
      const goLogin = window.confirm(
        "로그인이 필요한 서비스입니다. 로그인 하시겠습니까?"
      );

      if (goLogin) {
        console.log("onShowLoginModal 호출됨");
        onShowLoginModal();
      }
      return;
    }

    onConfirm(selectedSeats, ticketCounts);
  };

  // 좌석을 행별로 그룹화
  const seatsByRow = currentSeats.reduce((acc, seat) => {
    if (!acc[seat.rowNumber]) {
      acc[seat.rowNumber] = [];
    }
    acc[seat.rowNumber].push(seat);
    return acc;
  }, {} as Record<string, Seat[]>);

  const rows = Object.keys(seatsByRow).sort((a, b) => Number(a) - Number(b));

  // 디버깅을 위한 로그
  console.log("Current seats:", currentSeats);
  console.log("Seats by row:", seatsByRow);
  console.log("Rows:", rows);

  return (
    <div className="space-y-6">
      {/* 영화 및 상영 정보 */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <img
                src={movie.imageUrl || "/placeholder.svg"}
                alt={movie.title}
                className="w-16 h-20 object-cover rounded"
              />
              <div>
                <h2 className="font-semibold">{movie.title}</h2>
                <p className="text-sm text-gray-600">
                  {schedule.scheduleDate} {schedule.scheduleEndTime} |{" "}
                  {schedule.theaterId}
                </p>
              </div>
            </div>
            <Button variant="outline" onClick={onBack}>
              이전 단계
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid lg:grid-cols-4 gap-6">
        {/* 인원 선택 */}
        <Card>
          <CardHeader>
            <CardTitle>인원 선택</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">일반</span>
                <div className="text-sm text-gray-500">
                  {schedule.price.adult.toLocaleString()}원
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTicketCountChange("adult", false)}
                  disabled={ticketCounts.adult === 0}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-8 text-center">{ticketCounts.adult}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTicketCountChange("adult", true)}
                  disabled={totalTickets >= 8}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">청소년</span>
                <div className="text-sm text-gray-500">
                  {schedule.price.teen.toLocaleString()}원
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTicketCountChange("teen", false)}
                  disabled={ticketCounts.teen === 0}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-8 text-center">{ticketCounts.teen}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTicketCountChange("teen", true)}
                  disabled={totalTickets >= 8}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div>
                <span className="font-medium">어린이</span>
                <div className="text-sm text-gray-500">
                  {schedule.price.child.toLocaleString()}원
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTicketCountChange("child", false)}
                  disabled={ticketCounts.child === 0}
                >
                  <Minus className="w-4 h-4" />
                </Button>
                <span className="w-8 text-center">{ticketCounts.child}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => handleTicketCountChange("child", true)}
                  disabled={totalTickets >= 8}
                >
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="pt-4 border-t">
              <div className="flex justify-between font-semibold">
                <span>총 {totalTickets}매</span>
                <span>{totalPrice.toLocaleString()}원</span>
              </div>
            </div>

            {/* 좌석 선택 안내 */}
            <div className="pt-4 border-t space-y-3">
              <h4 className="font-medium text-sm">좌석 선택 안내</h4>
              <div className="space-y-2 text-xs">
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-blue-500 border-2 border-blue-400 rounded-lg relative">
                    <div className="absolute -top-0.5 left-0.5 right-0.5 h-1.5 bg-blue-600 rounded-t-lg"></div>
                  </div>
                  <span>선택 가능</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-red-500 border-2 border-red-400 rounded-lg relative flex items-center justify-center text-white font-bold text-xs">
                    ✓
                    <div className="absolute -top-0.5 left-0.5 right-0.5 h-1.5 bg-red-600 rounded-t-lg"></div>
                  </div>
                  <span>선택됨</span>
                </div>
                <div className="flex items-center space-x-2">
                  <div className="w-6 h-6 bg-gray-600 border-2 border-gray-700 rounded-lg relative">
                    <div className="absolute -top-0.5 left-0.5 right-0.5 h-1.5 bg-gray-700 rounded-t-lg"></div>
                  </div>
                  <span>예약됨</span>
                </div>
              </div>
              <div className="text-xs text-gray-500 mt-2">
                💡 좌석을 클릭하여 선택/해제할 수 있습니다
              </div>
            </div>
          </CardContent>
        </Card>

        {/* 좌석 선택 */}
        <Card className="lg:col-span-3">
          <CardHeader>
            <CardTitle className="text-center">좌석 선택</CardTitle>
          </CardHeader>
          <CardContent>
            {/* 스크린 */}
            <div className="mb-8">
              <div className="relative">
                {/* 스크린 조명 효과 */}
                <div className="absolute -top-2 left-1/2 transform -translate-x-1/2 w-32 h-8 bg-gradient-to-b from-yellow-200 to-transparent rounded-full opacity-30"></div>

                {/* 메인 스크린 */}
                <div className="w-full max-w-4xl mx-auto h-4 bg-gradient-to-r from-gray-400 via-gray-100 to-gray-400 rounded-full shadow-2xl border-2 border-gray-300"></div>

                {/* 스크린 프레임 */}
                <div className="w-full max-w-4xl mx-auto h-2 bg-gradient-to-r from-gray-800 via-gray-600 to-gray-800 rounded-full mt-1 shadow-lg"></div>

                <div className="text-center text-lg font-bold text-gray-700 mt-4 tracking-wider">
                  S C R E E N
                </div>
              </div>
            </div>

            {/* 좌석 배치 */}
            {rows.length > 0 ? (
              <div className="space-y-2 max-w-5xl mx-auto bg-gray-900 p-6 rounded-lg">
                {rows.map((rowNumber, columnNumber) => {
                  const rowSeats = seatsByRow[rowNumber].sort(
                    (a, b) =>
                      a.rowNumber - b.rowNumber ||
                      a.columnNumber - b.columnNumber
                  );
                  const seatsPerSide = Math.ceil(rowSeats.length / 2);
                  const leftSeats = rowSeats.slice(0, seatsPerSide);
                  const rightSeats = rowSeats.slice(seatsPerSide);

                  return (
                    <div
                      key={rowNumber}
                      className="flex items-center justify-center space-x-4"
                    >
                      {/* 왼쪽 행 라벨 */}
                      <div className="w-6 text-center text-sm font-bold text-white">
                        {rowNumber}
                      </div>

                      {/* 왼쪽 좌석들 */}
                      <div className="flex space-x-1">
                        {leftSeats.map((seat) => (
                          <button
                            key={seat.seatId}
                            className={`
                              w-10 h-10 rounded-lg text-xs font-bold transition-all duration-200 border-2 relative
                              ${
                                seat.isBooked === "Y"
                                  ? "bg-gray-600 border-gray-700 text-gray-400 cursor-not-allowed"
                                  : seat.isSelected
                                  ? "bg-red-500 border-red-400 text-white shadow-lg transform scale-105 shadow-red-500/50"
                                  : "bg-blue-500 border-blue-400 text-white hover:bg-blue-400 hover:border-blue-300 hover:shadow-lg hover:transform hover:scale-105"
                              }
                            `}
                            onClick={() => handleSeatClick(seat)}
                            disabled={seat.isBooked === "Y"}
                            title={`${seat.columnNumber} ${
                              seat.isBooked === "Y"
                                ? "(예약됨)"
                                : seat.isSelected
                                ? "(선택됨)"
                                : "(선택 가능)"
                            }`}
                          >
                            <span className="text-xs font-bold">
                              {seat.isSelected ? "✓" : seat.columnNumber}
                            </span>
                            {/* 좌석 등받이 효과 */}
                            <div
                              className={`absolute -top-1 left-1 right-1 h-2 rounded-t-lg ${
                                seat.isBooked === "Y"
                                  ? "bg-gray-700"
                                  : seat.isSelected
                                  ? "bg-red-600"
                                  : "bg-blue-600"
                              }`}
                            ></div>
                          </button>
                        ))}
                      </div>

                      {/* 중앙 통로 */}
                      <div className="w-8 flex justify-center">
                        <div className="w-px h-8 bg-gray-600"></div>
                      </div>

                      {/* 오른쪽 좌석들 */}
                      <div className="flex space-x-1">
                        {rightSeats.map((seat) => (
                          <button
                            key={seat.seatId}
                            className={`
                              w-10 h-10 rounded-lg text-xs font-bold transition-all duration-200 border-2 relative
                              ${
                                seat.isBooked === "Y"
                                  ? "bg-gray-600 border-gray-700 text-gray-400 cursor-not-allowed"
                                  : seat.isSelected
                                  ? "bg-red-500 border-red-400 text-white shadow-lg transform scale-105 shadow-red-500/50"
                                  : "bg-blue-500 border-blue-400 text-white hover:bg-blue-400 hover:border-blue-300 hover:shadow-lg hover:transform hover:scale-105"
                              }
                            `}
                            onClick={() => handleSeatClick(seat)}
                            disabled={seat.isBooked === "Y"}
                            title={`${seat.columnNumber} ${
                              seat.isBooked === "Y"
                                ? "(예약됨)"
                                : seat.isSelected
                                ? "(선택됨)"
                                : "(선택 가능)"
                            }`}
                          >
                            <span className="text-xs font-bold">
                              {seat.isSelected ? "✓" : seat.columnNumber}
                            </span>
                            {/* 좌석 등받이 효과 */}
                            <div
                              className={`absolute -top-1 left-1 right-1 h-2 rounded-t-lg ${
                                seat.isBooked === "Y"
                                  ? "bg-gray-700"
                                  : seat.isSelected
                                  ? "bg-red-600"
                                  : "bg-blue-600"
                              }`}
                            ></div>
                          </button>
                        ))}
                      </div>

                      {/* 오른쪽 행 라벨 */}
                      <div className="w-6 text-center text-sm font-bold text-white">
                        {rowNumber}
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-gray-500">
                  좌석 정보를 불러오는 중입니다...
                </p>
              </div>
            )}

            {/* 좌석 범례 */}
            <div className="mt-6 flex justify-center space-x-6">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-blue-500 border-2 border-blue-400 rounded-lg relative">
                  <div className="absolute -top-1 left-1 right-1 h-2 bg-blue-600 rounded-t-lg"></div>
                </div>
                <span className="text-sm font-medium">선택 가능</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-red-500 border-2 border-red-400 rounded-lg relative flex items-center justify-center text-white font-bold text-xs">
                  ✓
                  <div className="absolute -top-1 left-1 right-1 h-2 bg-red-600 rounded-t-lg"></div>
                </div>
                <span className="text-sm font-medium">선택됨</span>
              </div>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gray-600 border-2 border-gray-700 rounded-lg relative">
                  <div className="absolute -top-1 left-1 right-1 h-2 bg-gray-700 rounded-t-lg"></div>
                </div>
                <span className="text-sm font-medium">예약됨</span>
              </div>
            </div>

            {/* 선택된 좌석 정보 */}
            {selectedSeats.length > 0 && (
              <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
                <h4 className="font-medium mb-3 text-red-800">선택된 좌석</h4>
                <div className="flex flex-wrap gap-2">
                  {selectedSeats
                    .sort(
                      (a, b) =>
                        a.rowNumber - b.rowNumber ||
                        a.columnNumber - b.columnNumber
                    )
                    .map((seat) => (
                      <Badge
                        key={seat.seatId}
                        variant="destructive"
                        className="text-sm"
                      >
                        {seat.rowNumber}행 {seat.columnNumber}열
                      </Badge>
                    ))}
                </div>
                <div className="mt-3 text-sm text-red-700">
                  총 {selectedSeats.length}석 선택 |{" "}
                  {totalPrice.toLocaleString()}원
                </div>
              </div>
            )}

            <Button
              className="w-full mt-6"
              size="lg"
              onClick={handleConfirm}
              disabled={
                totalTickets === 0 || selectedSeats.length !== totalTickets
              }
            >
              {selectedSeats.length === totalTickets
                ? `결제하기 (${totalPrice.toLocaleString()}원)`
                : `좌석을 선택해주세요 (${selectedSeats.length}/${totalTickets})`}
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
