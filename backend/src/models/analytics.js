import mongoose from "mongoose";

export const analyticSchema = mongoose.Schema({
    shortcode:{
        type:String,
        required:true
    },
    url:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"UrlShortener",
        required:true,
        index:true
    },
    user:{
        type:mongoose.Schema.Types.ObjectId,
        ref:"User",
        required:true,
        index:true
    },
    visitorId:{
        type:String,
        index:true
    },
    
    ip:{
        type:String,
        index:true
    },
    country:String,
    region:String,
    city:String,

    device:{
        type:String,
        enum:["Desktop","Mobile","Tablet"],
        default:"Unknown"
    },

    browser:String,
    os:String,
    referrer:String,
    clicks:{
        type:Number,
        default:0
    }
},{timestamps:true})

export const Analytics = mongoose.model("Analytics",analyticSchema)