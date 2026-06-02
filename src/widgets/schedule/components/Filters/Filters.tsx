"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import { ALL_TRAINERS } from "@schedule/store/scheduleStore";
import type { FilterOption } from "@schedule/types/training";
import styles from "./Filters.module.scss";

interface FiltersProps {
  isRefreshing?: boolean;
  stations: FilterOption[];
  timeOptions: FilterOption[];
  trainers: FilterOption[];
  selectedStation: string;
  selectedTime: string;
  selectedTrainers: string[];
  onReset: () => void;
  onRefresh: () => void;
  onStationChange: (station: string) => void;
  onTimeChange: (time: string) => void;
  onTrainersChange: (trainers: string[]) => void;
}

interface FilterSelectProps {
  options: FilterOption[];
  value: string | string[];
  onChange: (value: string) => void;
  onMultiChange?: (value: string[]) => void;
  multiple?: boolean;
  searchable?: boolean;
}

function ArrowIcon() {
  return (
    <svg fill="none" height="17" viewBox="0 0 16 17" width="16">
      <path d="M2.30897 6.66811C2.30859 6.4734 2.3764 6.28471 2.50064 6.13478C2.57059 6.0504 2.65651 5.98065 2.75347 5.92952C2.85042 5.87839 2.95651 5.8469 3.06566 5.83683C3.17481 5.82677 3.28487 5.83834 3.38954 5.87087C3.49421 5.90341 3.59143 5.95628 3.67564 6.02645L8.1423 9.75978L12.6173 6.15978C12.7025 6.09056 12.8006 6.03887 12.9059 6.00767C13.0112 5.97648 13.1216 5.9664 13.2308 5.97802C13.34 5.98963 13.4458 6.02271 13.5422 6.07536C13.6385 6.128 13.7235 6.19917 13.7923 6.28478C13.8682 6.371 13.9254 6.47197 13.9604 6.58136C13.9954 6.69074 14.0074 6.80618 13.9956 6.92042C13.9839 7.03467 13.9487 7.14525 13.8922 7.24524C13.8357 7.34522 13.7591 7.43245 13.6673 7.50145L8.6673 11.5264C8.51819 11.649 8.33116 11.716 8.13814 11.716C7.94512 11.716 7.75808 11.649 7.60897 11.5264L2.60897 7.35978C2.50812 7.27618 2.4284 7.16999 2.37628 7.04981C2.32416 6.92964 2.3011 6.79887 2.30897 6.66811Z" />
    </svg>
  );
}

function RefreshIcon() {
  return (
    <svg fill="none" viewBox="0 0 24 24">
      <path d="M21 12a9 9 0 0 1-15.3 6.4" />
      <path d="M3 12A9 9 0 0 1 18.3 5.6" />
      <path d="M18 2v4h-4" />
      <path d="M6 22v-4h4" />
    </svg>
  );
}

function FilterSelect({
  options,
  value,
  onChange,
  onMultiChange,
  multiple = false,
  searchable = false,
}: FilterSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const listId = useId();
  const rootRef = useRef<HTMLDivElement>(null);

  const visibleOptions = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase();

    if (!normalizedSearch) {
      return options;
    }

    return options.filter((option) =>
      option.label.toLowerCase().includes(normalizedSearch),
    );
  }, [options, search]);

  const selectedValues = Array.isArray(value) ? value : [value];
  const selectedLabel =
    multiple && selectedValues.length === 0
      ? "Все исполнители"
      : selectedValues
          .map(
            (selectedValue) =>
              options.find((option) => option.value === selectedValue)?.label ??
              selectedValue,
          )
          .join(", ");

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div className={styles.selectContainer} ref={rootRef}>
      <button
        aria-controls={listId}
        aria-expanded={isOpen}
        className={styles.select}
        onClick={() => setIsOpen((current) => !current)}
        type="button"
      >
        <span className={styles.selectValue}>{selectedLabel}</span>
        <span className={styles.arrow} data-open={isOpen || undefined}>
          <ArrowIcon />
        </span>
      </button>

      <div className={styles.optionsList}>
        {isOpen ? (
          <div className={styles.options} id={listId} role="listbox">
            {searchable ? (
              <div className={styles.search}>
                <input
                  aria-label="Поиск"
                  className={styles.searchInput}
                  onChange={(event) => setSearch(event.target.value)}
                  value={search}
                />
              </div>
            ) : null}

            {visibleOptions.map((option) => {
              const isSelected = selectedValues.includes(option.value);

              return (
                <label
                  className={`${styles.option} ${
                    isSelected ? styles.optionSelected : ""
                  }`}
                  key={option.value}
                >
                  <input
                    checked={isSelected}
                    onChange={() => {
                      if (multiple) {
                        const nextValues = isSelected
                          ? selectedValues.filter(
                              (selectedValue) => selectedValue !== option.value,
                            )
                          : [...selectedValues, option.value];

                        onMultiChange?.(nextValues);
                      } else {
                        onChange(option.value);
                        setIsOpen(false);
                      }

                      setSearch("");
                    }}
                    type="checkbox"
                    value={option.value}
                  />
                  <span>{option.label}</span>
                </label>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}

export function Filters({
  isRefreshing = false,
  stations,
  timeOptions,
  trainers,
  selectedStation,
  selectedTime,
  selectedTrainers,
  onStationChange,
  onTimeChange,
  onTrainersChange,
  onRefresh,
}: FiltersProps) {
  return (
    <div className={styles.root}>
      <div className={styles.filters}>
        <FilterSelect
          onChange={onStationChange}
          options={stations}
          value={selectedStation}
        />
        <FilterSelect
          multiple
          onChange={() => undefined}
          onMultiChange={(nextTrainers) => {
            onTrainersChange(
              nextTrainers.filter((trainer) => trainer !== ALL_TRAINERS),
            );
          }}
          options={trainers.filter((trainer) => trainer.value !== ALL_TRAINERS)}
          searchable
          value={selectedTrainers}
        />
        <FilterSelect
          onChange={onTimeChange}
          options={timeOptions}
          value={selectedTime}
        />
        <button
          aria-label="Обновить данные"
          className={styles.refresh}
          disabled={isRefreshing}
          onClick={onRefresh}
          title="Обновить данные"
          type="button"
        >
          <RefreshIcon />
        </button>
      </div>
    </div>
  );
}
