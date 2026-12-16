import { success } from "zod"

export const verifyCredits = (requiredcredit) =>{
    console.log("in verifycredit")
    return (req,res,next)=>{
        try {
        const user = req.user
        console.log(user)
        if(user.credits >= requiredcredit){
            req.requiredCredits = requiredcredit
            console.log("go")
            return next()
        }
        return res.status(403).json({
            success:false,
            message:"Insufficient Credits midd"
        })
    } catch (error) {
        return res.status(500).json({
            success:false,
            message:"Internal error in verifycredit"
        })
    }
    }
}