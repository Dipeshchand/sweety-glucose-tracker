
const prisma = require("../config/prisma");
const { createReadingSchema } = require("../validators/reading.validator");

// Create a new glucose reading
const createReading = async (req, res) => {
  try {
    const validation = createReadingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const { readingDate, timeSlot, value } = validation.data;
    const userId = req.user.userId;
    const date = new Date(`${readingDate}T00:00:00.000Z`);

    const existingReading = await prisma.reading.findUnique({
      where: {
        userId_readingDate_timeSlot: {
          userId,
          readingDate: date,
          timeSlot,
        },
      },
    });

    if (existingReading) {
      const slotName = timeSlot.toLowerCase().replaceAll("_", " ");

      return res.status(409).json({
        success: false,
        message: `You already have a ${slotName} reading for this date.`,
      });
    }

    const dailyReadingCount = await prisma.reading.count({
      where: { userId, readingDate: date },
    });

    if (dailyReadingCount >= 4) {
      return res.status(400).json({
        success: false,
        message: "You can add only 4 readings per day.",
      });
    }

    const reading = await prisma.reading.create({
      data: {
        userId,
        readingDate: date,
        timeSlot,
        value,
      },
    });

    return res.status(201).json({
      success: true,
      message: "Glucose reading added successfully",
      reading,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot and date.",
      });
    }

    console.error("Create reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Get readings for logged-in user with pagination
const getReadings = async (req, res) => {
  try {
    const userId = req.user.userId;

    // Get pagination values from query parameters
    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    // Calculate how many records to skip
    const skip = (page - 1) * limit;

    // Fetch readings and total count together
    const [readings, totalReadings] = await Promise.all([
      prisma.reading.findMany({
        where: { userId },
        orderBy: [
          { readingDate: "desc" },
          { createdAt: "desc" },
        ],
        skip,
        take: limit,
      }),

      prisma.reading.count({
        where: { userId },
      }),
    ]);

    const totalPages = Math.ceil(totalReadings / limit);

    return res.status(200).json({
      success: true,
      pagination: {
        currentPage: page,
        limit,
        totalReadings,
        totalPages,
        hasNextPage: page < totalPages,
        hasPreviousPage: page > 1,
      },
      readings,
    });
  } catch (error) {
    console.error("Get readings error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Update an existing reading
const updateReading = async (req, res) => {
  try {
    const validation = createReadingSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: validation.error.issues.map((issue) => ({
          field: issue.path.join("."),
          message: issue.message,
        })),
      });
    }

    const { readingDate, timeSlot, value } = validation.data;
    const userId = req.user.userId;
    const readingId = req.params.id;

    const existingReading = await prisma.reading.findFirst({
      where: { id: readingId, userId },
    });

    if (!existingReading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found",
      });
    }

    const updatedReading = await prisma.reading.update({
      where: { id: readingId },
      data: {
        readingDate: new Date(`${readingDate}T00:00:00.000Z`),
        timeSlot,
        value,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Reading updated successfully",
      reading: updatedReading,
    });
  } catch (error) {
    if (error.code === "P2002") {
      return res.status(409).json({
        success: false,
        message: "A reading already exists for this time slot and date.",
      });
    }

    console.error("Update reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Delete an existing reading
const deleteReading = async (req, res) => {
  try {
    const userId = req.user.userId;
    const readingId = req.params.id;

    const existingReading = await prisma.reading.findFirst({
      where: { id: readingId, userId },
    });

    if (!existingReading) {
      return res.status(404).json({
        success: false,
        message: "Reading not found",
      });
    }

    await prisma.reading.delete({
      where: { id: readingId },
    });

    return res.status(200).json({
      success: true,
      message: "Reading deleted successfully",
    });
  } catch (error) {
    console.error("Delete reading error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  createReading,
  getReadings,
  updateReading,
  deleteReading,
};