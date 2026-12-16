import {email, z} from "zod"

export const registerSchema = z.object({
    username : z.string().trim().min(3,"Name must be at least 3 characters").max(30,"Name cannot exceed 30 characters"),
    email : z.string().email("Invalid email address").min(5,"Email is too short").max(50,"Email is too long"),
    password : z.string().min(8,"password is too short").max(50,"password is too long"),
})



export const loginSchema = z.object({
    email:z.string().trim().email("Invalid email address"),
    password:z.string()
})

export const verifyOtpSchema = z.object({
    email:z.string().trim().email("Invalid email."),
    otp :z.string().trim().length(6,"OTP must be exactly 6 digits")
})

export const verifyemail = z.object({
    email:z.string().trim().email("Invalid email.")
})

export const resetPasswordSchema = z.object({
    token:z.string().trim().min(1,"token is required"),
    newPassword:z.string().trim().min(8, "Password must be at least 8 characters long")
    .max(50, "Password is too long")
})

export const refcodeSchema = z.object({
    refCode:z.string().trim().length(12)
})