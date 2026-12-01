const formatterCache = new Map();

function monthFormatter(timeZone) {
  if (!formatterCache.has(timeZone)) {
    formatterCache.set(
      timeZone,
      new Intl.DateTimeFormat("en-US", {
        year: "numeric",
        month: "numeric",
        timeZone,
      }),
    );
  }
  return formatterCache.get(timeZone);
}

export function monthOrdinal(dateTime, timeZone = "America/New_York") {
  const parts = monthFormatter(timeZone).formatToParts(new Date(dateTime));
  const year = Number(parts.find((part) => part.type === "year").value);
  const month = Number(parts.find((part) => part.type === "month").value);
  return year * 12 + month - 1;
}

export function removeExpiredMonthRows(entries, now = new Date(), columns = 3, timeZone = "America/New_York") {
  if (!Number.isInteger(columns) || columns < 1) {
    throw new RangeError("columns must be a positive integer");
  }

  const currentMonth = monthOrdinal(now, timeZone);
  let firstVisibleIndex = 0;

  for (let rowStart = 0; rowStart < entries.length; rowStart += columns) {
    const rowEnd = Math.min(rowStart + columns, entries.length) - 1;
    const lastMonthInRow = monthOrdinal(entries[rowEnd].firstBlockStart, timeZone);

    if (currentMonth - lastMonthInRow >= 2) {
      firstVisibleIndex = rowEnd + 1;
      continue;
    }
    break;
  }

  return entries.slice(firstVisibleIndex);
}
