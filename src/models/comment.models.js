import mongoose from "mongoose"
import {Schema} from "mongoose"
import paginate from 'mongoose-paginate-v2';

const commentschema=new Schema({
   
    content:
    {
        type:String,
        required:true
    },
    video:
    {
        type:Schema.Types.ObjectId,
        ref:"Video"
    },
    owner:
    {
        type:Schema.Types.ObjectId,
        ref:"User"
    }
},{timestamps:true})


commentschema.plugin(paginate);

export const Comment=mongoose.model("Comment",commentschema);
