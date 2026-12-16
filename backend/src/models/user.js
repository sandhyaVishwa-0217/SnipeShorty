import mongoose from "mongoose";

const UserSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: true,
      trim: true,
      unique: true,
    },

    email: {
      type: String,
      required: true,
      trim: true,
      unique: true,
      lowercase: true,
    },

    isEmailVerify: {
      type: Boolean,
      default: false,
    },

    password: {
      type: String,
      required: false,
      default: null,
    },

    googleId: {
      type: String,
      unique: true,
      sparse: true,
    },

    authProvider: {
      type: String,
      enum: ["local", "google"],
      default: "local",
    },

    refreshToken: {
      type: String,
      default: null,
    },

    credits: {
      type: Number,
      required: true,
    },

    giftPoints: {
      type: Number,
      default: 0,
    },

    refCode: {
      type: String,
      unique: true,
      sparse: true,
      required: true,
    },
    
    lastMonthlyCreditMonth: {
      type: String,
      default: null,
    },
  },
  { timestamps: true },
);

export const User = mongoose.model("User", UserSchema);
