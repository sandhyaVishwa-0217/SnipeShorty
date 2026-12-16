import mongoose from "mongoose";

const referralSchema = mongoose.Schema({
    referrerId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    } ,
    referredUserId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    isEmailVerify:{
        type:Boolean,
        default:false,
    },
    rewardCredited: {
    type: Boolean,
    default: false
  },
    status: {
    type: String,
    enum: ["pending", "completed"],
    default: "pending"
  }
},{timestamps:true})

export const Referral = mongoose.model("Referral",referralSchema)

