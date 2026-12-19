
const { z } = require("zod");

const timeSlots = [
  "MORNING",
  "AFTER_BREAKFAST",
  "AFTER_LUNCH",
  "AFTER_DINNER",
];

const createReadingSchema = z.object({
  readingDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, "Please provide a valid date.")
    .refine((date) => {
      const parsedDate = new Date(`${date}T00:00:00.000Z`);

      return (
        !Number.isNaN(parsedDate.getTime()) &&
        parsedDate.toISOString().slice(0, 10) === date
      );
    }, "Please provide a valid date.")
    .refine((date) => {
      const today = new Date().toISOString().slice(0, 10);
      return date <= today;
    }, "Date cannot be in the future."),

  timeSlot: z.enum(timeSlots, {
    error: "Please select a valid time slot.",
  }),

  value: z
    .number({
      error: "Please enter a glucose value.",
    })
    .int("Value must be between 40 and 600 mg/dl.")
    .min(40, "Value must be between 40 and 600 mg/dl.")
    .max(600, "Value must be between 40 and 600 mg/dl."),
});

module.exports = {
  createReadingSchema,
  updateReadingSchema: createReadingSchema,
};
