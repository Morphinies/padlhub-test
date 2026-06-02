export type TrainingType = "Первая пробная" | "Пробная";

export interface Instructor {
  id?: string;
  name: string;
  photo?: string | null;
  station: string;
  initials: string;
  color: string;
}

export interface Training {
  id: string | number;
  dateKey: string;
  dateDay: number;
  dateMonth: string;
  dateWeekday: string;
  directionId?: string;
  instructor: Instructor;
  trainerIds?: string[];
  type: TrainingType;
  title: string;
  time: string;
  timeFrom?: string;
  station: string;
  stationId?: string;
  level: string;
  price: "бесплатно" | "энергия";
  capacity: number;
  filled: number;
  waitlist: number;
  inWaitlist?: boolean;
}

export interface ScheduleDate {
  weekday: string;
  day: string;
  month: string;
  dateKey: string;
}

export interface FilterOption {
  label: string;
  value: string;
}

export interface ApiTrainer {
  id: string;
  firstName: string;
  lastName: string;
  photo: string | null;
}

export interface ApiExercise {
  id: string;
  direction: {
    id: number;
    name: string;
  };
  type: {
    id: number;
    name: string;
  };
  timeFrom: string;
  timeTo: string;
  clientsCount: number;
  maxClientsCount: number;
  studio: {
    id: string;
    name: string;
    address?: string;
  };
  room?: {
    name: string;
  };
  trainers: ApiTrainer[];
  inWaitlist: boolean;
}
