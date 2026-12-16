import mongoose from "mongoose";

const UrlShortenerSchema = mongoose.Schema({
    title :{
        type:String,
        required:true
    },
    originalUrl :{
        type:String,
        required : true
    },
    shortcode :{
        type:String,
        required:true,
        unique:true,
    },
    user :{
        type:mongoose.Schema.Types.ObjectId,
        ref :"User",
        required:true
    },
    isProtected:{
        type:Boolean,
        default:false
    },
    password:{
        type:String,
        default:null
    },
    creditCost:{
        type:Number,
    },
    click:{
        type:Number,
        default: 0,
    }
    
},{timestamps:true})



export const UrlShortener = mongoose.model("UrlShortenr" , UrlShortenerSchema)

