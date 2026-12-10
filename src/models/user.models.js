import { Schema } from "mongoose";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const userschema=new Schema({
    username:
    {
        type:Stirng,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
        index:true
    },
    email:
    {
        type:Stirng,
        required:true,
        unique:true,
        lowercase:true,
        trim:true,
    },
    fullname:
    {
        type:Stirng,
        required:true,
        lowercase:true,
        trim:true,
    },
    avatar:{
        type:String,
        required:true,

    },
    coverImage:
    {
        type:String,
    },
    watchHistroy:[
        {
        type:Schema.Types.ObjectId,
        ref:"Video"
        }
    ],
    password:{
        type:String,
        required:[true,"passwordis required"]
    },
    refreshtoken:{
        type:String,
    },
},
    {
        timestamps:true
    }

)

userSchema.pre("save", async function (next) {
    if (!this.isModified("password")) return next();

    this.password = await bcrypt.hash(this.password, 10);
    next();
});


userSchema.methods.isPasswordCorrect= async function (password){
    return await bcrypt.compare(password,this.password);
}

userSchema.methods.generateAccessToken = function () {
    return jwt.sign(
        {
            _id: this._id,
            username: this.username,
            email: this.email,
            fullname: this.fullname
        },
        process.env.ACCESS_TOKEN_SECRET,
        {
            expiresIn: process.env.ACCESS_TOKEN_EXPIRE
        }
    );
}

userSchema.methods.generateRefreshToken = function () {
    return jwt.sign(
        {
            _id: this._id
        },
        process.env.REFRESH_TOKEN_SECRET,
        {
            expiresIn: process.env.REFRESH_TOKEN_EXPIRE
        }
    );
}

export const User=mongoose.model("User",userschema);