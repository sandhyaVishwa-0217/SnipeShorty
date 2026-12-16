import  jwt  from "jsonwebtoken"
import dotenv from "dotenv"
import { findUserById } from "../services/authservices.js";
dotenv.config()

export const authmiddleware =async (req,res,next) =>{
    try {
        const accessToken = req.cookies.accessToken;
        if(!accessToken) {
            return res.status(401).json({"message":"Unauthorized User"})
        }
        const decoded =jwt.verify(accessToken , process.env.ACCESS_TOKEN_SECRET);
        const user = await findUserById(decoded.userId);
        if(!user){
            return res.status(404).json({"message":"user not found"})
        }

        console.log(user);
        req.user = user ;
        next()
    } catch (error) {
        return res.status(401).json({message: error.message});
    }
}