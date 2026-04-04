export function nowTimestamp(): Date {
  return new Date();
}

export function formatDateDE(date: Date): string {
  return date.toLocaleDateString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  });
}

export function formatDateTimeDE(date: Date): string {
  return date.toLocaleString("de-DE", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function relativeTimeDE(date: Date): string {
  const now = Date.now();
  const diff = now - date.getTime();
  const seconds = Math.floor(diff / 1000);
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  const days = Math.floor(hours / 24);

  if (days > 0) return `vor ${days} ${days === 1 ? "Tag" : "Tagen"}`;
  if (hours > 0) return `vor ${hours} ${hours === 1 ? "Stunde" : "Stunden"}`;
  if (minutes > 0) return `vor ${minutes} ${minutes === 1 ? "Minute" : "Minuten"}`;
  return "gerade eben";
}
