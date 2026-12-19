
import { useEffect, useState } from "react";
import {
  CalendarDays,
  TrendingUp,
  TrendingDown,
  Activity,
  Droplets,
  FileBarChart,
} from "lucide-react";

import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

import {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} from "../services/reportService";

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const reportTypes = [
  { value: "daily", label: "Daily Report" },
  { value: "monthToDate", label: "Month to Date" },
  { value: "previousMonth", label: "Previous Month" },
];

const timeSlotLabels = {
  MORNING: "Morning (Fasting)",
  AFTER_BREAKFAST: "After Breakfast",
  AFTER_LUNCH: "After Lunch",
  AFTER_DINNER: "After Dinner",
};

const formatDate = (dateString) => {
  if (!dateString) return "Date unavailable";

  const datePart =
    dateString instanceof Date
      ? dateString.toISOString().slice(0, 10)
      : String(dateString).slice(0, 10);

  const [year, month, day] = datePart.split("-");

  if (!year || !month || !day) {
    return "Date unavailable";
  }

  return new Date(
    Number(year),
    Number(month) - 1,
    Number(day)
  ).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

export default function Reports() {
  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getToday());
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    loadReport();
  }, [reportType, selectedDate]);

  const loadReport = async () => {
    setLoading(true);
    setError("");
    setReport(null);

    try {
      let response;

      if (reportType === "daily") {
        response = await getDailyReport(selectedDate);
      } else if (reportType === "monthToDate") {
        response = await getMonthToDateReport(selectedDate);
      } else {
        response = await getPreviousMonthReport(selectedDate);
      }

      setReport(response.report);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          "Unable to load report. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const readings = Array.isArray(report?.readings)
    ? report.readings
    : [];

  const chartData = [...readings]
    .filter((reading) => reading.readingDate && Number.isFinite(Number(reading.value)))
    .sort(
      (a, b) =>
        new Date(a.readingDate).getTime() -
        new Date(b.readingDate).getTime()
    )
    .map((reading) => ({
      label: `${formatDate(reading.readingDate)} - ${
        timeSlotLabels[reading.timeSlot] || reading.timeSlot
      }`,
      value: Number(reading.value),
    }));

  const statistics = [
    {
      label: "Total Readings",
      value: report?.count ?? 0,
      icon: Activity,
      suffix: "",
    },
    {
      label: "Highest Reading",
      value: report?.highest ?? "—",
      icon: TrendingUp,
      suffix: report?.highest != null ? "mg/dL" : "",
    },
    {
      label: "Lowest Reading",
      value: report?.lowest ?? "—",
      icon: TrendingDown,
      suffix: report?.lowest != null ? "mg/dL" : "",
    },
    {
      label: "Average Reading",
      value: report?.average ?? "—",
      icon: Droplets,
      suffix: report?.average != null ? "mg/dL" : "",
    },
  ];

  const reportPeriod =
    reportType === "daily"
      ? formatDate(report?.date || selectedDate)
      : `${formatDate(report?.startDate || selectedDate)} – ${formatDate(
          report?.endDate || selectedDate
        )}`;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16 xl:px-20">

      {/* PAGE HEADING */}
      <div className="mb-10">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          Health insights
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-[#171717] sm:text-5xl">
          Reports<span className="text-blue-600">.</span>
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-500">
          Understand your glucose history through daily and monthly reports.
        </p>
      </div>

      {/* REPORT FILTERS */}
      <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <FileBarChart size={22} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-900">
              Select Report
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Choose a reporting period and date.
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Report Type
            </label>

            <select
              value={reportType}
              onChange={(e) => setReportType(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
            >
              {reportTypes.map((type) => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Select Date
            </label>

            <div className="relative">
              <CalendarDays
                size={18}
                className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
              />

              <input
                type="date"
                value={selectedDate}
                max={getToday()}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-white py-3.5 pl-11 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-4 focus:ring-blue-50"
              />
            </div>
          </div>
        </div>
      </section>

      {/* REPORT CONTENT */}
      {loading ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center text-sm text-slate-500">
          Generating your report...
        </div>
      ) : error ? (
        <div className="rounded-xl bg-red-50 p-5 text-sm text-red-600">
          {error}
        </div>
      ) : report ? (
        <>
          {/* REPORT PERIOD */}
          <div className="mb-7">
            <p className="text-xs font-semibold uppercase tracking-[0.15em] text-blue-600">
              {reportTypes.find((type) => type.value === reportType)?.label}
            </p>

            <h2 className="mt-2 text-xl font-bold text-slate-900">
              {reportPeriod}
            </h2>
          </div>

          {/* STATISTICS CARDS */}
          <div className="mb-10 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((stat) => {
              const Icon = stat.icon;

              return (
                <div
                  key={stat.label}
                  className="rounded-2xl border border-slate-200 bg-white p-6"
                >
                  <div className="mb-5 flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                      {stat.label}
                    </p>

                    <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
                      <Icon size={19} />
                    </div>
                  </div>

                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-bold tracking-tight text-[#171717]">
                      {stat.value}
                    </span>

                    {stat.suffix && (
                      <span className="text-xs text-slate-400">
                        {stat.suffix}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* GLUCOSE TREND CHART */}
          <section className="mb-10 rounded-2xl border border-slate-200 bg-white p-6 sm:p-8">
            <div className="mb-7">
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.15em] text-blue-600">
                Analytics
              </p>

              <h2 className="text-2xl font-bold tracking-tight text-[#171717]">
                Glucose Trend<span className="text-blue-600">.</span>
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Your glucose readings during the selected reporting period.
              </p>
            </div>

            {chartData.length === 0 ? (
              <div className="py-10 text-center text-sm text-slate-500">
                No readings available to display in the chart.
              </div>
            ) : (
              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={chartData}
                    margin={{
                      top: 10,
                      right: 20,
                      left: 10,
                      bottom: 65,
                    }}
                  >
                    <CartesianGrid
                      strokeDasharray="3 3"
                      vertical={false}
                      stroke="#e2e8f0"
                    />

                    <XAxis
                      dataKey="label"
                      angle={-35}
                      textAnchor="end"
                      interval="preserveStartEnd"
                      height={85}
                      tick={{ fontSize: 10, fill: "#64748b" }}
                    />

                    <YAxis
                      domain={["dataMin - 20", "dataMax + 20"]}
                      tick={{ fontSize: 12, fill: "#64748b" }}
                      label={{
                        value: "mg/dL",
                        angle: -90,
                        position: "insideLeft",
                        style: {
                          fill: "#64748b",
                          fontSize: 12,
                        },
                      }}
                    />

                    <Tooltip
                      formatter={(value) => [
                        `${value} mg/dL`,
                        "Glucose",
                      ]}
                      contentStyle={{
                        borderRadius: "12px",
                        border: "1px solid #e2e8f0",
                        fontSize: "12px",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="value"
                      name="Glucose"
                      stroke="#2563eb"
                      strokeWidth={3}
                      dot={{ r: 5, fill: "#2563eb" }}
                      activeDot={{ r: 7 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>

          {/* READING DETAILS */}
          <section>
            <div className="mb-6">
              <h2 className="text-2xl font-bold tracking-tight text-[#171717]">
                Reading Details<span className="text-blue-600">.</span>
              </h2>

              <p className="mt-2 text-sm text-slate-500">
                Individual glucose measurements in this reporting period.
              </p>
            </div>

            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {readings.length === 0 ? (
                <div className="p-12 text-center">
                  <Droplets
                    className="mx-auto mb-4 text-blue-500"
                    size={32}
                  />

                  <h3 className="font-semibold text-slate-800">
                    No readings found
                  </h3>

                  <p className="mt-2 text-sm text-slate-500">
                    There are no glucose measurements for this period.
                    Try selecting another date or reporting period.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[600px] text-left">
                    <thead className="border-b border-slate-100 bg-slate-50">
                      <tr>
                        <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Date
                        </th>

                        <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Time Slot
                        </th>

                        <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                          Glucose Value
                        </th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-100">
                      {readings.map((reading) => (
                        <tr
                          key={reading.id}
                          className="hover:bg-slate-50"
                        >
                          <td className="px-6 py-5 text-sm text-slate-600">
                            {formatDate(reading.readingDate)}
                          </td>

                          <td className="px-6 py-5 text-sm font-medium text-slate-700">
                            {timeSlotLabels[reading.timeSlot] ||
                              reading.timeSlot}
                          </td>

                          <td className="px-6 py-5">
                            <span className="font-semibold text-[#171717]">
                              {reading.value}
                            </span>

                            <span className="ml-1 text-xs text-slate-400">
                              mg/dL
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </>
      ) : null}
    </main>
  );
}
