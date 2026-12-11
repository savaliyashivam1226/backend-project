import {asyncHandler} from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js"
import { User } from "../models/user.models.js";
import {uploadoncloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js"


const registerUser=asyncHandler(async (req,res)=>
{
    //take user details
    const {username,fullname,email,password}=req.body;
    console.log("email:",email);

    // check deatails of user
    if(
        [fullname,email,username,password].some((filed)=>
        filed?.trim()==="")
    ){
        throw new ApiError(400,"All filed is required");
    }
    // check user already exit or not
    const ExitedUser=User.findOne({$or :[{username},{email}]})
    if(ExitedUser)
    {
        throw new ApiError(409,"User with username or email already exists ");
    }
    // avatar and coverImage required and cloudnairy
    const avatarLocalpath=req.files?.avatar[0]?.path;
    const coverImageLocalpath=req.files?.coverImage[0]?.path;

    if(!avatarLocalpath)throw new ApiError(400,"Avatar file is required");

    const avatar=await uploadoncloudinary(avatarLocalpath);
    const coverImage=await uploadoncloudinary(coverImageLocalpath);

    if(!avatar)throw new ApiError(400,"Avatar file is required");

   // create user 
    const user=await User.create({
        fullname,
        avatar:avatar.url,
        coverImage:coverImage?.url||"",
        email,
        password,
        username:username.tolowercase()
    })

    // remove password and refreshtoken

    const createduser=await User.findById(user._id).select(
        "-password -refreshtoken"
    )

    if(!createduser)throw new ApiError(500,"somthing wnr wrong while registring a user");


    return res.status(201).json(
        new ApiResponse(200,createduser,"User registered Successfully")
    )

})

export {registerUser};