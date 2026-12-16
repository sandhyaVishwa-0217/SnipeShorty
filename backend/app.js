
import "dotenv/config";

import express from "express";
import passport from "./config/passport.js";
import { connectdb } from "./config/db.js";
import router from "./src/routers/Authroutes.js";
import cookieParser from "cookie-parser";
import Urlrouter from "./src/routers/Urlroutes.js";
import AnalyticsRouter from "./src/routers/Analyticroutes.js";
import giftRouter from "./src/routers/Giftroutes.js";
import cors from "cors";
import planRouter from "./src/routers/planrouter.js";
import Paymentrouter from "./src/routers/paymentRoutes.js";
import { startGiftExpiryJob } from "./src/jobs/expireGifts.js";
import { startMonthlyCreditJob } from "./src/jobs/monthlyCreditJob.js";

const app = express();
app.use(
  "/payment/webhook",
  express.raw({ type: "application/json" })
);
app.use(express.json());

app.use(
  cors({
    origin: process.env.FRONTEND_URL,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.set("trust proxy", true);

app.use(cookieParser());
app.use(passport.initialize());


app.use("/auth", router);
app.use("/url", Urlrouter);
app.use("/analytics", AnalyticsRouter);
app.use("/gift", giftRouter);
app.use("/plans", planRouter);
app.use("/payment", Paymentrouter);

app.get("/", (req, res) => {
  return res.send("Welcome to My url Shortener");
});

const port = process.env.PORT || 3000;

connectdb()
  .then(async () => {
    startGiftExpiryJob();
    startMonthlyCreditJob();


    app.listen(port, () => {
      console.log(`Server is listening on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error("Error starting server:", error);
    process.exit(1);
  });