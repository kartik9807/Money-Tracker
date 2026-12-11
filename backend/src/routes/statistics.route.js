import express from "express";
import {isLogedIn} from "../middlewares/auth.middleware.js";
import {getStatistics,getCalendarStats} from "../controllers/statistics.controller.js" 

const router = express.Router();

router.route('/getStatistics').get(isLogedIn,getStatistics)
router.route('/getCalendarStats').get(isLogedIn,getCalendarStats)

export default router