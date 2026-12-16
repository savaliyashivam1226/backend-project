import mongoose from "mongoose"
import {Schema} from "mongoose"

const subscriptionschema=new Schema(
    {
      subscriber:{
        type:Schema.Types.ObjectId,
        ref:User
      },

      chennel:{
        type:Schema.Types.ObjectId,
        ref:User
      }
},{timestamps:true})

export const Subscription=mongoose.model("Subscription",subscriptionschema);