import { PLANS } from "../../config/plans.js";

export const getPlans = (req, res) => {
  return res.status(200).json({ success: true, plans: PLANS });
};