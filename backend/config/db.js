
const dns = require("node:dns");

dns.setServers(["8.8.8.8", "8.8.4.4"]);

const mongoose = require("mongoose");

const connectDB = async () => {
    try {
        await mongoose.connect(process.env.MONGO_URI, {
            serverSelectionTimeoutMS: 15000,
            connectTimeoutMS: 15000
        });

        console.log("MongoDB Atlas Connected Successfully!");

    } catch (error) {
        console.error("MongoDB Connection Failed:", error.message);

        if (error.reason && error.reason.servers) {
            error.reason.servers.forEach((server, address) => {
                console.log("\nServer:", address);
                console.log(
                    "Server Error:",
                    server.error?.message || "No detailed error available"
                );
            });
        }

        throw error;
    }
};

module.exports = connectDB;
