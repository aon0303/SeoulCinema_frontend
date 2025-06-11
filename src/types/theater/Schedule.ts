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
    teen: number;
    child: number;
  };
};
export const sampleSchedules: Schedule[] = [
  {
    scheduleId: 1,
    movieId: 1,
    theaterId: 1,
    theaterName: "1관",
    scheduleDate: "2024-01-20",
    scheduleStartTime: "2024-01-20T10:30:00",
    scheduleEndTime: "2024-01-20T13:02:00", // 148분 러닝타임
    scheduleSequence: 1,
    availableSeatCount: 177,
    price: {
      adult: 15000,
      teen: 12000,
      child: 10000,
    },
  },
  {
    scheduleId: 2,
    movieId: 2,
    theaterId: 2,
    theaterName: "2관",
    scheduleDate: "2024-01-20",
    scheduleStartTime: "2024-01-20T13:30:00",
    scheduleEndTime: "2024-01-20T15:38:00", // 128분
    scheduleSequence: 2,
    availableSeatCount: 198,
    price: {
      adult: 15000,
      teen: 12000,
      child: 10000,
    },
  },
  {
    scheduleId: 3,
    movieId: 3,
    theaterId: 1,
    theaterName: "1관",
    scheduleDate: "2024-01-20",
    scheduleStartTime: "2024-01-20T16:00:00",
    scheduleEndTime: "2024-01-20T18:12:00", // 132분
    scheduleSequence: 3,
    availableSeatCount: 172,
    price: {
      adult: 15000,
      teen: 12000,
      child: 10000,
    },
  },
  {
    scheduleId: 4,
    movieId: 4,
    theaterId: 3,
    theaterName: "3관",
    scheduleDate: "2024-01-20",
    scheduleStartTime: "2024-01-20T18:30:00",
    scheduleEndTime: "2024-01-20T21:31:00", // 181분
    scheduleSequence: 4,
    availableSeatCount: 243,
    price: {
      adult: 15000,
      teen: 12000,
      child: 10000,
    },
  },
  {
    scheduleId: 5,
    movieId: 5,
    theaterId: 2,
    theaterName: "2관",
    scheduleDate: "2024-01-20",
    scheduleStartTime: "2024-01-20T22:00:00",
    scheduleEndTime: "2024-01-20T23:48:00", // 108분
    scheduleSequence: 5,
    availableSeatCount: 195,
    price: {
      adult: 15000,
      teen: 12000,
      child: 10000,
    },
  },
];
