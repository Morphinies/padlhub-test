"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DateStrip } from "@schedule/components/DateStrip/DateStrip";
import { Filters } from "@schedule/components/Filters/Filters";
import { TrainingCard } from "@schedule/components/TrainingCard/TrainingCard";
import schedule from "@schedule/data/schedule.json";
import {
  ALL_STATIONS,
  ALL_TRAINERS,
  ANY_TIME,
  useScheduleStore,
} from "@schedule/store/scheduleStore";
import type {
  ApiExercise,
  FilterOption,
  ScheduleDate,
  Training,
} from "@schedule/types/training";
import { getTodayDateKey } from "@schedule/utils/date";
import styles from "./TrainingSchedule.module.scss";

const FIRST_TRIAL_DIRECTION_ID = 3108;
const EXERCISES_API_BASE =
  "https://api.vivacrm.ru/end-user/api/v1/iSkq6G/exercises";
const dates = schedule.dates as ScheduleDate[];

const timeOptions: FilterOption[] = [
  { label: "Любое время", value: ANY_TIME },
  { label: "До 16:45", value: "UNTIL_1645" },
  { label: "После 16:45", value: "AFTER_1645" },
];

const initialKnownStations = new Map<string, string>([
  ["6b2d7e60-caff-4b22-89f6-6f19d7d311ab", "Нагатинская"],
  ["42c6d4df-833d-480a-bdc8-986716569884", "Нагатинская Премиум"],
  ["3656cbaa-6426-490f-a44f-915404cbdd2b", "Селигерская"],
  ["0d5504f6-ea6f-44bb-a9e4-947faf0273ab", "Сколково"],
  ["6a7a9edc-6869-40ad-a5a1-8a1cdfb746a1", "Терехово"],
  ["588b6151-f4f5-47d9-9449-80edf8cbc748", "Ясенево"],
]);

const initialKnownTrainers = new Map<string, string>([
  ["8ef8626f-4e61-4a6a-9220-2f3dd17484c4", "Boadas Josep"],
  ["e32f5b0d-c84c-4ef0-8bf8-ec16c2706c8f", "DRUZHOK HUB"],
  ["3826cd39-96df-4397-b85e-57e6fd779edb", "Founder sport club"],
  ["e29a5a48-4dc9-4599-80d1-c8fa44546f2e", "Melendez Jalle"],
  ["f2579a8a-5883-47cc-b724-8387eed2cbba", "PADEL UP Ксения"],
  ["c3d61126-4e7b-43d5-9695-65dcd5100c06", "Santiago Ismael"],
  ["14634588-00ee-4655-8122-cea38424e43e", "Агарев Константин"],
  ["c4e89a6d-03b6-48e2-b733-3ad9b33dc4f3", "Аджинджал Эраст"],
  ["daa794da-e54f-49ab-af8c-fb07a371f4e7", "Акыбаев Алексей"],
  ["7259e423-0d87-4896-b78d-ca589ddbdb2d", "Амбарян Баграт"],
  ["7c6e36fb-9790-42d9-98aa-d136d6b3ae28", "Базылев Петр"],
  ["f492115f-2c18-467d-b704-f1a4c2f5cc8b", "Безруков Иван"],
  ["f6ae0ffe-9b54-48be-8820-9339142c9627", "Беленький Константин"],
  ["db7422b6-9efb-4aa2-81fb-edbb0d648e44", "Белокопытов Иван"],
  ["1a1d73d2-8f78-45b0-aacb-c1e5a81d477e", "Беседников Олег"],
  ["62d97aee-d32c-4d48-9ff8-09ca7fef3575", "Боев Кирилл"],
  ["8222ed07-5d90-424e-a73d-78b1e1e4eb33", "Боков Максим"],
  ["930e6806-3799-402b-bb29-3eaf1c3e2f7a", "Броун Игорь"],
  ["edc268c6-ec67-438b-bb9e-951d30c8a958", "Брусницын Даниил"],
  ["0e89008d-1e2c-410e-9341-30ad81011144", "Брусницын Евгений"],
  ["dde03019-31b5-4b8e-98dd-eeca063c6e90", "Брусницын Турниры"],
  ["de0859da-d625-4c87-ad27-1afc29265015", "Бузаев Владимир"],
  ["ddd9ab76-f89b-452f-a9eb-bb0b57170eba", "Булдаков Александр"],
  ["7f5fa663-c724-4f48-9fed-7f4a591caa18", "Винюков Валентин"],
  ["75a7df54-a23a-4ca8-b1fe-9581d7b81eca", "Волонтырь Ирина"],
  ["8826d3fe-b2f8-42f9-8650-9ec00aba2b7f", "Головков Дмитрий"],
  ["c328cda4-b632-4452-808e-0576343591f9", "Григорьев Дмитрий"],
  ["f22ccaca-529e-4410-9a54-7dd96c71b33d", "Григорьев Сколково"],
  ["6abb2e3b-0628-4aaa-ae18-f3a07024da2f", "Григорьев Терехово"],
  ["e8c70774-bc47-4ac1-ab52-ce4d23156b62", "Григорьянц Егор"],
  ["2081735e-2150-4a28-9175-fca2c987969d", "Гришанин Дмитрий"],
  ["f773dfe2-c606-4251-aaa4-9292ae58fbde", "Грумынский Александр"],
  ["c8c85018-ae36-49c6-90f2-ee889ae7ee04", "Данько Ксения"],
  ["908b9586-a01c-4bc7-812b-bb788908aaf5", "Дияров Рустам"],
  ["5e9c259d-39e3-4275-8847-705ce38da9ce", "Екатерина-Ян Турниры"],
  ["c6a17ebf-387a-4373-a5df-47424fb0418a", "Жуйко Николай"],
  ["07405397-3fe7-4dc0-b296-3135fa5ce4d5", "Ирешев Сергей"],
  ["b7b03a1d-8230-4421-a23e-d485f84a1c61", "Казакова Надежда"],
  ["9dc2f49c-aeb6-44f3-9aaf-cae47d95c32d", "Караваева Арина"],
  ["864c2479-c804-444e-a051-24a3b024cf1c", "Каюшников Антон"],
  ["d1ff0245-9aef-4042-b443-d1f754edba4b", "Ковалева Анастасия"],
  ["6d9b4f2d-e40f-4715-b4b6-aab766c1ff02", "Колядин Антон"],
  ["15b32d36-1dd6-4838-bfa4-4f06b5e9fcbf", "Комплект Оборудования"],
  ["76d9da84-1085-46e5-8757-654338769eee", "Конева Полина"],
  ["56c520dd-d0f4-437a-a1f0-19337eeccc45", "Кормишин Владислав"],
  ["7e7857d2-da05-49a5-ae05-a40aea9192f1", "Кузьмин Даниил"],
  ["f98bfe91-143f-4186-8086-36c2397fbbd0", "Курмаев Марсель"],
  ["336442be-b8ef-4b6c-850e-adf59a42192b", "Лагутина Полина"],
  ["8544de77-7e9f-4f69-8f2c-c04d53711a95", "Летярин Вячеслав"],
  ["84028415-2be5-47c1-a950-aafaeb2379a9", "Макухин Кирилл"],
  ["4a018793-385e-47b8-88e4-bf8135d27127", "Малмыгин Родион"],
  ["b9371ed7-151e-4e7d-aaa3-4141d14086f9", "Матасова Алена"],
  ["e2a2d60f-87e9-471f-8f87-54b6f23bd54a", "Матус Артём"],
  ["f42ef8e1-51d6-46ea-a208-06bccd610a47", "Миткина Софья"],
  ["319703b9-40cf-4464-9e41-171b4110b5cb", "Михайлова Дарья"],
  ["ea79ccf2-02bc-4a10-8c95-56c48bef0f6f", "Мокроусов Максим"],
  ["c6af0752-67c9-479e-82aa-e90dd93e5a28", "Мокроусова Грета"],
  ["3c76c299-ba2b-40b9-9a4a-e07e2aef219a", "Мокроусова Нагатинская"],
  ["88de8791-7700-4a72-8893-547d599fbda4", "Мокроусова Сколково"],
  ["1210f4e0-b1d8-484f-b9f1-dbf566fd43e6", "Мокроусова Терехово"],
  ["b645da31-49aa-41e1-88ff-faf472219513", "Мюллер Вадим"],
  ["2c8441ea-b492-4eeb-9f1c-5136b155aa94", "Нагатинская Премиум Эвелина"],
  ["05f0d595-ddb6-4113-b425-bfab90e50985", "Никитин Артём"],
  ["890542cf-0060-49ee-9f3e-3e5092dbb32b", "Никитченко Артем"],
  ["7a8a8ca8-3c80-47f8-bf38-97e31a269f6c", "Николаев Степан"],
  ["0a33854b-4778-427b-a8fb-b0e4d7a1b70f", "Падел PRO STOCK"],
  ["a17ab79f-827d-4c90-94ad-e562605b14df", "Парамонычев Артем"],
  ["9e5fd46c-cf06-4f2a-97d3-c07fc1b7ed2b", "Подофедова Таисия"],
  ["1f1252b0-dabc-4fd5-b7ab-8a1d8b30e55a", "Простаков Ярослав"],
  ["37ea879c-5e1a-4e3b-9097-ffd4b475ccfb", "Раевский Арсений"],
  ["f8db76ea-f313-47b3-9025-9979a36c4a25", "Рембо Олег"],
  ["5ed6a949-af92-4f74-882f-3b15f71baf82", "Рудь Антон"],
  ["6537460e-3d8d-4c42-8b8d-f75b39ba5ced", "Савинов Дмитрий"],
  ["24ada644-bc45-4b72-b5b0-f1b69f8bb699", "Савинов Никита"],
  ["c021f1a6-07b9-4a86-8a6d-24b6cfda2e80", "Салимова София"],
  ["930a3416-d0dd-4081-9bb0-23ef6ac27581", "Салимова Турниры"],
  ["161ee193-70ab-4272-b80d-124811e9be25", "Самородов Иван"],
  ["1c743626-4269-4d7d-a3cd-60a786213cb6", "Самохвалов Сергей"],
  ["5955e2d8-e8b6-433f-a2dc-fd2a5b663db6", "Семенов Антон"],
  ["37cfd157-8935-41e0-bf07-42d650d390b6", "Сергеев Тренер"],
  ["2e842b1e-06a2-4f24-a7a6-9c9bb98859aa", "Сергеев Тренер подороже"],
  ["5591f3f6-5df2-455d-baa2-31b7101e630e", "Спесивцев Диитриевич"],
  ["e638d6a0-b282-435c-a0c0-ca9df5e41d05", "Стролис Яна"],
  ["22fd51c8-fe27-4e5d-86f9-3b01d522cd6c", "Сысоева Мария"],
  ["8c6d1c80-207b-4303-9884-9a3026643cb3", "Твердохлеб Кирилл"],
  ["ab8443bc-ae5a-45d7-94a1-0ce89a26fe21", "Телешов Ефим"],
  ["ae1a8d9c-0d0a-4f1b-b81d-be9eff1181ee", "Титов Игорь"],
  ["461678c6-4d69-4580-b23b-5bf383e7db0b", "Томилина Екатерина"],
  ["895e1ce0-c117-48a9-9473-6a36db5d57b5", "Тренер Второй"],
  ["b30e6cc4-8ca3-4b2d-8082-8d18feb3d90b", "Тренер Первый"],
  ["e68ee24e-e6ce-4ff6-972a-43aaee221a67", "Турниры для своих Андрей"],
  ["4f8b1879-247d-4fd3-9178-30616728de1e", "Холодов Данила"],
  ["63dadecf-6fe9-4465-b227-adc4f8b8ed74", "Цомартов Артур"],
  ["d79291ed-0e81-46af-9fbd-fe88431cf79a", "Шутов Андрей"],
  ["e8e7d503-ff89-4ac6-93cc-3039a6c9c663", "Эвелина Нагатинская"],
  ["711a2dcf-0db6-4a1b-ba7b-bef862a05945", "Эвелина Селигерская"],
  ["9f158ebd-89d1-436e-a763-0fb5937a4f74", "Эвелина Сколково"],
  ["f33fe686-4ea1-4a4a-a0e9-d69ff67ee3a2", "Эвелина Терехово"],
  ["4d212e91-12ad-45ef-b9b7-7c3353f8c9d5", "Эвелина Турниры"],
  ["4148f184-1475-4964-a327-c72f1fc64682", "Ян Нагатинская Премиум"],
  ["032bf7f8-ecee-490c-a4f6-f058c709b178", "Ян Сколково"],
  ["0d9b58dd-77c5-4f8b-a7fc-f86999f27b2c", "Ян Терехово"],
  ["fa50d6e8-9f70-4ee8-8dbd-de26ac8bad6d", "Ян Турниры"],
  ["bd64a81f-f981-4dff-937d-16234cdd8513", "Ясенево Григорьев"],
]);

const monthFormatter = new Intl.DateTimeFormat("ru-RU", { month: "short" });
const weekdayFormatter = new Intl.DateTimeFormat("ru-RU", { weekday: "short" });

function formatDatePart(value: string, part: "day" | "month" | "weekday") {
  const date = new Date(value);

  if (part === "day") {
    return date.getDate();
  }

  if (part === "month") {
    return monthFormatter.format(date).replace(".", "").toUpperCase().slice(0, 3);
  }

  return weekdayFormatter.format(date).replace(".", "").toUpperCase();
}

function formatTimeRange(timeFrom: string, timeTo: string) {
  const from = new Date(timeFrom);
  const to = new Date(timeTo);
  const weekday = weekdayFormatter.format(from).replace(".", "").toUpperCase();
  const fromTime = from.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });
  const toTime = to.toLocaleTimeString("ru-RU", {
    hour: "2-digit",
    minute: "2-digit",
  });

  return `${weekday}, ${fromTime}-${toTime}`;
}

function getStartMinutes(timeFrom?: string) {
  if (!timeFrom) {
    return null;
  }

  const date = new Date(timeFrom);

  return date.getHours() * 60 + date.getMinutes();
}

function getInitials(firstName?: string, lastName?: string) {
  const first = firstName?.trim()[0] ?? "";
  const last = lastName?.trim()[0] ?? "";
  const initials = `${first}${last}`.toUpperCase();

  return initials || "PH";
}

function getColor(seed: string) {
  const colors = ["#7353d9", "#e05a9a", "#2563eb", "#059669", "#d97706"];
  const index = seed
    .split("")
    .reduce((sum, char) => sum + char.charCodeAt(0), 0) % colors.length;

  return colors[index];
}

function mapExerciseToTraining(exercise: ApiExercise): Training {
  const trainer = exercise.trainers[0];
  const trainerName = trainer
    ? `${trainer.firstName} ${trainer.lastName}`.trim()
    : "Исполнитель не указан";
  const dateKey = exercise.timeFrom.slice(0, 10);

  return {
    id: exercise.id,
    capacity: exercise.maxClientsCount,
    dateDay: formatDatePart(exercise.timeFrom, "day") as number,
    dateKey,
    dateMonth: formatDatePart(exercise.timeFrom, "month") as string,
    dateWeekday: formatDatePart(exercise.timeFrom, "weekday") as string,
    directionId: String(exercise.direction.id),
    filled: exercise.clientsCount,
    inWaitlist: exercise.inWaitlist,
    instructor: {
      color: getColor(trainer?.id ?? exercise.id),
      id: trainer?.id,
      initials: getInitials(trainer?.firstName, trainer?.lastName),
      name: trainerName,
      photo: trainer?.photo ?? null,
      station: exercise.studio.name,
    },
    level: exercise.room?.name ?? exercise.type.name,
    price: "бесплатно",
    station: exercise.studio.name,
    stationId: exercise.studio.id,
    time: formatTimeRange(exercise.timeFrom, exercise.timeTo),
    timeFrom: exercise.timeFrom,
    title: exercise.direction.name,
    trainerIds: exercise.trainers.map((item) => item.id),
    type: "Первая пробная",
    waitlist: exercise.inWaitlist ? 1 : 0,
  };
}

function getQueryState() {
  const params = new URLSearchParams(window.location.search);
  const state: {
    selectedDate?: string;
    selectedStation?: string;
    selectedTime?: string;
    selectedTrainers?: string[];
  } = {};
  const selectedDate = params.get("4lGIgL_date") ?? getTodayDateKey();
  const selectedStation = params.get("4lGIgL_studioId");
  const selectedTime = params.get("4lGIgL_time");
  const selectedTrainers = params.getAll("4lGIgL_trainers");

  state.selectedDate = selectedDate;

  if (selectedStation) {
    state.selectedStation = selectedStation;
  }

  if (selectedTime) {
    state.selectedTime = selectedTime;
  }

  if (selectedTrainers.length > 0) {
    state.selectedTrainers = selectedTrainers;
  }

  return state;
}

function syncQuery({
  selectedDate,
  selectedStation,
  selectedTime,
  selectedTrainers,
}: {
  selectedDate: string;
  selectedStation: string;
  selectedTime: string;
  selectedTrainers: string[];
}) {
  const url = new URL(window.location.href);

  url.searchParams.set("4lGIgL_date", selectedDate);
  url.searchParams.delete("4lGIgL_studioId");
  url.searchParams.delete("4lGIgL_trainers");
  url.searchParams.delete("4lGIgL_time");

  if (selectedStation !== ALL_STATIONS) {
    url.searchParams.set("4lGIgL_studioId", selectedStation);
  }

  selectedTrainers.forEach((selectedTrainer) => {
    url.searchParams.append("4lGIgL_trainers", selectedTrainer);
  });

  if (selectedTime !== ANY_TIME) {
    url.searchParams.set("4lGIgL_time", selectedTime);
  }

  window.history.replaceState(null, "", url);
}

export function TrainingSchedule() {
  const observerRef = useRef<IntersectionObserver | null>(null);
  const didHydrateRef = useRef(false);
  const skipInitialSyncRef = useRef(true);
  const [isReady, setIsReady] = useState(false);
  const [knownStations, setKnownStations] = useState<Map<string, string>>(
    () => new Map(initialKnownStations),
  );
  const [knownTrainers, setKnownTrainers] = useState<Map<string, string>>(
    () => new Map(initialKnownTrainers),
  );
  const [trainings, setTrainings] = useState<Training[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [refreshKey, setRefreshKey] = useState(0);
  const {
    hydrateFromUrl,
    loadMore,
    selectedDate,
    selectedStation,
    selectedTime,
    selectedTrainers,
    setSelectedDate,
    setSelectedStation,
    setSelectedTime,
    setSelectedTrainers,
    visibleCount,
  } = useScheduleStore();

  useEffect(() => {
    hydrateFromUrl(getQueryState());
    didHydrateRef.current = true;
  }, [hydrateFromUrl]);

  useEffect(() => {
    const controller = new AbortController();

    setIsLoading(true);
    setError("");

    fetch(`${EXERCISES_API_BASE}?date=${selectedDate}`, {
      signal: controller.signal,
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error("Failed to load exercises");
        }

        return response.json() as Promise<ApiExercise[]>;
      })
      .then((exercises) => {
        const nextTrainings = exercises
          .filter((exercise) => exercise.direction.id === FIRST_TRIAL_DIRECTION_ID)
          .map(mapExerciseToTraining);

        setKnownStations((currentStations) => {
          const nextStations = new Map(currentStations);

          nextTrainings.forEach((training) => {
            if (training.stationId) {
              nextStations.set(training.stationId, training.station);
            }
          });

          return nextStations;
        });
        setKnownTrainers((currentTrainers) => {
          const nextTrainers = new Map(currentTrainers);

          nextTrainings.forEach((training) => {
            (training.trainerIds ?? []).forEach((trainerId) => {
              nextTrainers.set(trainerId, training.instructor.name);
            });
          });

          return nextTrainers;
        });
        setTrainings(nextTrainings);
      })
      .catch((nextError: unknown) => {
        if (nextError instanceof DOMException && nextError.name === "AbortError") {
          return;
        }

        setError("Не удалось загрузить тренировки");
        setTrainings([]);
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setIsLoading(false);
          setIsReady(true);
        }
      });

    return () => controller.abort();
  }, [selectedDate, refreshKey]);

  useEffect(() => {
    if (!didHydrateRef.current) {
      return;
    }

    if (skipInitialSyncRef.current) {
      skipInitialSyncRef.current = false;
      return;
    }

    syncQuery({
      selectedDate,
      selectedStation,
      selectedTime,
      selectedTrainers,
    });
  }, [selectedDate, selectedStation, selectedTime, selectedTrainers]);

  useEffect(() => {
    if (window.parent === window) {
      return;
    }

    document.documentElement.classList.add("is-embedded");

    const postHeight = () => {
      window.parent.postMessage(
        {
          height: document.documentElement.scrollHeight,
          type: "padlhub-widget-height",
        },
        "*",
      );
    };
    const resizeObserver = new ResizeObserver(postHeight);

    resizeObserver.observe(document.body);
    postHeight();

    return () => {
      resizeObserver.disconnect();
      document.documentElement.classList.remove("is-embedded");
    };
  }, []);

  const stations = useMemo<FilterOption[]>(
    () => [
      { label: "Все станции", value: ALL_STATIONS },
      ...Array.from(
        knownStations,
        ([value, label]) => ({
          label,
          value,
        }),
      ).sort((first, second) => first.label.localeCompare(second.label, "ru")),
    ],
    [knownStations],
  );

  const trainers = useMemo<FilterOption[]>(
    () => [
      { label: "Все исполнители", value: ALL_TRAINERS },
      ...Array.from(
        knownTrainers,
        ([value, label]) => ({
          label,
          value,
        }),
      ).sort((first, second) => first.label.localeCompare(second.label, "ru")),
    ],
    [knownTrainers],
  );

  const filteredTrainings = useMemo(
    () =>
      trainings.filter((training) => {
        const stationMatch =
          selectedStation === ALL_STATIONS ||
          training.stationId === selectedStation;
        const trainerMatch =
          selectedTrainers.length === 0 ||
          selectedTrainers.some((selectedTrainer) =>
            (training.trainerIds ?? []).includes(selectedTrainer),
          );
        const startMinutes = getStartMinutes(training.timeFrom);
        const timeMatch =
          selectedTime === ANY_TIME ||
          startMinutes === null ||
          (selectedTime === "UNTIL_1645" && startMinutes < 16 * 60 + 45) ||
          (selectedTime === "AFTER_1645" && startMinutes >= 16 * 60 + 45);

        return stationMatch && trainerMatch && timeMatch;
      }),
    [selectedStation, selectedTime, selectedTrainers, trainings],
  );

  const visibleTrainings = filteredTrainings.slice(0, visibleCount);
  const hasMore = visibleCount < filteredTrainings.length;
  const penultimateIndex = hasMore ? Math.max(visibleTrainings.length - 2, 0) : -1;
  const hasActiveFilters =
    selectedStation !== ALL_STATIONS ||
    selectedTime !== ANY_TIME ||
    selectedTrainers.length > 0;

  const observePenultimate = useCallback(
    (node: HTMLDivElement | null) => {
      observerRef.current?.disconnect();

      if (!node || !hasMore) {
        return;
      }

      observerRef.current = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            loadMore();
          }
        },
        { rootMargin: "120px 0px" },
      );
      observerRef.current.observe(node);
    },
    [hasMore, loadMore],
  );

  const resetFilters = useCallback(() => {
    setSelectedStation(ALL_STATIONS);
    setSelectedTime(ANY_TIME);
    setSelectedTrainers([]);
  }, [setSelectedStation, setSelectedTime, setSelectedTrainers]);

  return (
    <main className={styles.page}>
      <div className={styles.shell}>
        <div className={styles.stage}>
          {!isReady ? (
            <div className={styles.loader} aria-label="Загрузка">
              <div className={styles.spinner} />
            </div>
          ) : null}

          <div
            className={`${styles.content} ${
              isReady ? styles.contentReady : ""
            }`}
          >
            <header className={styles.header}>
              <button className={styles.back} type="button">
                ← Назад
              </button>
              <h1 className={styles.title}>Первая пробная тренировка</h1>
            </header>

            <DateStrip
              dates={dates}
              onSelect={setSelectedDate}
              selectedDate={selectedDate}
            />

            <Filters
              isRefreshing={isLoading}
              onRefresh={() => setRefreshKey((current) => current + 1)}
              onReset={resetFilters}
              onStationChange={setSelectedStation}
              onTimeChange={setSelectedTime}
              onTrainersChange={setSelectedTrainers}
              selectedStation={selectedStation}
              selectedTime={selectedTime}
              selectedTrainers={selectedTrainers}
              stations={stations}
              timeOptions={timeOptions}
              trainers={trainers}
            />

            <section className={styles.list}>
              {isLoading ? <div className={styles.empty}>Загрузка...</div> : null}
              {error ? <div className={styles.empty}>{error}</div> : null}
              {!isLoading && !error && visibleTrainings.length === 0 ? (
                <div className={styles.empty}>
                  <div>Ничего не нашлось</div>
                  {hasActiveFilters ? (
                    <button
                      className={styles.emptyAction}
                      onClick={resetFilters}
                      type="button"
                    >
                      Сбросить фильтр
                    </button>
                  ) : null}
                </div>
              ) : null}
              {!isLoading && !error
                ? visibleTrainings.map((training, index) => (
                    <div
                      key={training.id}
                      ref={
                        index === penultimateIndex ? observePenultimate : undefined
                      }
                    >
                      <TrainingCard training={training} />
                    </div>
                  ))
                : null}
            </section>
          </div>
        </div>
      </div>
    </main>
  );
}
