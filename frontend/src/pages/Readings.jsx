
import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { useNavigate } from "react-router-dom";

import {
  addReading,
  fetchReadings,
  editReading,
  removeReading,
  clearReadingError,
} from "../features/readings/readingSlice";

import {
  ArrowLeft,
  Droplets,
  Save,
  Pencil,
  Trash2,
  X,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

const PAGE_SIZE = 10;

const timeSlots = [
  { value: "MORNING", label: "Morning (Fasting)" },
  { value: "AFTER_BREAKFAST", label: "After Breakfast" },
  { value: "AFTER_LUNCH", label: "After Lunch" },
  { value: "AFTER_DINNER", label: "After Dinner" },
];

const getToday = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const formatDate = (dateString) => {
  if (!dateString) return "Date unavailable";

  const [year, month, day] = dateString.slice(0, 10).split("-");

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

const getSlotLabel = (value) => {
  return (
    timeSlots.find((slot) => slot.value === value)?.label || value
  );
};

export default function Readings() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const { items, pagination, loading, error } = useSelector(
    (state) => state.readings
  );

  const [currentPage, setCurrentPage] = useState(1);
  const [form, setForm] = useState({
    readingDate: getToday(),
    timeSlot: "",
    value: "",
  });

  const [editingId, setEditingId] = useState(null);
  const [success, setSuccess] = useState("");
  const [validationError, setValidationError] = useState("");
  const [deletingId, setDeletingId] = useState(null);

  // Fetch readings whenever the page changes
  useEffect(() => {
    dispatch(
      fetchReadings({
        page: currentPage,
        limit: PAGE_SIZE,
      })
    );
  }, [dispatch, currentPage]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    setSuccess("");
    setValidationError("");
    dispatch(clearReadingError());
  };

  const resetForm = () => {
    setForm({
      readingDate: getToday(),
      timeSlot: "",
      value: "",
    });

    setEditingId(null);
    setValidationError("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    setSuccess("");
    setValidationError("");

    const numericValue = Number(form.value);

    if (!form.timeSlot) {
      setValidationError("Please select a time slot.");
      return;
    }

    if (form.value.trim() === "") {
      setValidationError("Please enter a glucose value.");
      return;
    }

    if (
      !Number.isInteger(numericValue) ||
      numericValue < 40 ||
      numericValue > 600
    ) {
      setValidationError(
        "Value must be between 40 and 600 mg/dl."
      );
      return;
    }

    if (form.readingDate > getToday()) {
      setValidationError("Date cannot be in the future.");
      return;
    }

    const readingData = {
      ...form,
      value: numericValue,
    };

    let result;

    if (editingId) {
      result = await dispatch(
        editReading({
          id: editingId,
          readingData,
        })
      );
    } else {
      result = await dispatch(addReading(readingData));
    }

    if (
      addReading.fulfilled.match(result) ||
      editReading.fulfilled.match(result)
    ) {
      const wasEditing = Boolean(editingId);

      setSuccess(
        wasEditing
          ? "Reading updated successfully!"
          : "Glucose reading saved successfully!"
      );

      resetForm();

      // Refresh page 1 after adding a new reading
      if (!wasEditing) {
        setCurrentPage(1);
        dispatch(
          fetchReadings({
            page: 1,
            limit: PAGE_SIZE,
          })
        );
      } else {
        // Refresh the current page after editing
        dispatch(
          fetchReadings({
            page: currentPage,
            limit: PAGE_SIZE,
          })
        );
      }
    }
  };

  const handleEdit = (reading) => {
    setEditingId(reading.id);

    setForm({
      readingDate: reading.readingDate.slice(0, 10),
      timeSlot: reading.timeSlot,
      value: String(reading.value),
    });

    setSuccess("");
    setValidationError("");
    dispatch(clearReadingError());

    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  const handleDelete = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this glucose reading?"
    );

    if (!confirmed) return;

    setSuccess("");
    setDeletingId(id);

    const result = await dispatch(removeReading(id));

    if (removeReading.fulfilled.match(result)) {
      setSuccess("Reading deleted successfully!");

      if (editingId === id) {
        resetForm();
      }

      // If the deleted record was the only record on this page,
      // move to the previous page when possible.
      if (items.length === 1 && currentPage > 1) {
        setCurrentPage((previousPage) => previousPage - 1);
      } else {
        dispatch(
          fetchReadings({
            page: currentPage,
            limit: PAGE_SIZE,
          })
        );
      }
    }

    setDeletingId(null);
  };

  const inputClass =
    "w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-50";

  const totalReadings = pagination?.totalReadings ?? 0;
  const totalPages = pagination?.totalPages ?? 0;

  return (
    <main className="mx-auto w-full max-w-[1440px] px-6 py-12 sm:px-10 lg:px-16 xl:px-20">
      <button
        onClick={() => navigate("/")}
        className="mb-10 flex items-center gap-2 text-sm text-slate-500 hover:text-blue-600"
      >
        <ArrowLeft size={17} />
        Back to dashboard
      </button>

      {/* PAGE HEADING */}
      <div className="mb-10">
        <p className="mb-4 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
          Daily health tracking
        </p>

        <h1 className="text-4xl font-bold tracking-tight text-[#171717] sm:text-5xl">
          Manage Readings<span className="text-blue-600">.</span>
        </h1>

        <p className="mt-4 text-sm leading-7 text-slate-500">
          Record, review, and manage your glucose measurement history.
        </p>
      </div>

      {/* ADD / EDIT FORM */}
      <section className="max-w-[750px]">
        <form
          onSubmit={handleSubmit}
          className="space-y-7 rounded-2xl border border-slate-200 bg-white p-6 sm:p-9"
        >
          <div className="flex items-center justify-between border-b border-slate-100 pb-6">
            <div className="flex items-center gap-3">
              <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
                <Droplets size={22} />
              </div>

              <div>
                <h2 className="font-semibold">
                  {editingId ? "Edit Glucose Reading" : "Add New Reading"}
                </h2>

                <p className="mt-1 text-xs text-slate-400">
                  All fields are required.
                </p>
              </div>
            </div>

            {editingId && (
              <button
                type="button"
                onClick={resetForm}
                className="flex items-center gap-1 text-sm text-slate-500 hover:text-red-500"
              >
                <X size={16} />
                Cancel
              </button>
            )}
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Reading Date
            </label>

            <input
              type="date"
              name="readingDate"
              value={form.readingDate}
              max={getToday()}
              onChange={handleChange}
              required
              className={inputClass}
            />
          </div>

          <div>
            <label className="mb-3 block text-sm font-medium text-slate-700">
              Select Time Slot
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              {timeSlots.map((slot) => (
                <button
                  type="button"
                  key={slot.value}
                  onClick={() => {
                    setForm({
                      ...form,
                      timeSlot: slot.value,
                    });

                    setValidationError("");
                    setSuccess("");
                    dispatch(clearReadingError());
                  }}
                  className={`rounded-xl border p-4 text-left text-sm transition ${
                    form.timeSlot === slot.value
                      ? "border-blue-500 bg-blue-50 font-semibold text-blue-700"
                      : "border-slate-200 text-slate-600 hover:border-blue-300"
                  }`}
                >
                  {slot.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Glucose Value (mg/dL)
            </label>

            <input
              type="number"
              name="value"
              value={form.value}
              onChange={handleChange}
              min="40"
              max="600"
              step="1"
              placeholder="Enter value (40–600)"
              required
              className={inputClass}
            />

            <p className="mt-2 text-xs text-slate-400">
              Enter a whole number between 40 and 600 mg/dL.
            </p>
          </div>

          {(validationError || error) && (
            <div
              role="alert"
              className="rounded-xl bg-red-50 p-4 text-sm text-red-600"
            >
              {validationError || error}
            </div>
          )}

          {success && (
            <div
              role="status"
              className="rounded-xl bg-green-50 p-4 text-sm text-green-700"
            >
              {success}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#171717] px-5 py-4 text-sm font-medium text-white transition hover:bg-blue-600 disabled:opacity-50"
          >
            <Save size={17} />

            {loading
              ? "Please wait..."
              : editingId
                ? "Update Reading"
                : "Save Reading"}
          </button>
        </form>
      </section>

      {/* READING HISTORY */}
      <section className="mt-16">
        <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-3 text-xs font-semibold uppercase tracking-[0.2em] text-blue-600">
              Activity
            </p>

            <h2 className="text-2xl font-bold tracking-tight text-[#171717]">
              Reading History<span className="text-blue-600">.</span>
            </h2>

            <p className="mt-2 text-sm text-slate-500">
              View and manage your recorded glucose measurements.
            </p>
          </div>

          <p className="text-sm text-slate-500">
            {totalReadings} {totalReadings === 1 ? "reading" : "readings"} recorded
          </p>
        </div>

        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
          {loading && items.length === 0 ? (
            <div className="p-10 text-center text-sm text-slate-500">
              Loading your readings...
            </div>
          ) : items.length === 0 ? (
            <div className="p-12 text-center">
              <Droplets className="mx-auto mb-4 text-blue-500" size={32} />

              <h3 className="font-semibold text-slate-800">
                No readings yet
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Your saved glucose readings will appear here.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[650px] text-left">
                <thead className="border-b border-slate-100 bg-slate-50">
                  <tr>
                    <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Date
                    </th>

                    <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Time Slot
                    </th>

                    <th className="px-6 py-5 text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Glucose Level
                    </th>

                    <th className="px-6 py-5 text-right text-xs font-semibold uppercase tracking-wider text-slate-400">
                      Actions
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {items.map((reading) => (
                    <tr
                      key={reading.id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-6 py-5 text-sm text-slate-600">
                        {formatDate(reading.readingDate)}
                      </td>

                      <td className="px-6 py-5 text-sm font-medium text-slate-700">
                        {getSlotLabel(reading.timeSlot)}
                      </td>

                      <td className="px-6 py-5">
                        <span className="font-semibold text-[#171717]">
                          {reading.value}
                        </span>

                        <span className="ml-1 text-xs text-slate-400">
                          mg/dL
                        </span>
                      </td>

                      <td className="px-6 py-5">
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => handleEdit(reading)}
                            title="Edit reading"
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600"
                          >
                            <Pencil size={16} />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(reading.id)}
                            disabled={deletingId === reading.id}
                            title="Delete reading"
                            className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* PAGINATION CONTROLS */}
        {totalPages > 1 && (
          <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
            <p className="text-sm text-slate-500">
              Page {pagination?.currentPage ?? currentPage} of {totalPages}
            </p>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setCurrentPage((page) => page - 1)}
                disabled={!pagination?.hasPreviousPage || loading}
                className="flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={17} />
                Previous
              </button>

              <button
                type="button"
                onClick={() => setCurrentPage((page) => page + 1)}
                disabled={!pagination?.hasNextPage || loading}
                className="flex items-center gap-2 rounded-xl bg-[#171717] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={17} />
              </button>
            </div>
          </div>
        )}
      </section>
    </main>
  );
}
