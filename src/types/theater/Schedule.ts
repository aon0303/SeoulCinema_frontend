export type Schedule = {
  scheduleId: number;
  movie: Movie;
  theater: Theater;
  scheduleDate: string; // ISO date
  scheduleSequence: number;
  scheduleStartTime: string; // ISO datetime
  scheduleEndTime: string; // ISO datetime
  availableSeats: number;
  price: {
    adult: 14000;
    teen: 10000;
    child: 5000;
  };
};

export type Movie = {
  movieId: number;
  viewRating: string;
  movieName: string;
  runningTime: number;
  directorName: string;
  movieDesc: string;
  distributor: string;
  imageUrl: string;
  releaseDate: string;
  endDate: string;
  coo: string;
  movieActors: MovieActor[];
  reviews: Review[];
};

export type MovieActor = {
  id: {
    movieId: number;
    actorId: number;
  };
  movie: string; // likely foreign key or placeholder
  actor: Actor;
};

export type Actor = {
  actorId: number;
  actorName: string;
  movieActors: string[]; // seems like it's only ID reference or links
};

export type Review = {
  reviewId: number;
  movie: string;
  customer: Customer;
  starRating: number;
  contentDesc: string;
  dateCreated: string;
};

export type Customer = {
  customerId: number;
  customerInputId: string;
  customerPw: string;
  customerName: string;
  birthDate: string;
  phone: string;
  authority: string;
  joinDate: string;
  points: number;
  level: Level;
};

export type Level = {
  levelId: number;
  levelName: string;
  rewardRate: number;
};

export type Theater = {
  theaterId: number;
  theaterName: string;
  totalSeats: number;
};
