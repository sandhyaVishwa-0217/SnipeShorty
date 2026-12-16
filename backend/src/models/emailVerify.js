import mongoose from "mongoose";

const emailVerifySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    required: true,
  },

  email:{
    type:String,
    required:true
  },

  emailVerificationToken: {
    type: String,
    required: true,
  },

  emailotp:{
    type:String,
    required:true
  },

  otpExpiresAt:{
    type:Date,
    required:true,
    index: { expireAfterSeconds: 0 }
  },

  tokenExpiresAt: {
    type: Date,
    required: true,
    index: { expireAfterSeconds: 0 }
  },
  
}, {
  timestamps: true,
});

export const EmailVerify = mongoose.model(
  "EmailVerify",
  emailVerifySchema
);