export function isExpired(date: Date, now = Date.now()) {
  return date.getTime() < now;
}

export function hoursAgo(hours: number, now = Date.now()) {
  return new Date(now - hours * 60 * 60 * 1000);
}
