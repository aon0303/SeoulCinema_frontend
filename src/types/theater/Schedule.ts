export type Schedule = {
  scheduleId: number;
  movieId: number;
  theaterId: number;
  theaterName: string; //이거 같이 가져오기
  scheduleDate: string;
  scheduleStartTime: string;
  scheduleEndTime: string;
  scheduleSequence: number;
  availableSeatCount: number;
  price?: {
    adult: number;
    youth: number;
    child: number;
  };
};
