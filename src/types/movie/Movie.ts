export type Genre = {
  genreId: number;
  genreName: string;
};
export type Movie = {
  movieId: number;
  title: string;
  director: string;
  imageUrl: string;
  description: string;

  movieDesc: string;
  viewRating: string;
  releaseDate: string;
  runningTime: number;
  coo?: string;
  genres?: Genre[]; //이 형식으로 오게하기, 2025.06.11 신동운 - .genre를 genre타입을 정의해서 오도록 수정함
  actors?: string[]; // 이 형식으로 오게하기
};
