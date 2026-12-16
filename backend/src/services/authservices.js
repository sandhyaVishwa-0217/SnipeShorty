import  argon2 from "argon2"
import { User } from "../models/user.js"
import  jwt  from "jsonwebtoken"

export const findUserByEmail =async (email) =>{
    const user =await User.findOne({email :email})
    return user
}

export const hashPassword = async(password) =>{
    return await argon2.hash(password)
}

export const verifyhashpassword = async(hashedpassword , password) =>{
    return await argon2.verify(hashedpassword,password)
}

export const generateAccessToken = async(userid) =>{
    return await jwt.sign({userId:userid} , process.env.ACCESS_TOKEN_SECRET,{expiresIn:"15m"})
}

export const generateRefreshToken = async(userid) =>{
    return await jwt.sign({userId:userid} , process.env.REFRESH_TOKEN_SECRET,{expiresIn:"7d"})
}

export const findUserById = async(userid) =>{
    return await User.findById(userid).select("-password ");
}