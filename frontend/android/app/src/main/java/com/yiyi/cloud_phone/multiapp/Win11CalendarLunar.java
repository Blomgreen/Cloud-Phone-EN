package com.yiyi.cloud_phone.multiapp;

import android.icu.util.ChineseCalendar;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.Date;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;

final class Win11CalendarLunar {
    static final class DayCell {
        final String key;
        final int day;
        final boolean outside;
        final boolean today;
        final String subLabel;

        DayCell(String key, int day, boolean outside, boolean today, String subLabel) {
            this.key = key;
            this.day = day;
            this.outside = outside;
            this.today = today;
            this.subLabel = subLabel;
        }
    }

    private static final String[] WEEKDAY_LABELS = {
            "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"
    };
    private static final String[] WEEKDAY_SHORT = {"Mo", "Tu", "We", "Th", "Fr", "Sa", "Su"};
    private static final String[] LUNAR_MONTHS = {
            "First Month", "Second Month", "Third Month", "Fourth Month", "Fifth Month", "Sixth Month",
            "Seventh Month", "Eighth Month", "Ninth Month", "Tenth Month", "Eleventh Month", "Twelfth Month"
    };
    private static final String[] LUNAR_DAYS = {
            "", "Day 1", "Day 2", "Day 3", "Day 4", "Day 5", "Day 6", "Day 7", "Day 8", "Day 9", "Day 10",
            "Day 11", "Day 12", "Day 13", "Day 14", "Day 15", "Day 16", "Day 17", "Day 18", "Day 19", "Day 20",
            "Day 21", "Day 22", "Day 23", "Day 24", "Day 25", "Day 26", "Day 27", "Day 28", "Day 29", "Day 30"
    };
    private static final Map<String, String> SOLAR_TERMS_2026 = new HashMap<>();

    static {
        SOLAR_TERMS_2026.put("2026-01-05", "Minor Cold");
        SOLAR_TERMS_2026.put("2026-01-20", "Major Cold");
        SOLAR_TERMS_2026.put("2026-02-04", "Start of Spring");
        SOLAR_TERMS_2026.put("2026-02-18", "Rain Water");
        SOLAR_TERMS_2026.put("2026-03-05", "Awakening of Insects");
        SOLAR_TERMS_2026.put("2026-03-20", "Spring Equinox");
        SOLAR_TERMS_2026.put("2026-04-04", "Pure Brightness");
        SOLAR_TERMS_2026.put("2026-04-20", "Grain Rain");
        SOLAR_TERMS_2026.put("2026-05-05", "Start of Summer");
        SOLAR_TERMS_2026.put("2026-05-21", "Grain Buds");
        SOLAR_TERMS_2026.put("2026-06-05", "Grain in Ear");
        SOLAR_TERMS_2026.put("2026-06-21", "Summer Solstice");
        SOLAR_TERMS_2026.put("2026-07-07", "Minor Heat");
        SOLAR_TERMS_2026.put("2026-07-23", "Major Heat");
        SOLAR_TERMS_2026.put("2026-08-07", "Start of Autumn");
        SOLAR_TERMS_2026.put("2026-08-23", "End of Heat");
        SOLAR_TERMS_2026.put("2026-09-07", "White Dew");
        SOLAR_TERMS_2026.put("2026-09-23", "Autumn Equinox");
        SOLAR_TERMS_2026.put("2026-10-08", "Cold Dew");
        SOLAR_TERMS_2026.put("2026-10-23", "Frost Descent");
        SOLAR_TERMS_2026.put("2026-11-07", "Start of Winter");
        SOLAR_TERMS_2026.put("2026-11-22", "Minor Snow");
        SOLAR_TERMS_2026.put("2026-12-07", "Major Snow");
        SOLAR_TERMS_2026.put("2026-12-22", "Winter Solstice");
    }

    private Win11CalendarLunar() {
    }

    static String[] weekdayShortLabels() {
        return WEEKDAY_SHORT.clone();
    }

    /** Match web: `December 26, Saturday` */
    static String formatGregorianHeader(Calendar now) {
        int weekday = now.get(Calendar.DAY_OF_WEEK) - 1;
        return String.format(
                Locale.US,
                "%s %d, %s",
                new java.text.SimpleDateFormat("MMMM d", Locale.US).format(now.getTime()),
                now.get(Calendar.DAY_OF_MONTH),
                WEEKDAY_LABELS[weekday]
        );
    }

    /** Match web: lunar month + day name, e.g. `Eleventh Month Day 17` */
    static String formatLunarHeader(Calendar now) {
        LunarParts parts = lunarParts(now.getTime());
        return parts.monthName + " " + parts.dayName;
    }

    static String formatMonthPickerLabel(Calendar viewDate) {
        return String.format(
                Locale.US,
                "%s %d",
                new java.text.SimpleDateFormat("MMMM", Locale.US).format(viewDate.getTime()),
                viewDate.get(Calendar.YEAR)
        );
    }

    /** Match web taskbar: `HH:mm:ss` */
    static String formatTaskbarTime(Calendar now) {
        return String.format(
                Locale.US,
                "%02d:%02d:%02d",
                now.get(Calendar.HOUR_OF_DAY),
                now.get(Calendar.MINUTE),
                now.get(Calendar.SECOND)
        );
    }

    /** Match web taskbar: `yyyy/M/d` */
    static String formatTaskbarDate(Calendar now) {
        return String.format(
                Locale.US,
                "%d/%d/%d",
                now.get(Calendar.YEAR),
                now.get(Calendar.MONTH) + 1,
                now.get(Calendar.DAY_OF_MONTH)
        );
    }

    static List<DayCell> buildCalendarGrid(Calendar viewDate, Calendar today) {
        int year = viewDate.get(Calendar.YEAR);
        int month = viewDate.get(Calendar.MONTH);
        Calendar firstDay = Calendar.getInstance(Locale.CHINA);
        firstDay.clear();
        firstDay.set(year, month, 1);
        int startOffset = (firstDay.get(Calendar.DAY_OF_WEEK) + 5) % 7;
        Calendar gridStart = (Calendar) firstDay.clone();
        gridStart.add(Calendar.DAY_OF_MONTH, -startOffset);
        List<DayCell> cells = new ArrayList<>(42);
        for (int i = 0; i < 42; i++) {
            Calendar date = (Calendar) gridStart.clone();
            date.add(Calendar.DAY_OF_MONTH, i);
            cells.add(new DayCell(
                    formatDateKey(date),
                    date.get(Calendar.DAY_OF_MONTH),
                    date.get(Calendar.MONTH) != month,
                    isSameDay(date, today),
                    getCalendarSubLabel(date)
            ));
        }
        return cells;
    }

    private static String getCalendarSubLabel(Calendar date) {
        String term = SOLAR_TERMS_2026.get(formatDateKey(date));
        if (term != null) {
            return term;
        }
        LunarParts parts = lunarParts(date.getTime());
        if ("Day 1".equals(parts.dayName)) {
            return parts.monthName;
        }
        return parts.dayName;
    }

    private static LunarParts lunarParts(Date date) {
        ChineseCalendar cc = new ChineseCalendar();
        cc.setTime(date);
        int monthIndex = cc.get(ChineseCalendar.MONTH);
        int day = cc.get(ChineseCalendar.DAY_OF_MONTH);
        boolean leap = cc.get(ChineseCalendar.IS_LEAP_MONTH) == 1;
        String monthName;
        String intercalary = leap ? " (intercalary)" : "";
        if (monthIndex >= 0 && monthIndex < LUNAR_MONTHS.length) {
            monthName = LUNAR_MONTHS[monthIndex] + intercalary;
        } else {
            monthName = "Month " + (monthIndex + 1) + intercalary;
        }
        String dayName = day > 0 && day < LUNAR_DAYS.length ? LUNAR_DAYS[day] : String.valueOf(day);
        return new LunarParts(monthName, dayName);
    }

    private static String formatDateKey(Calendar date) {
        return String.format(
                Locale.US,
                "%04d-%02d-%02d",
                date.get(Calendar.YEAR),
                date.get(Calendar.MONTH) + 1,
                date.get(Calendar.DAY_OF_MONTH)
        );
    }

    private static boolean isSameDay(Calendar a, Calendar b) {
        return a.get(Calendar.YEAR) == b.get(Calendar.YEAR)
                && a.get(Calendar.MONTH) == b.get(Calendar.MONTH)
                && a.get(Calendar.DAY_OF_MONTH) == b.get(Calendar.DAY_OF_MONTH);
    }

    private static final class LunarParts {
        final String monthName;
        final String dayName;

        LunarParts(String monthName, String dayName) {
            this.monthName = monthName;
            this.dayName = dayName;
        }
    }
}
