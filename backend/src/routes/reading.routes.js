
const express = require("express");

const { createReading, getReadings,updateReading, deleteReading }
 = require("../controllers/reading.controller");
const authenticateUser = require("../middleware/auth.middleware");

const router = express.Router();

router.use(authenticateUser);


router.post("/", createReading);
router.get("/", getReadings);
router.put("/:id", updateReading);
router.delete("/:id", deleteReading);

module.exports = router;
