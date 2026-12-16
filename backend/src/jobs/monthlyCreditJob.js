import cron from "node-cron";
import { User } from "../models/user.js";
import { CREDIT_CONFIG } from "../../config/credit.js";

export const giveMonthlyFreeCredits = async () => {

  const currentMonth = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
  }).format(new Date());

  const result = await User.updateMany(
    {
      isEmailVerify: true,
      lastMonthlyCreditMonth: { $ne: currentMonth },
    },
    {
      $inc: {
        credits: CREDIT_CONFIG.MONTHLY_FREE_CREDITS,
      },
      $set: {
        lastMonthlyCreditMonth: currentMonth,
      },
    }
  );

  console.log(
    `Monthly credits added: ${result.modifiedCount} users for ${currentMonth}`
  );
};

export const startMonthlyCreditJob = () => {
  console.log("Monthly credit job registered");

  
cron.schedule(
  "0 0 1 * *",
  async () => {
    try {
      await giveMonthlyFreeCredits();
    } catch (error) {
      console.log("Monthly credit job error:", error);
    }
  },
  {
    timezone: "Asia/Kolkata",
  }
);
};
