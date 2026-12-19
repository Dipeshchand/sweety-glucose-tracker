
const express = require("express");

const {
  getDailyReport,
  getMonthToDateReport,
  getPreviousMonthReport,
} = require("../controllers/report.controller");

const authenticateUser = require("../middleware/auth.middleware");

const router = express.Router();


router.use(authenticateUser);

router.get("/daily", getDailyReport);
router.get("/month-to-date", getMonthToDateReport);
router.get("/previous-month", getPreviousMonthReport);

module.exports = router;
