
import { User } from "../models/user.js";
import { Referral } from "../models/referral.js";
import mongoose from "mongoose";
import crypto from "crypto";
import passport from "passport";

import {
  generateAccessToken,
  generateRefreshToken,
  hashPassword,
} from "../services/authservices.js";

import { CREDIT_CONFIG } from "../../config/credit.js";

const generateUniqueUsername = async (displayName, session) => {
  let baseName = (displayName || "GoogleUser")
    .trim()
    .replace(/[^a-zA-Z0-9_]/g, "")
    .slice(0, 15);

  if (!baseName) baseName = "GoogleUser";

  let username;
  let exists = true;

  while (exists) {
    username = `${baseName}${crypto.randomInt(1000, 999999)}`;

    exists = await User.findOne({ username }).session(session);
  }

  return username;
};
const generateUniqueRefCode = async (session) => {
  let refCode;
  let exists = true;

  while (exists) {
    refCode = crypto.randomBytes(6).toString("hex");

    exists = await User.findOne({ refCode }).session(session);
  }

  return refCode;
};
export const saveGoogleReferral = (req, res, next) => {
  try {
    if (!process.env.SESSION_SECRET) {
      throw new Error("SESSION_SECRET is missing");
    }

    const referralCode = req.query.ref?.trim() || null;

    if (
      referralCode &&
      !/^[a-zA-Z0-9]{1,50}$/.test(referralCode)
    ) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=invalid_referral`
      );
    }

    const nonce = crypto.randomBytes(24).toString("hex");

    const payload = Buffer.from(
      JSON.stringify({
        nonce,
        referralCode,
        exp: Date.now() + 10 * 60 * 1000,
      })
    ).toString("base64url");

    const signature = crypto
      .createHmac("sha256", process.env.SESSION_SECRET)
      .update(payload)
      .digest("base64url");

    res.cookie("googleOAuthState", `${payload}.${signature}`, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 10 * 60 * 1000,
      path: "/",
    });

    passport.authenticate("google", {
      scope: ["profile", "email"],
      session: false,
      state: nonce,
    })(req, res, next);

  } catch (error) {
    next(error);
  }
};
export const verifyGoogleOAuthState = (req, res, next) => {
  try {
    const cookie = req.cookies?.googleOAuthState;
    const returnedState = req.query.state;

    if (!cookie || !returnedState || !process.env.SESSION_SECRET) {
      throw new Error("Invalid OAuth state");
    }

    const [payload, signature] = cookie.split(".");

    if (!payload || !signature) {
      throw new Error("Invalid OAuth cookie");
    }

    const expectedSignature = crypto
      .createHmac("sha256", process.env.SESSION_SECRET)
      .update(payload)
      .digest("base64url");

    const actual = Buffer.from(signature, "base64url");
    const expected = Buffer.from(expectedSignature, "base64url");

    if (
      actual.length !== expected.length ||
      !crypto.timingSafeEqual(actual, expected)
    ) {
      throw new Error("Invalid OAuth signature");
    }

    const data = JSON.parse(
      Buffer.from(payload, "base64url").toString("utf8")
    );

    if (
      data.exp < Date.now() ||
      data.nonce !== returnedState
    ) {
      throw new Error("OAuth state mismatch");
    }

    req.googleReferralCode = data.referralCode;

    res.clearCookie("googleOAuthState", {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
    });

    next();

  } catch (error) {
    console.error("Google OAuth state error:", error.message);

    return res.redirect(
      `${process.env.FRONTEND_URL}/login?error=google_auth_failed`
    );
  }
};
export const googleCallback = async (req, res) => {
  let session;

  try {
    const googleUser = req.user;

    if (
      !googleUser ||
      !googleUser.googleId ||
      !googleUser.email ||
      !googleUser.isEmailVerified
    ) {
      return res.redirect(
        `${process.env.FRONTEND_URL}/login?error=google_auth_failed`
      );
    }

    const email = googleUser.email.toLowerCase();

    session = await mongoose.startSession();

    let user;

    await session.withTransaction(async () => {
      user = await User.findOne({
        googleId: googleUser.googleId,
      }).session(session);

      if (user) return;

      const existingEmailUser = await User.findOne({
        email,
      }).session(session);

      if (existingEmailUser) {
        existingEmailUser.googleId = googleUser.googleId;
        existingEmailUser.authProvider = "google";

        await existingEmailUser.save({ session });

        user = existingEmailUser;
        return;
      }

      const username = await generateUniqueUsername(
        googleUser.username,
        session
      );

      const refCode = await generateUniqueRefCode(session);

      const [newUser] = await User.create(
        [
          {
            username,
            email,
            googleId: googleUser.googleId,
            authProvider: "google",
            password: null,
            isEmailVerify: true,
            credits: CREDIT_CONFIG.FREE_SIGNUP_CREDITS,
            refCode,
          },
        ],
        { session }
      );

      user = newUser;

      const referralCode = req.googleReferralCode;

      if (referralCode) {
        const referrer = await User.findOne({
          refCode: referralCode,
        }).session(session);

        if (referrer && !referrer._id.equals(user._id)) {
          await Referral.create(
            [
              {
                referrerId: referrer._id,
                referredUserId: user._id,
                isEmailVerify: true,
                status: "completed",
                rewardCredited: true,
              },
            ],
            { session }
          );

          await User.updateOne(
            { _id: referrer._id },
            {
              $inc: {
                credits: CREDIT_CONFIG.REFERRER_USERID_CREDIT,
              },
            },
            { session }
          );

          await User.updateOne(
            { _id: user._id },
            {
              $inc: {
                credits: CREDIT_CONFIG.REFERRED_USERID_CREDIT,
              },
            },
            { session }
          );
        }
      }
    });

    if (!user) {
      throw new Error("Google user could not be created or found");
    }

    const accessToken = await generateAccessToken(user._id);
    const refreshToken = await generateRefreshToken(user._id);

    user.refreshToken = await hashPassword(refreshToken);
    await user.save();

    const isProduction = process.env.NODE_ENV === "production";

    const cookieOptions = {
      httpOnly: true,
      secure: isProduction,
        sameSite: "none",
      path: "/",
    };

    res.cookie("accessToken", accessToken, {
      ...cookieOptions,
      maxAge: 15 * 60 * 1000,
    });

    res.cookie("refreshToken", refreshToken, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    return res.redirect(
      `${process.env.FRONTEND_URL}/dashboard`
    );

  } catch (error) {
    console.error("[GOOGLE AUTH ERROR]:", error);

    return res.redirect(
      `${process.env.FRONTEND_URL}/login?error=google_auth_failed`
    );

  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

