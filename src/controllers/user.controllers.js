import {asyncHandler} from "../utils/asyncHandler.js";
import { ApiError } from "../utils/ApiError.js"
import { User } from "../models/user.models.js";
import {uploadoncloudinary} from "../utils/cloudinary.js"
import { ApiResponse } from "../utils/ApiResponse.js"



const generateAccessAndRefereshTokens = async(userId) => {
    try {
        const user = await User.findById(userId);

        if (!user) {
            throw new ApiError(404, "User not found");
        }

        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();

        user.refreshToken = refreshToken;

        await user.save({ validateBeforeSave: false });

        return { accessToken, refreshToken };

    } catch (error) {
        console.log("ACTUAL TOKEN ERROR:", error);
        throw error;
    }
}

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
    const ExitedUser=await User.findOne({$or :[{username},{email}]})
    if(ExitedUser)
    {
        throw new ApiError(409,"User with username or email already exists ");
    }
    // avatar and coverImage required and cloudnairy
     const avatarLocalpath=req.files?.avatar?.[0]?.path;
    const coverImageLocalpath=req.files?.coverImage?.[0]?.path;


    if(!avatarLocalpath)throw new ApiError(400,"Avatar file is required");

    const avatar=await uploadoncloudinary(avatarLocalpath);
    const coverImage=coverImageLocalpath ? await uploadoncloudinary(coverImageLocalpath) : null;

    if(!avatar)throw new ApiError(400,"Avatar file is required");

   // create user 
    const user=await User.create({
        fullname,
        avatar:avatar.url,
        coverImage:coverImage?.url||"",
        email,
        password,
        username: username.toLowerCase()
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


const loginUser=asyncHandler(async(req,res)=>
{

    //req.body->data
    //username or email
    //check user
    //check password
    //access and refresh token
    //send cookie
    const {username,email,password}=req.body;
    
    if(!username && !email)
    {
        throw new ApiError(400,"username or email is required");
    }
   const user= await User.findOne({$or:[{username},{email}]});

   if(!user)
   {
     throw new ApiError(400,"user does not exits");
   }

   const isPasswordvalid=await user.isPasswordCorrect(password);

   if(!isPasswordvalid)
   {
     throw new ApiError(401,"Invalid user credentials");
   }


   const {accessToken,refreshToken}=await generateAccessAndRefereshTokens(user._id);


    const loggedInuser=await User.findById(user._id).select("-passwrod -refreshToken");

    const options={
        httpOnly:true,
        secure:true
    }

    res
    .status(200)
    .cookie("accessToken",accessToken,options)
    .cookie("refreshToken",refreshToken,options)
    .json(
        new ApiResponse(
            200,
            {
                user:loggedInuser,accessToken,refreshToken
            },
            "User logged In Succesfully"
        )
    )


})

const logoutUser = asyncHandler(async(req, res) => {
    await User.findByIdAndUpdate(
        req.user._id,
        {
            $unset: {
                refreshToken: 1 // this removes the field from document
            }
        },
        {
            new: true
        }
    )

    const options = {
        httpOnly: true,
        secure: true
    }

    return res
    .status(200)
    .clearCookie("accessToken", options)
    .clearCookie("refreshToken", options)
    .json(new ApiResponse(200, {}, "User logged Out"))
})

const refreshAccessToken = asyncHandler(async (req, res) => {
    const incomingRefreshToken = req.cookies.refreshToken || req.body.refreshToken

    if (!incomingRefreshToken) {
        throw new ApiError(401, "unauthorized request")
    }

    try {
        const decodedToken = jwt.verify(
            incomingRefreshToken,
            process.env.REFRESH_TOKEN_SECRET
        )
    
        const user = await User.findById(decodedToken?._id)
    
        if (!user) {
            throw new ApiError(401, "Invalid refresh token")
        }
    
        if (incomingRefreshToken !== user?.refreshToken) {
            throw new ApiError(401, "Refresh token is expired or used")
            
        }
    
        const options = {
            httpOnly: true,
            secure: true
        }
    
        const {accessToken, newRefreshToken} = await generateAccessAndRefereshTokens(user._id)
    
        return res
        .status(200)
        .cookie("accessToken", accessToken, options)
        .cookie("refreshToken", newRefreshToken, options)
        .json(
            new ApiResponse(
                200, 
                {accessToken, refreshToken: newRefreshToken},
                "Access token refreshed"
            )
        )
    } catch (error) {
        throw new ApiError(401, error?.message || "Invalid refresh token")
    }

})

export {
    registerUser,
    loginUser,
    logoutUser,
    refreshAccessToken
};