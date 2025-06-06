export const isCurrentlyShowing = (releaseDate: string): boolean => {
  const today = new Date();
  const release = new Date(releaseDate);
  release.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  return release <= today;
};
