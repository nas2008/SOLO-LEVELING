// ==========================================
// LEVELUP DATE UTILITIES (LOCAL TIME)
// ==========================================

export function getLocalDateString(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getLocalToday() {
  return getLocalDateString(new Date());
}

export function getPreviousLocalDateString(date = new Date()) {
  const prev = new Date(date);
  prev.setDate(prev.getDate() - 1);
  return getLocalDateString(prev);
}

export function getDaysDifference(fromDateStr, toDateStr) {
  if (!fromDateStr || !toDateStr) {
    return null;
  }

  const [fy, fm, fd] = fromDateStr.split("-").map(Number);
  const [ty, tm, td] = toDateStr.split("-").map(Number);

  if (!fy || !fm || !fd || !ty || !tm || !td) {
    return null;
  }

  const fromUtc = Date.UTC(fy, fm - 1, fd);
  const toUtc = Date.UTC(ty, tm - 1, td);

  return Math.round((toUtc - fromUtc) / (1000 * 60 * 60 * 24));
}
