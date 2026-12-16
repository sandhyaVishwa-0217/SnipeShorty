import mongoose from "mongoose";
import dotenv from "dotenv";
dotenv.config()

export async function connectdb(){
    try {
        console.log(process.env.MONGO_URI)
        await mongoose.connect(process.env.MONGO_URI)
        console.log("database is connected ")
    } catch (error) {
        console.log("error in database Connection" , error)
    }
}



