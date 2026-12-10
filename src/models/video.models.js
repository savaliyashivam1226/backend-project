import mongoose  from "mongoose";
import {schema} from "mogoose";
import paginate from 'mongoose-paginate-v2';
const videoschema=new schema({
    videoFile:{
        type:String,
        required:true,
    },
    tumbnail:{
        type:String,
        required:true,
    },
    tital:{
        type:String,
        required:true,
    },
    description:{
        type:String,
        required:true,
    },
    duration:
    {
        type:Number,
        required:true,
    },
    views:{
       type:Number,
       default:0,
    },
    ispublished:{
        type:Boolean,
        default:false,
    },
    owner:{
        type:Schema.Types.ObjectId,
        ref:"User"
    }

},{timestamps:true})
videoschema.plugin(paginate);
export const Video=mongoose.model("Video",videoschema);