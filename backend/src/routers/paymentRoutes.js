import express from "express";
import { authmiddleware } from "../middlewares/authmiddleware.js";
import {
  createOrder,
  verifyPayment,
  handleWebhook
} from "../controller/paymentController.js";


const Paymentrouter = express.Router();

Paymentrouter.post("/create-order", authmiddleware, createOrder);
Paymentrouter.post("/verify-payment", authmiddleware, verifyPayment);
Paymentrouter.post("/webhook", handleWebhook);

export default Paymentrouter;