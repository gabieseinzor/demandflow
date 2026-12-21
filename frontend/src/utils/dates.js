// 18/09/2026
export function formatDate(isoDate) {
  return new Date(isoDate).toLocaleDateString("fr-FR");
}

// 09:24
function formatTime(isoDate) {
  return new Date(isoDate).toLocaleTimeString("fr-FR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

// 18/09/2026 à 09:24
export function formatDateTime(isoDate) {
  return formatDate(isoDate) + " à " + formatTime(isoDate);
}

// 18 septembre 2026 à 09:24
export function formatLongDateTime(isoDate) {
  const longDate = new Date(isoDate).toLocaleDateString("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
  return longDate + " à " + formatTime(isoDate);
}
