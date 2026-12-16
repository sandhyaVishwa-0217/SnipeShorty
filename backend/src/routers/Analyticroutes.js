import express from "express"
import { authmiddleware } from "../middlewares/authmiddleware.js"
import { getAnalyticsBreakdown, getAnalyticsDashboard, getAnalyticsGraphs } from "../controller/AnalyticController.js";

const AnalyticsRouter = express.Router()

AnalyticsRouter.route("/:shortcode/dashboard").get(authmiddleware, getAnalyticsDashboard);
AnalyticsRouter.route("/:shortcode/dashboard/graphs").get(authmiddleware,getAnalyticsGraphs);
AnalyticsRouter.route("/:shortcode/dashboard/breakdown").get(authmiddleware,getAnalyticsBreakdown)
export default AnalyticsRouter;