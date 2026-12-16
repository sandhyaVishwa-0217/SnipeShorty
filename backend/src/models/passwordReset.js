import mongoose from "mongoose";

const passwordResetSchema = mongoose.Schema({
    userId:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true
    },
    email:{
        type:String,
        required:true
    },
    resetPasswordToken:{
        type:String,
        required:true
    },
    resetTokenExpiredAt:{
        type:Date,
        required:true,
        expires:0
    }
},{timestamps:true})

export const PasswordReset = mongoose.model("PasswordReset", passwordResetSchema) 