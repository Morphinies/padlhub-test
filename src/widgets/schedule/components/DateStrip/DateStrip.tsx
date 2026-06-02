"use client";

import type { ScheduleDate } from "@schedule/types/training";
import styles from "./DateStrip.module.scss";

interface DateStripProps {
  dates: ScheduleDate[];
  selectedDate: string;
  onSelect: (date: string) => void;
}

const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", {
  weekday: "short",
});

const monthFormatter = new Intl.DateTimeFormat("ru-RU", {
  month: "short",
});

function parseDateKey(dateKey: string) {
  const [year, month, day] = dateKey.split("-").map(Number);

  return new Date(year, month - 1, day);
}

function isPastDate(dateKey: string) {
  const date = parseDateKey(dateKey);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  date.setHours(0, 0, 0, 0);

  return date < today;
}

function formatDateStripItem(date: ScheduleDate) {
  const parsedDate = parseDateKey(date.dateKey);

  return {
    day: String(parsedDate.getDate()).padStart(2, "0"),
    month: monthFormatter
      .format(parsedDate)
      .replace(".", "")
      .toUpperCase()
      .slice(0, 3),
    weekday: weekdayFormatter.format(parsedDate).replace(".", "").toUpperCase(),
  };
}

export function DateStrip({ dates, selectedDate, onSelect }: DateStripProps) {
  return (
    <div className={styles.dates}>
      <div className={styles.track}>
        {dates.map((date) => {
          const isActive = date.dateKey === selectedDate;
          const isDisabled = isPastDate(date.dateKey);
          const formattedDate = formatDateStripItem(date);

          return (
            <div className={styles.dateItem} key={date.dateKey}>
              <span className={styles.weekday}>{formattedDate.weekday}</span>
              <button
                aria-pressed={isActive}
                aria-disabled={isDisabled}
                className={styles.button}
                disabled={isDisabled}
                onClick={() => onSelect(date.dateKey)}
                type="button"
              >
                <span
                  className={`${styles.badge} ${isActive ? styles.badgeActive : ""} ${isDisabled ? styles.badgeDisabled : ""}`}
                >
                  <span className={styles.month}>{formattedDate.month}</span>
                  <span
                    className={`${styles.day} ${isActive ? styles.dayActive : ""} ${isDisabled ? styles.dayDisabled : ""}`}
                  >
                    {formattedDate.day}
                  </span>
                </span>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
