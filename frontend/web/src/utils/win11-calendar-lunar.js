const SOLAR_TERMS_2026 = {
  "2026-01-05": "Minor Cold",
  "2026-01-20": "Major Cold",
  "2026-02-04": "Start of Spring",
  "2026-02-18": "Rain Water",
  "2026-03-05": "Awakening of Insects",
  "2026-03-20": "Spring Equinox",
  "2026-04-04": "Pure Brightness",
  "2026-04-20": "Grain Rain",
  "2026-05-05": "Start of Summer",
  "2026-05-21": "Grain Buds",
  "2026-06-05": "Grain in Ear",
  "2026-06-21": "Summer Solstice",
  "2026-07-07": "Minor Heat",
  "2026-07-23": "Major Heat",
  "2026-08-07": "Start of Autumn",
  "2026-08-23": "End of Heat",
  "2026-09-07": "White Dew",
  "2026-09-23": "Autumn Equinox",
  "2026-10-08": "Cold Dew",
  "2026-10-23": "Frost Descent",
  "2026-11-07": "Start of Winter",
  "2026-11-22": "Minor Snow",
  "2026-12-07": "Major Snow",
  "2026-12-22": "Winter Solstice",
};

const WEEKDAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const LUNAR_DAY_NAMES = [
  "",
  "Day 1",
  "Day 2",
  "Day 3",
  "Day 4",
  "Day 5",
  "Day 6",
  "Day 7",
  "Day 8",
  "Day 9",
  "Day 10",
  "Day 11",
  "Day 12",
  "Day 13",
  "Day 14",
  "Day 15",
  "Day 16",
  "Day 17",
  "Day 18",
  "Day 19",
  "Day 20",
  "Day 21",
  "Day 22",
  "Day 23",
  "Day 24",
  "Day 25",
  "Day 26",
  "Day 27",
  "Day 28",
  "Day 29",
  "Day 30",
];

const lunarPartsFormatter = new Intl.DateTimeFormat("en-US-u-ca-chinese", {
  month: "long",
  day: "numeric",
});

function formatDateKey(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isSameDay(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function getLunarParts(date) {
  const parts = lunarPartsFormatter.formatToParts(date);
  // ICU appends "bis" to intercalary months ("Fifth Monthbis"); render that suffix readably.
  const month = (parts.find((part) => part.type === "month")?.value ?? "").replace(
    /Monthbis$/,
    "Month (intercalary)",
  );
  const dayRaw = parts.find((part) => part.type === "day")?.value ?? "1";
  const dayNumber = Number.parseInt(dayRaw.replace(/\D/g, ""), 10) || 1;
  return {
    month,
    dayNumber,
    dayName: LUNAR_DAY_NAMES[dayNumber] ?? `${dayNumber}`,
  };
}

export function formatGregorianHeader(date) {
  const weekday = WEEKDAY_LABELS[date.getDay()];
  return `${date.toLocaleDateString("en-US", { month: "long", day: "numeric" })}, ${weekday}`;
}

export function formatLunarHeader(date) {
  const { month, dayName } = getLunarParts(date);
  return `${month} ${dayName}`;
}

export function formatMonthPickerLabel(date) {
  return date.toLocaleDateString("en-US", { year: "numeric", month: "long" });
}

export function getCalendarSubLabel(date) {
  const solarTerm = SOLAR_TERMS_2026[formatDateKey(date)];
  if (solarTerm) {
    return solarTerm;
  }

  const { month, dayName } = getLunarParts(date);
  if (dayName === "Day 1") {
    return month;
  }

  return dayName;
}

export function buildCalendarGrid(viewDate, today = new Date()) {
  const year = viewDate.getFullYear();
  const month = viewDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const startOffset = (firstDay.getDay() + 6) % 7;
  const gridStart = new Date(year, month, 1 - startOffset);
  const cells = [];

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(gridStart);
    date.setDate(gridStart.getDate() + index);

    cells.push({
      key: formatDateKey(date),
      day: date.getDate(),
      outside: date.getMonth() !== month,
      isToday: isSameDay(date, today),
      subLabel: getCalendarSubLabel(date),
    });
  }

  return cells;
}