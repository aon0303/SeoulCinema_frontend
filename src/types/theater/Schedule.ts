export type Schedule = {
  scheduleId: number;
  movieId: number;
  movieTitle: string;
  movieDescription: string;
  runningTime: number;
  theaterId: number;
  theaterName: string; //이거 같이 가져오기
  totalSeats: number;
  scheduleDate: string;
  scheduleStartTime: string;
  scheduleEndTime: string;
  scheduleSequence: number;
  availableSeatCount?: number; // 선택적 필드로 변경 (ScheduleResponse에는 없음)
  price?: {
    adult: number;
    youth: number;
    child: number;
  };
};
