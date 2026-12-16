import { success } from "zod";
import { sendGiftSchema } from "../validators/sendgiftdatavalidator.js";
import { User } from "../models/user.js";
import mongoose from "mongoose";
import { Gift } from "../models/gift.js";
import { CREDIT_CONFIG } from "../../config/credit.js";

export const sendGift = async (req, res) => {
  const session = await mongoose.startSession();
  try {
    const { receiverUsername, giftPoints } = req.body;
    const senderId = req.user.id;

    const validateData = sendGiftSchema.safeParse({
      receiverUsername,
      giftPoints,
    });
    if (!validateData.success) {
      return res.status(400).json({
        success: false,
        message: validateData.error.issues[0].message,
      });
    }

    const receiver = await User.findOne({ username: receiverUsername.trim() });
    if (!receiver) {
      return res
        .status(404)
        .json({ success: false, message: "user not found" });
    }

    if (receiver._id.toString() === senderId) {
      return res.status(400).json({
        success: false,
        message: "you cannot send gift to yourself",
      });
    }

    session.startTransaction();

    const updatedSender = await User.findOneAndUpdate(
      { _id: senderId, giftPoints: { $gte: giftPoints } },
      { $inc: { giftPoints: -giftPoints } },
      { session, new: true },
    );

    if (!updatedSender) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "Insufficient gift points balance",
      });
    }

    await Gift.create(
      [
        {
          senderId,
          receiverId: receiver._id,
          giftPoints,
          expiresAt: new Date(Date.now() + CREDIT_CONFIG.GIFT_EXPIRY_MS),
        },
      ],
      { session },
    );

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "Gift points sent successfully",
      giftPoints: updatedSender.giftPoints,
      credit: updatedSender.credit,
    });
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "error in sendGift",
    });
  } finally {
    await session.endSession();
  }
};

export const getPendingGift = async (req, res) => {
  try {
    const userId = req.user.id;
    const pendingGifts = await Gift.find({
      receiverId: userId,
      status: "pending",
      expiresAt: { $gt: new Date() },
    }).populate("senderId", "username");

    return res.status(200).json({
      success: true,
      gifts: pendingGifts,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "internal error in getPendingGifts",
    });
  }
};

export const updateGiftStatus = async (req, res) => {
  const session = await mongoose.startSession();
  let updatedUser = null;
  try {
    const { giftId, setStatus } = req.params;
    const userId = req.user.id;

    const giftExist = await Gift.findById(giftId);
    if (!giftExist) {
      return res.status(404).json({
        success: false,
        message: "gift not found",
      });
    }

    if (setStatus !== "accepted" && setStatus !== "rejected") {
      return res.status(400).json({
        success: false,
        message: "invalid status",
      });
    }

    if (giftExist.status !== "pending" || giftExist.expiresAt <= new Date()) {
      return res.status(400).json({
        success: false,
        message: "this gift is expired",
      });
    }

    if (giftExist.receiverId.toString() !== userId) {
      return res.status(400).json({
        success: false,
        message: "you are not owner of this gift",
      });
    }

    session.startTransaction();

    if (setStatus === "accepted") {
      updatedUser = await User.findByIdAndUpdate(
        userId,
        { $inc: { credits: giftExist.giftPoints } },
        { session, new: true },
      );
      await Gift.findByIdAndUpdate(
        giftExist._id,
        { status: "accepted" },
        { session },
      );
    } else {
      await User.findByIdAndUpdate(
        giftExist.senderId,
        { $inc: { giftPoints: giftExist.giftPoints } },
        { session },
      );
      await Gift.findByIdAndUpdate(
        giftExist._id,
        { status: "rejected" },
        { session },
      );
    }

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      credit: updatedUser?.credits,
      message: "transaction completed",
    });
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "error in updateGiftStatus",
    });
  } finally {
    await session.endSession();
  }
};

export const convertGiftPoints = async (req, res) => {
  try {
    const points = Number(req.body.points);

    if (!Number.isInteger(points) || points < CREDIT_CONFIG.MIN_GIFT_CONVERT) {
      return res.status(400).json({
        success: false,
        message: `Minimum ${CREDIT_CONFIG.MIN_GIFT_CONVERT} gift points required`,
      });
    }

    const creditsToAdd = Math.floor(points * CREDIT_CONFIG.GIFT_TO_CREDIT_RATE);

    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, giftPoints: { $gte: points } },
      { $inc: { giftPoints: -points, credits: creditsToAdd } },
      { new: true },
    );

    if (!updatedUser) {
      return res.status(400).json({
        success: false,
        message: "Not enough gift points",
      });
    }

    return res.status(200).json({
      success: true,
      message: `${creditsToAdd} credits added`,
      credits: updatedUser.credits,
      giftPoints: updatedUser.giftPoints,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "Internal Server Error",
    });
  }
};
