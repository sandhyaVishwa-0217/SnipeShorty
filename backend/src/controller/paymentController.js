import razorpay from "../../config/razorpay.js";
import { PLANS } from "../../config/plans.js";
import { Payment } from "../models/payment.js";
import crypto from "crypto";
import { User } from "../models/user.js";

export const createOrder = async (req, res) => {
  try {
    const { planId } = req.body;

    const plan = PLANS.find((p) => p.id === planId);

    if (!plan) {
      return res.status(404).json({
        success: false,
        message: "Invalid plan",
      });
    }

    const order = await razorpay.orders.create({
      amount: plan.price * 100,
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    await Payment.create({
      userId: req.user._id,
      planId: plan.id,
      orderId: order.id,
      amount: order.amount,
      credits: plan.credits,
      giftPoints: plan.giftPts,
    });

    return res.status(200).json({
      success: true,
      order,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Unable to create order",
    });
  }
};


export const verifyPayment = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Payment details missing",
      });
    }

    const payment = await Payment.findOne({
      orderId: razorpay_order_id,
      userId: req.user._id,
    });

    if (!payment) {
      return res.status(404).json({
        success: false,
        message: "Payment order not found",
      });
    }

    if (payment.status === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified",
      });
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment signature",
      });
    }

    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== payment.orderId ||
      razorpayPayment.status !== "captured" ||
      razorpayPayment.amount !== payment.amount
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment not captured or amount mismatch",
      });
    }

    const updated = await Payment.updateOne(
      {
        _id: payment._id,
        status: "created",
      },
      {
        $set: {
          status: "paid",
          paymentId: razorpay_payment_id,
        },
      }
    );

    if (updated.modifiedCount === 0) {
      return res.status(409).json({
        success: false,
        message: "Payment already processed",
      });
    }

    await User.findByIdAndUpdate(req.user._id, {
      $inc: {
        credits: payment.credits,
        giftPoints: payment.giftPoints,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Payment verified and credits added",
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed",
    });
  }
};


export const handleWebhook = async (req, res) => {
  try {
    const webhookSignature = req.headers["x-razorpay-signature"];

    const expectedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
      .update(req.body)
      .digest("hex");

    if (
      !webhookSignature ||
      !crypto.timingSafeEqual(
        Buffer.from(webhookSignature),
        Buffer.from(expectedSignature)
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature",
      });
    }

    const event = JSON.parse(req.body.toString());

    
    if (event.event !== "payment.captured") {
      return res.status(200).json({
        success: true,
        message: "Event ignored",
      });
    }

    const razorpayPayment = event.payload.payment.entity;

    const payment = await Payment.findOne({
      orderId: razorpayPayment.order_id,
    });

    if (!payment) {
      return res.status(500).json({
        success: false,
        message: "Payment order not found",
      });
    }

    if (payment.status === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already processed",
      });
    }

    if (
      razorpayPayment.status !== "captured" ||
      razorpayPayment.amount !== payment.amount
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment amount or status mismatch",
      });
    }

    const updated = await Payment.updateOne(
      {
        _id: payment._id,
        status: "created",
      },
      {
        $set: {
          status: "paid",
          paymentId: razorpayPayment.id,
        },
      }
    );

    if (updated.modifiedCount === 0) {
      return res.status(200).json({
        success: true,
        message: "Payment already processed",
      });
    }

    await User.findByIdAndUpdate(payment.userId, {
      $inc: {
        credits: payment.credits,
        giftPoints: payment.giftPoints,
      },
    });

    return res.status(200).json({
      success: true,
      message: "Webhook processed successfully",
    });

  } catch (error) {
    console.log("Webhook Error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed",
    });
  }
};

