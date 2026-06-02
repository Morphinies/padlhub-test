"use client";

import { create } from "zustand";
import { getTodayDateKey } from "@schedule/utils/date";

const PAGE_SIZE = 10;

export const ALL_STATIONS = "ALL_STATIONS";
export const ALL_TRAINERS = "ALL_TRAINERS";
export const ANY_TIME = "NONE";

interface ScheduleState {
  selectedDate: string;
  selectedStation: string;
  selectedTime: string;
  selectedTrainers: string[];
  visibleCount: number;
  hydrateFromUrl: (state: Partial<Pick<
    ScheduleState,
    "selectedDate" | "selectedStation" | "selectedTime" | "selectedTrainers"
  >>) => void;
  setSelectedDate: (date: string) => void;
  setSelectedStation: (station: string) => void;
  setSelectedTime: (time: string) => void;
  setSelectedTrainers: (trainers: string[]) => void;
  loadMore: () => void;
  reset: () => void;
}

export const useScheduleStore = create<ScheduleState>((set) => ({
  selectedDate: getTodayDateKey(),
  selectedStation: ALL_STATIONS,
  selectedTime: ANY_TIME,
  selectedTrainers: [],
  visibleCount: PAGE_SIZE,
  hydrateFromUrl: (state) => set({ ...state, visibleCount: PAGE_SIZE }),
  setSelectedDate: (selectedDate) =>
    set({ selectedDate, visibleCount: PAGE_SIZE }),
  setSelectedStation: (selectedStation) =>
    set({ selectedStation, visibleCount: PAGE_SIZE }),
  setSelectedTime: (selectedTime) =>
    set({ selectedTime, visibleCount: PAGE_SIZE }),
  setSelectedTrainers: (selectedTrainers) =>
    set({ selectedTrainers, visibleCount: PAGE_SIZE }),
  loadMore: () =>
    set((state) => ({ visibleCount: state.visibleCount + PAGE_SIZE })),
  reset: () =>
    set({
      selectedDate: getTodayDateKey(),
      selectedStation: ALL_STATIONS,
      selectedTime: ANY_TIME,
      selectedTrainers: [],
      visibleCount: PAGE_SIZE,
    }),
}));
