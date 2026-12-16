import cron from "node-cron";
import mongoose from "mongoose";
import { Gift } from "../models/gift.js";
import { User } from "../models/user.js";

export const expireDueGifts = async (extraFilter = {}) => {
  const ids = await Gift.find({
    status: "pending",
    expiresAt: { $lte: new Date() },
    ...extraFilter,
  }).distinct("_id");
  console.log("due gifts:", ids.length);
  for (const id of ids) {
    try {
      await expireOneGift(id);
      console.log("expired gift", id.toString());
    } catch (error) {
      console.log("expire failed", id.toString(), error.message);
    }
  }
};


export const expireOneGift = async (giftId) => {
  const session = await mongoose.startSession();

  try {
    await session.withTransaction(async () => {
      const expiredGift = await Gift.findOneAndUpdate(
        {
          _id: giftId,
          status: "pending",
          expiresAt: { $lte: new Date() },
        },
        {
          $set: { status: "expired" },
        },
        {
          new: true,
          session,
        },
      );

      if (!expiredGift) {
        return;
      }

      const updatedSender = await User.findByIdAndUpdate(
        expiredGift.senderId,
        {
          $inc: { giftPoints: expiredGift.giftPoints },
        },
        {
          new: true,
          session,
        },
      );

      if (!updatedSender) {
        throw new Error("Gift sender not found");
      }

      console.log("Gift points refunded:", expiredGift.giftPoints);
      console.log("Sender balance:", updatedSender.giftPoints);
    });
  } finally {
    await session.endSession();
  }
};


export const startGiftExpiryJob = () => {
  console.log("gift expiry job registered");
  cron.schedule("*/1 * * * *", async () => { 
    console.log("gift expiry job tick", new Date().toISOString());
    try {
      await expireDueGifts();
    } catch (error) {
      console.log("job error", error);
    }
  });
};