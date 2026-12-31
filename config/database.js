const mongoose = require('mongoose');
const { config } = require("./index");

function connectDB() {
    mongoose.connect(config.dburl)
        .then(() => {
            console.log("Mongodb connected successfully");
        }).catch((err) => {
            console.log("Error connecting to mongodb:", err.message);
        })
}

module.exports = { connectDB };