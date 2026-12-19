
import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";
import { fetchReadings } from "../features/readings/readingSlice";

import {
  Activity,
  Droplets,
  TrendingUp,
  TrendingDown,
  Plus,
  ArrowUpRight,
  CalendarDays,
} from "lucide-react";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

const slotLabels = {
  MORNING: "Morning (Fasting)",
  AFTER_BREAKFAST: "After Breakfast",
  AFTER_LUNCH: "After Lunch",
  AFTER_DINNER: "After Dinner",
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, loading, error } = useSelector(
    (state) => state.readings
  );

  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchReadings());
  }, [dispatch]);

  const today = getToday();

  const todayReadings = items
    .filter(
      (reading) => reading.readingDate.slice(0, 10) === today
    )
    .sort((a, b) => {
      const order = [
        "MORNING",
        "AFTER_BREAKFAST",
        "AFTER_LUNCH",
        "AFTER_DINNER",
      ];

      return order.indexOf(a.timeSlot) - order.indexOf(b.timeSlot);
    });

  const values = todayReadings.map((reading) => reading.value);

  const average =
    values.length > 0
      ? (
          values.reduce((total, value) => total + value, 0) /
          values.length
        ).toFixed(1)
      : "--";

  const highest =
    values.length > 0 ? Math.max(...values) : "--";

  const lowest =
    values.length > 0 ? Math.min(...values) : "--";

  const stats = [
    {
      title: "Average Glucose",
      value: average,
      unit: "mg/dL",
      icon: Activity,
    },
    {
      title: "Highest Reading",
      value: highest,
      unit: "mg/dL",
      icon: TrendingUp,
    },
    {
      title: "Lowest Reading",
      value: lowest,
      unit: "mg/dL",
      icon: TrendingDown,
    },
    {
      title: "Total Readings",
      value: todayReadings.length,
      unit: "readings",
      icon: Droplets,
    },
  ];

  const formattedDate = new Date(
    `${today}T00:00:00`
  ).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16 xl:px-20">

      {/* Welcome section */}
      <section className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div>
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
            Your personal health space
          </p>

          <h1 className="text-4xl font-bold tracking-tight text-[#171717] sm:text-5xl">
            Health Overview<span className="text-blue-600">.</span>
          </h1>

          <p className="mt-4 max-w-xl text-base leading-7 text-slate-500">
            Welcome back, {user?.name || "User"}. Keep track of your
            glucose readings and understand your daily activity.
          </p>
        </div>

        <button
          onClick={() => navigate("/readings")}
          className="flex w-fit items-center gap-3 rounded-full bg-[#171717] px-6 py-3.5 text-sm font-medium text-white transition hover:bg-gray-700"
        >
          <Plus size={17} />
          Add New Reading
        </button>
      </section>

      {/* Today's summary */}
      <section className="mb-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Today's Summary
            </h2>
            <p className="mt-2 text-sm text-slate-500">
              Your glucose statistics at a glance.
            </p>
          </div>

          <div className="flex items-center gap-2 text-sm text-slate-400">
            <CalendarDays size={16} />
            {formattedDate}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {stats.map(({ title, value, unit, icon: Icon }) => (
            <div
              key={title}
              className="rounded-2xl border border-slate-200/80 bg-white p-7 transition duration-300 hover:-translate-y-1 hover:shadow-lg hover:shadow-slate-200/50"
            >
              <div className="mb-8 flex items-center justify-between">
                <p className="text-sm font-medium text-slate-500">
                  {title}
                </p>

                <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                  <Icon size={19} />
                </div>
              </div>

              <div className="flex items-baseline gap-2">
                <span className="text-4xl font-semibold tracking-tight text-[#171717]">
                  {value}
                </span>
                <span className="text-xs text-slate-400">
                  {unit}
                </span>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                Based on today's readings
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Recent readings */}
      <section>
        <div className="mb-7 flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-blue-600">
              Activity
            </p>

            <h2 className="text-2xl font-semibold tracking-tight">
              Today's Readings<span className="text-blue-600">.</span>
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              Your recorded glucose measurements.
            </p>
          </div>

          <button
            onClick={() => navigate("/readings")}
            className="flex items-center gap-2 text-sm font-medium text-slate-600 transition hover:text-blue-600"
          >
            Manage readings
            <ArrowUpRight size={16} />
          </button>
        </div>

        {loading ? (
          <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
            Loading your readings...
          </div>
        ) : error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-600">
            {error}
            <button
              onClick={() => dispatch(fetchReadings())}
              className="ml-3 font-semibold underline"
            >
              Retry
            </button>
          </div>
        ) : todayReadings.length === 0 ? (
          <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center">
            <Droplets size={32} className="mx-auto text-blue-500" />

            <h3 className="mt-4 text-lg font-semibold">
              No readings recorded today
            </h3>

            <p className="mt-2 text-sm text-slate-500">
              Add your first glucose reading to see your daily summary.
            </p>

            <button
              onClick={() => navigate("/readings")}
              className="mt-6 rounded-full bg-[#171717] px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-600"
            >
              Add a reading
            </button>
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[550px] text-left">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    <th className="px-7 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Time Slot
                    </th>

                    <th className="px-7 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Glucose Level
                    </th>

                    <th className="px-7 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Date
                    </th>
                  </tr>
                </thead>

                <tbody>
                  {todayReadings.map((reading) => (
                    <tr
                      key={reading.id}
                      className="border-b border-slate-100 last:border-0 transition hover:bg-slate-50/60"
                    >
                      <td className="px-7 py-6 text-sm font-medium text-slate-700">
                        {slotLabels[reading.timeSlot] || reading.timeSlot}
                      </td>

                      <td className="px-7 py-6 text-sm font-semibold text-[#171717]">
                        {reading.value}{" "}
                        <span className="font-normal text-slate-400">
                          mg/dL
                        </span>
                      </td>

                      <td className="px-7 py-6 text-sm text-slate-500">
                        {formattedDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </section>

      <footer className="mt-16 border-t border-slate-200 py-8 text-center text-xs text-slate-400">
        © 2026 Sweety. All rights reserved.
      </footer>
    </main>
  );
}
