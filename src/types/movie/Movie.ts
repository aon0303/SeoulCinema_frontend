export type Movie = {
  movieId: number;
  title: string;
  director: string;
  imageUrl: string;
  coo: string;
  description: string;
  viewRating: string;
  releaseDate: string;
  runningTime: number;
  genres: string[]; //이 형식으로 오게하기
  actors: string[]; // 이 형식으로 오게하기
};
