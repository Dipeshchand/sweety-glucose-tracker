
const prisma = require("../config/prisma");

// Validate date and return a UTC date object
const parseDate = (date) => {
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return null;
  }

  const parsedDate = new Date(`${date}T00:00:00.000Z`);

  if (
    Number.isNaN(parsedDate.getTime()) ||
    parsedDate.toISOString().slice(0, 10) !== date
  ) {
    return null;
  }

  return parsedDate;
};

// Calculate report statistics
const calculateStatistics = (readings) => {
  const values = readings.map((reading) => reading.value);

  if (values.length === 0) {
    return {
      count: 0,
      highest: null,
      lowest: null,
      average: null,
    };
  }

  const total = values.reduce((sum, value) => sum + value, 0);

  return {
    count: values.length,
    highest: Math.max(...values),
    lowest: Math.min(...values),
    average: Number((total / values.length).toFixed(1)),
  };
};

// Daily report
const getDailyReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { date } = req.query;
    const selectedDate = parseDate(date);

    if (!selectedDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date (YYYY-MM-DD).",
      });
    }

    const readings = await prisma.reading.findMany({
      where: {
        userId,
        readingDate: selectedDate,
      },
      orderBy: {
        timeSlot: "asc",
      },
    });

    const statistics = calculateStatistics(readings);

    return res.status(200).json({
      success: true,
      message:
        readings.length === 0
          ? "No glucose readings found for this date."
          : "Daily report generated successfully.",
      report: {
        date,
        ...statistics,
        readings,
      },
    });
  } catch (error) {
    console.error("Daily report error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Month-to-Date report
const getMonthToDateReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { date } = req.query;
    const selectedDate = parseDate(date);

    if (!selectedDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date (YYYY-MM-DD).",
      });
    }

    const startDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth(),
        1
      )
    );

    const readings = await prisma.reading.findMany({
      where: {
        userId,
        readingDate: {
          gte: startDate,
          lte: selectedDate,
        },
      },
      orderBy: {
        readingDate: "asc",
      },
    });

    const statistics = calculateStatistics(readings);

    return res.status(200).json({
      success: true,
      message:
        readings.length === 0
          ? "No glucose readings found for this period."
          : "Month-to-date report generated successfully.",
      report: {
        type: "Month-to-Date",
        startDate: startDate.toISOString().slice(0, 10),
        endDate: date,
        ...statistics,
        readings,
      },
    });
  } catch (error) {
    console.error("Month-to-date report error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

// Previous Month report
const getPreviousMonthReport = async (req, res) => {
  try {
    const userId = req.user.userId;
    const { date } = req.query;
    const selectedDate = parseDate(date);

    if (!selectedDate) {
      return res.status(400).json({
        success: false,
        message: "Please provide a valid date (YYYY-MM-DD).",
      });
    }

    const startDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth() - 1,
        1
      )
    );

    const endDate = new Date(
      Date.UTC(
        selectedDate.getUTCFullYear(),
        selectedDate.getUTCMonth(),
        0
      )
    );

    const readings = await prisma.reading.findMany({
      where: {
        userId,
        readingDate: {
          gte: startDate,
          lte: endDate,
        },
      },
      orderBy: {
        readingDate: "asc",
      },
    });

    const statistics = calculateStatistics(readings);

    return res.status(200).json({
      success: true,
      message:
        readings.length === 0
          ? "No glucose readings found for this period."
          : "Previous month report generated successfully.",
      report: {
        type: "Previous Month",
        startDate: startDate.toISOString().slice(0, 10),
        endDate: endDate.toISOString().slice(0, 10),
        ...statistics,
        readings,
      },
    });
  } catch (error) {
    console.error("Previous month report error:", error);

    return res.status(500).json({
      success: false,
      message: "Internal server error",
    });
  }
};

module.exports = {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
};
