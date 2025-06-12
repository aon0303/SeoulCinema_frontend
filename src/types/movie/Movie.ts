export type Genre = {
  genreId: number;
  genreName: string;
};
export type Movie = {
  movieId: number;
  movieName: string;
  directorName: string;
  imageUrl: string;

  movieDesc: string;
  viewRating: string;
  releaseDate: string;
  runningTime: number;
  coo?: string;
  genres?: Genre[]; //이 형식으로 오게하기, 2025.06.11 신동운 - .genre를 genre타입을 정의해서 오도록 수정함
  actors?: string[]; // 이 형식으로 오게하기
};
export const sampleMovies: Movie[] = [
  {
    movieId: 1,
    movieName: "인셉션",
    directorName: "크리스토퍼 놀란",
    imageUrl:
      "https://upload.wikimedia.org/wikipedia/ko/1/1d/%EC%9D%B8%EC%85%89%EC%85%98.jpg", // 임시 플레이스홀더 이미지
    movieDesc:
      "꿈속에서 꿈을 꾸는 놀라운 세계. 현실과 환상의 경계를 넘나드는 SF 액션.",
    viewRating: "15세 이상 관람가",
    releaseDate: "2010-07-16",
    runningTime: 148,
    coo: "미국",
    genres: [{ genreId: 1, genreName: "SF" },
      { genreId: 2, genreName: "액션" },
      { genreId: 3, genreName: "스릴러" }],
    actors: ["레오나르도 디카프리오", "조셉 고든 레빗", "엘렌 페이지"],
  },
  {
    movieId: 2,
    movieName: "라라랜드",
    directorName: "데이미언 셔젤",
    imageUrl: "https://image.tmdb.org/t/p/w500/uDO8zWDhfWwoFdKS4fzkUJt0Rf0.jpg",
    movieDesc:
      "꿈을 좇는 두 사람의 만남과 사랑, 그리고 선택을 그린 뮤지컬 로맨스.",
    viewRating: "12세 이상 관람가",
    releaseDate: "2016-12-09",
    runningTime: 128,
    coo: "미국",
    genres: [{ genreId: 4, genreName: "뮤지컬" },
      { genreId: 5, genreName: "로맨스" },
      { genreId: 6, genreName: "드라마" }],
    actors: ["라이언 고슬링", "엠마 스톤", "존 레전드"],
  },
  {
    movieId: 3,
    movieName: "기생충",
    directorName: "봉준호",
    imageUrl: "https://image.tmdb.org/t/p/w500/7IiTTgloJzvGI1TAYymCfbfl3vT.jpg",
    movieDesc:
      "두 가족의 만남과 계층 간의 긴장감. 사회를 관통하는 블랙코미디 스릴러.",
    viewRating: "15세 이상 관람가",
    releaseDate: "2019-05-30",
    runningTime: 132,
    coo: "한국",
    genres: [{ genreId: 1, genreName: "SF" },
      { genreId: 2, genreName: "액션" },
      { genreId: 3, genreName: "스릴러" }],
    actors: ["송강호", "이선균", "조여정"],
  },
  {
    movieId: 4,
    movieName: "어벤져스: 엔드게임",
    directorName: "앤서니 루소, 조 루소",
    imageUrl: "https://image.tmdb.org/t/p/w500/ulzhLuWrPK07P1YkdWQLZnQh1JL.jpg",
    movieDesc:
      "히어로들이 마지막 전투를 위해 다시 모였다. 마블 대서사시의 클라이맥스!",
    viewRating: "12세 이상 관람가",
    releaseDate: "2019-04-24",
    runningTime: 181,
    coo: "미국",
    genres: [{ genreId: 1, genreName: "SF" },
      { genreId: 2, genreName: "액션" },
      { genreId: 3, genreName: "스릴러" }],
    actors: [
      "로버트 다우니 주니어",
      "크리스 에반스",
      "마크 러팔로",
      "스칼렛 요한슨",
    ],
  },
  {
    movieId: 5,
    movieName: "이터널 선샤인",
    directorName: "미셸 공드리",
    imageUrl: "https://image.tmdb.org/t/p/w500/5MwkWH9tYHv3mV9OdYTMR5qreIz.jpg",
    movieDesc: "기억을 지우는 과정을 통해 사랑의 의미를 되새기는 감성 멜로.",
    viewRating: "15세 이상 관람가",
    releaseDate: "2004-03-19",
    runningTime: 108,
    coo: "미국",
    genres: [{ genreId: 1, genreName: "SF" },
      { genreId: 2, genreName: "액션" },
      { genreId: 3, genreName: "스릴러" }],
    actors: ["짐 캐리", "케이트 윈슬렛", "엘리엇 구르텔"],
  },
];
