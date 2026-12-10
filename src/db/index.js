import mongoose from "mongoose";
import { DB_NAME } from "../constants.js";

import dns from "node:dns";

dns.setServers([
    "8.8.8.8",
    "8.8.4.4"
]);

const connectDB = async () => {
    try {
        const connectioninstance = await mongoose.connect(
            `${process.env.MONGO_URI}/${DB_NAME}`
        );

        console.log("MongoDB connected!!", connectioninstance.connection.host);
    }
    catch (err) {
        console.log("MongoDB connection error:", err.message);
        process.exit(1);
    }
};

export default connectDB;
