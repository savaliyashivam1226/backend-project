import mongoose from "mongoose";
import connectDB from "./db/index.js";
import dotenv from "dotenv";

import {app} from "./app.js"
dotenv.config();


connectDB()
.then(()=>
{
    app.listen(process.env.PROT||8000,()=>
    {
        console.log(`Server is runing at port ${process.env.PROT||8000}`);
    })

})
.catch(err=>
{
    console.log("Error connecting to the database:",err.massage);
})
