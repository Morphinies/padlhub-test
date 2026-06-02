"use client";

import { useEffect, useState } from "react";
import { CalendarIcon, LevelIcon, PinIcon } from "@schedule/components/icons";
import type { Training } from "@schedule/types/training";
import styles from "./TrainingCard.module.scss";

interface TrainingCardProps {
  training: Training;
}

function getRemainingLabel(remaining: number) {
  if (remaining <= 0) {
    return "мест нет";
  }

  if (remaining === 1) {
    return "осталось: 1 место";
  }

  if (remaining < 5) {
    return `осталось: ${remaining} места`;
  }

  return `осталось: ${remaining} мест`;
}

export function TrainingCard({ training }: TrainingCardProps) {
  const [isInWaitlist, setIsInWaitlist] = useState(
    Boolean(training.inWaitlist),
  );
  const remaining = training.capacity - training.filled;
  const isFull = remaining <= 0;
  const remainingClass = isFull
    ? styles.remainingFull
    : remaining <= 2
      ? styles.remainingFew
      : "";

  useEffect(() => {
    setIsInWaitlist(Boolean(training.inWaitlist));
  }, [training.inWaitlist]);

  return (
    <article className={styles.card}>
      <div className={styles.head}>
        <div
          className={`${styles.avatar} ${
            training.instructor.photo ? styles.avatarPhoto : ""
          }`}
          style={{ backgroundColor: training.instructor.color }}
        >
          {training.instructor.photo ? (
            <img
              alt={training.instructor.name}
              src={training.instructor.photo}
            />
          ) : (
            training.instructor.initials
          )}
        </div>
        <div className={styles.instructor}>
          <span className={styles.instructorName}>
            {training.instructor.name}
          </span>
          <span className={styles.station}>{training.instructor.station}</span>
        </div>
      </div>

      <div className={styles.body}>
        <div className={styles.top}>
          <div className={styles.main}>
            <h2 className={styles.title}>{training.title}</h2>

            <div className={styles.meta}>
              <div className={styles.metaRow}>
                <CalendarIcon />
                <span>{training.time}</span>
              </div>
              <div className={styles.metaRow}>
                <PinIcon />
                <span>{training.station}</span>
              </div>
              <div className={styles.metaRow}>
                <LevelIcon />
                <span>{training.level}</span>
              </div>
            </div>
          </div>

          <div className={styles.dateBadge}>
            <div className={styles.dateDay}>{training.dateDay}</div>
            <div className={styles.dateMonth}>
              {training.dateMonth.slice(0, 3)}
            </div>
          </div>
        </div>

        <div className={styles.capacity}>
          <div className={styles.segments}>
            {Array.from({ length: training.capacity }).map((_, index) => (
              <span
                className={`${styles.segment} ${
                  index < training.filled ? styles.segmentFilled : ""
                }`}
                key={index}
              />
            ))}
          </div>
          <div className={styles.capacityLabels}>
            <span>
              <span className={styles.capacityAccent}>{training.filled}</span>/
              {training.capacity} участников
            </span>
            <span className={remainingClass}>{getRemainingLabel(remaining)}</span>
          </div>
        </div>

        <div className={styles.footer}>
          <span className={styles.waitlist}>
            Лист ожидания: {training.waitlist}
          </span>
          <button
            className={styles.action}
            onClick={() => {
              if (isFull) {
                setIsInWaitlist((current) => !current);
              }
            }}
            type="button"
          >
            {isFull
              ? isInWaitlist
                ? "Убрать из листа ожидания"
                : "В лист ожидания"
              : "Записаться"}
          </button>
        </div>
      </div>
    </article>
  );
}
