import {
  loginSchema,
  refcodeSchema,
  registerSchema,
  resetPasswordSchema,
  verifyemail,
  verifyOtpSchema,
} from "../validators/authvalidator.js";
import { User } from "../models/user.js";
import jwt from "jsonwebtoken";
import {
  findUserByEmail,
  findUserById,
  generateAccessToken,
  generateRefreshToken,
  hashPassword,
  verifyhashpassword,
} from "../services/authservices.js";
import argon2 from "argon2";
import { CREDIT_CONFIG } from "../../config/credit.js";
import crypto from "crypto";
import { EmailVerify } from "../models/emailVerify.js";
import {
  sendEmailResetPasswordLink,
  sendVerificationEmail,
} from "../utils/sendEmailVerificationLink.js";
import { PasswordReset } from "../models/passwordReset.js";
import { Referral } from "../models/referral.js";
import mongoose from "mongoose";

export const register = async (req, res) => {
  let session;

  try {
    const { username, email, password, refCode } = req.body;

    const validationResult = registerSchema.safeParse({
      username,
      email,
      password,
    });

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        error: validationResult.error.issues[0].message,
      });
    }

    const existingUserWithSameName = await User.findOne({
      username,
    }).lean();

    if (existingUserWithSameName) {
      return res.status(409).json({
        message: "username already exist",
      });
    }

    const existingUser = await findUserByEmail(email);

    if (existingUser) {
      return res.status(409).json({
        message: "email already exist",
      });
    }

    const hashedPassword = await hashPassword(password);

    const refcode_db = crypto.randomBytes(6).toString("hex");

    session = await mongoose.startSession();

    session.startTransaction();

    const [user] = await User.create(
      [
        {
          username,
          email,
          password: hashedPassword,
          credits: CREDIT_CONFIG.FREE_SIGNUP_CREDITS,
          isEmailVerify: false,
          refCode: refcode_db,
        },
      ],
      { session },
    );

    if (refCode) {
      const referrer = await User.findOne({
        refCode: refCode.trim(),
      }).session(session);

      if (!referrer) {
        await session.abortTransaction();

        return res.status(400).json({
          success: false,
          message: "Invalid referral link",
        });
      }

      if (referrer._id.equals(user._id)) {
        await session.abortTransaction();

        return res.status(400).json({
          success: false,
          message: "Self referral is not allowed",
        });
      }

      await Referral.create(
        [
          {
            referrerId: referrer._id,
            referredUserId: user._id,
          },
        ],
        { session },
      );
    }

    const token = crypto.randomBytes(32).toString("hex");

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    const otp = crypto.randomInt(100000, 1000000).toString();

    const hashedOtp = crypto.createHash("sha256").update(otp).digest("hex");

    await EmailVerify.create(
      [
        {
          userId: user._id,
          email: email,
          emailVerificationToken: hashedToken,
          emailotp: hashedOtp,
          otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
          tokenExpiresAt: new Date(Date.now() + 15 * 60 * 1000),
        },
      ],
      { session },
    );

    await session.commitTransaction();

    const verificationLink = `${process.env.FRONTEND_URL}/auth/verify-email?token=${token}`;

    await sendVerificationEmail(
      user.email,
      user.username,
      otp,
      verificationLink,
    );

    return res.status(201).json({
      success: true,
      message: "User registered successfully. Please verify your email.",
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
        refCode: user.refCode,
      },
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("[REGISTER] Error:", error);

    return res.status(500).json({
      success: false,
      message: "Registration failed. Please try again.",
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const validetionResult = loginSchema.safeParse({ email, password });
    if (!validetionResult.success) {
      return res.status(400).json({
        success: false,
        message: validetionResult.error.issues[0].message,
      });
    }

    const existuser = await findUserByEmail(email);
    if (!existuser) {
      return res
        .status(400)
        .json({ message: "Email or password is incorrect" });
    }

    if (!existuser.isEmailVerify) {
      return res.status(400).json({
        message: "first verify your email then come",
      });
    }
    if (!existuser.password) {
  return res.status(400).json({
    success: false,
    message: "Please continue with Google login",
  });
}
    const verifyingpassword = await verifyhashpassword(
      existuser.password,
      password,
    );
    if (!verifyingpassword) {
      return res
        .status(400)
        .json({ message: "Email or password is incorrect" });
    }
    const accessToken = await generateAccessToken(existuser._id);
    const refreshToken = await generateRefreshToken(existuser._id);

    const accesstokenAge = {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60 * 1000,
    };
    const refreshTokenAge = {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };

    res.cookie("accessToken", accessToken, accesstokenAge);
    res.cookie("refreshToken", refreshToken, refreshTokenAge);

    const hashRefreshToken = await hashPassword(refreshToken);
    existuser.refreshToken = hashRefreshToken;
    console.log("login saved, refresh token last 10:", refreshToken.slice(-10));
    await existuser.save();

    return res.status(200).json({ success: true, message: "Login successful" });
  } catch (error) {
    console.log("error in login controller", error);
    return res.status(500).json({ message: error.message });
  }
};

export const getme = async (req, res) => {
  try {
    const user = req.user;
    if (!user) {
      return res
        .status(401)
        .json({ success: false, message: "Uauthorized User" });
    }
    return res.status(200).json({
      success: true,
      name: user.username,
      email: user.email,
      credits: user.credits,
      giftPoints: user.giftPoints,
      refCode: user.refCode,
    });
  } catch (error) {
    return res.status(500).json({ messgae: error });
  }
};

export const refreshToken = async (req, res) => {
  try {
    const refreshToken = req.cookies.refreshToken;
    if (!refreshToken) {
      return res.status(401).json({ message: "login" });
    }
    console.log("refresh token from cookies", refreshToken);
    const decoded = jwt.verify(refreshToken, process.env.REFRESH_TOKEN_SECRET);
    console.log("decoded ", decoded);

    console.log("Searching user ID:", decoded.userId);

    const user = await User.findById(decoded.userId);

    console.log("Direct MongoDB result:", !!user);
    if (!user) {
      return res.status(404).json({ message: "user not found" });
    }
    console.log("User found in database", user);
    console.log("DB token:", user.refreshToken);
    console.log("Cookie token:", refreshToken);
    console.log("--- refresh hit ---", new Date().toISOString());
    console.log("cookie token last 10:", refreshToken.slice(-10));
    console.log("db hash exists:", !!user.refreshToken);
    const valid = await argon2.verify(user.refreshToken, refreshToken);
    console.log("argon2 valid:", valid);

    const isvalid = await argon2.verify(user.refreshToken, refreshToken);
    if (!isvalid) {
      return res.status(401).json({ message: "refreshtoken not matched" });
    }

    const newAccessToken = await generateAccessToken(user._id);
    const newRefreshToken = await generateRefreshToken(user._id);

    console.log("New tokens", newAccessToken, newRefreshToken);

    const accesstokenAge = {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 15 * 60 * 1000,
    };
    const refreshTokenAge = {
      httpOnly: true,
      secure: true,
      sameSite: "lax",
      path: "/",
      maxAge: 7 * 24 * 60 * 60 * 1000,
    };

    const hashRefreshToken = await hashPassword(newRefreshToken);
    user.refreshToken = hashRefreshToken;
    await user.save();
    console.log("database is updated");

    res.cookie("accessToken", newAccessToken, accesstokenAge);
    res.cookie("refreshToken", newRefreshToken, refreshTokenAge);
    console.log("cookies are set");

    return res.status(200).json({
      message: "Tokens refreshed successfully",
    });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Refresh token expired" });
    }

    if (error.name === "JsonWebTokenError") {
      return res.status(401).json({ message: "Invalid refresh token" });
    }

    return res.status(500).json({ message: error.message });
  }
};

export const logout = async (req, res) => {
  try {
    console.log(req.user);
    req.user.refreshToken = null;
    await req.user.save();

    const cookieOptions = {
  httpOnly: true,
  secure: true,
  sameSite: "lax",
  path: "/",
};

res.clearCookie("accessToken", cookieOptions);
res.clearCookie("refreshToken", cookieOptions);

    return res.status(200).json({
      message: "logout successful",
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

export const verifyEmail = async (req, res) => {
  let session;

  try {
    const { token } = req.query;

    if (!token) {
      return res.status(400).json({
        success: false,
        message: "Verification token is required",
      });
    }

    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    session = await mongoose.startSession();
    session.startTransaction();

    const existToken = await EmailVerify.findOne({
      emailVerificationToken: hashedToken,
      tokenExpiresAt: { $gt: new Date() },
    }).session(session);

    if (!existToken) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "Invalid or expired token",
      });
    }

    const user = await User.findById(existToken.userId).session(session);

    if (!user) {
      await session.abortTransaction();

      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isEmailVerify) {
      await session.abortTransaction();

      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    user.isEmailVerify = true;
    await user.save({ session });

    const updatedReferral = await Referral.findOneAndUpdate(
      {
        referredUserId: user._id,
        status: "pending",
        rewardCredited: { $ne: true },
      },
      {
        $set: {
          isEmailVerify: true,
          status: "completed",
          rewardCredited: true,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (updatedReferral) {
      await User.updateOne(
        { _id: updatedReferral.referrerId },
        {
          $inc: {
            credits: CREDIT_CONFIG.REFERRER_USERID_CREDIT,
          },
        },
        { session },
      );

      await User.updateOne(
        { _id: updatedReferral.referredUserId },
        {
          $inc: {
            credits: CREDIT_CONFIG.REFERRED_USERID_CREDIT,
          },
        },
        { session },
      );
    }

    await EmailVerify.deleteOne({ _id: existToken._id }, { session });

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "Email verified successfully",
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("[VERIFY EMAIL] Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const verifyEmailOtp = async (req, res) => {
  let session;

  try {
    const { email, otp } = req.body;

    const validationResult = verifyOtpSchema.safeParse({
      email,
      otp: otp?.toString(),
    });

    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: validationResult.error.issues[0].message,
      });
    }

    const cleanemail = validationResult.data.email;
    const cleanotp = validationResult.data.otp;

    session = await mongoose.startSession();
    session.startTransaction();

    const user = await User.findOne({ email: cleanemail }).session(session);

    if (!user) {
      await session.abortTransaction();
      return res.status(404).json({
        success: false,
        message: "User not found",
      });
    }

    if (user.isEmailVerify) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "Email is already verified",
      });
    }

    const hashedotp = crypto
      .createHash("sha256")
      .update(cleanotp)
      .digest("hex");

    const record = await EmailVerify.findOne({
      email: cleanemail,
      emailotp: hashedotp,
      otpExpiresAt: { $gt: new Date() },
    }).session(session);

    if (!record) {
      await session.abortTransaction();
      return res.status(400).json({
        success: false,
        message: "OTP is invalid or expired",
      });
    }

    user.isEmailVerify = true;
    await user.save({ session });

    const updatedReferral = await Referral.findOneAndUpdate(
      {
        referredUserId: user._id,
        status: "pending",
        rewardCredited: { $ne: true },
      },
      {
        $set: {
          isEmailVerify: true,
          status: "completed",
          rewardCredited: true,
        },
      },
      {
        new: true,
        session,
      },
    );

    if (updatedReferral) {
      await User.updateOne(
        { _id: updatedReferral.referrerId },
        {
          $inc: {
            credits: CREDIT_CONFIG.REFERRER_USERID_CREDIT,
          },
        },
        { session },
      );

      await User.updateOne(
        { _id: updatedReferral.referredUserId },
        {
          $inc: {
            credits: CREDIT_CONFIG.REFERRED_USERID_CREDIT,
          },
        },
        { session },
      );
    }

    await EmailVerify.deleteOne({ _id: record._id }, { session });

    await session.commitTransaction();

    return res.status(200).json({
      success: true,
      message: "Email successfully verified",
    });
  } catch (error) {
    if (session?.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("[VERIFY EMAIL OTP] Error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};

export const resendVerification = async (req, res) => {
  try {
    const { email } = req.body;
    console.log("email", email);
    const validationResult = verifyemail.safeParse({ email: email });
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: validationResult.error.issues[0].message,
      });
    }

    const cleanemail = validationResult.data.email;
    const user = await User.findOne({ email: cleanemail });

    if (!user) {
      return res.status(404).json({
        message: "user not found",
      });
    }
    if (user.isEmailVerify) {
      return res.status(200).json({
        message: "you are already verified",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
    const otp = crypto.randomInt(100000, 1000000).toString();
    const hashedotp = crypto.createHash("sha256").update(otp).digest("hex");

    await EmailVerify.deleteMany({ userId: user._id });

    await EmailVerify.create({
      userId: user._id,
      email: cleanemail,
      emailVerificationToken: hashedToken,
      emailotp: hashedotp,
      otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
      tokenExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
    });
    console.log(process.env.FRONTEND_URL);
    const verificationLink = `${process.env.FRONTEND_URL}/auth/verify-email?token=${token}`;

    await sendVerificationEmail(
      cleanemail,
      user.username,
      otp,
      verificationLink,
    );

    return res.status(200).json({
      success: true,
      message: "Verification email sent. Please check your inbox.",
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      success: false,
      message: "error in resend verfication email",
    });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const validateEmail = verifyemail.safeParse(req.body);
    if (!validateEmail.success) {
      return res.status(400).json({
        success: false,
        message: "If the email exists, a reset link has been sent.",
      });
    }
    const email = validateEmail.data.email;
    console.log(email);
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({
        message: "No account found with this email address.",
      });
    }

    const token = crypto.randomBytes(32).toString("hex");
    const hashedToken = crypto.createHash("sha256").update(token).digest("hex");

    await PasswordReset.deleteMany({ userId: user._id });
    await PasswordReset.create({
      userId: user._id,
      email: email,
      resetPasswordToken: hashedToken,
      resetTokenExpiredAt: new Date(Date.now() + 15 * 60 * 1000),
    });

    const resetLink = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;

    await sendEmailResetPasswordLink(email, user.username, resetLink);

    return res.status(200).json({
      success: true,
      message: "If the email exists, a reset link has been sent.",
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "error in forgot-password",
    });
  }
};

export const resetPassword = async (req, res) => {
  try {
    const validationResult = resetPasswordSchema.safeParse(req.body);
    if (!validationResult.success) {
      return res.status(400).json({
        success: false,
        message: validationResult.error.issues[0].message,
      });
    }

    const token = validationResult.data.token;
    const hashedtoken = crypto.createHash("sha256").update(token).digest("hex");
    const newPassword = validationResult.data.newPassword;
    const hashedNewPassword = await hashPassword(newPassword);
    console.log(hashedtoken, hashedNewPassword);
    const record = await PasswordReset.findOne({
      resetPasswordToken: hashedtoken,
      resetTokenExpiredAt: { $gt: new Date() },
    });
    if (!record) {
      return res.status(400).json({
        success: false,
        message: "request not found",
      });
    }

    await User.findOneAndUpdate(
      { email: record.email },
      { password: hashedNewPassword },
    );
    await PasswordReset.deleteMany({ userId: record.userId });
    return res.status(200).json({
      success: true,
      message: "password changed successfully",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: "error in reset password",
    });
  }
};
