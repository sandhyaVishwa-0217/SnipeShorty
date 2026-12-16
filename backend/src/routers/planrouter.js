import express from "express";
import { getPlans } from "../controller/plancontroller.js";

const planRouter = express.Router();

planRouter.route("/").get(getPlans);

export default planRouter;