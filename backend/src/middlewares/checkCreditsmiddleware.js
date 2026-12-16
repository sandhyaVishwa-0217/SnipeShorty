
import { success } from "zod";
import { CREDIT_CONFIG } from "../../config/credit.js";

export const checkCreditsMiddleware = (req,res,next) =>{
    try {
        const user = req.user;
        if(!user){
            return res.status(401).json({success:false,
                message:"Unauthorized user"
            })
        }
        const {isProtected}  = req.body;
        let requiredcredit = isProtected ? CREDIT_CONFIG.PROTECTED_URL_COST : CREDIT_CONFIG.URL_CREATION_COST;
        
        if(user.credits<requiredcredit){
            return res.status(403).json({
                success:false,
                message:"Insufficient Credits"
            })
        }
        req.requiredcredit = requiredcredit;
        next()
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"something went wrong during verifying credits"
        })
    }
}