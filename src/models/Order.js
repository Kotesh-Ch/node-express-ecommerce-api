const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
    user : {
        type : mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },

    products : [
        {

            product : {
                type : mongoose.Schema.Types.ObjectId,
                ref : "Product",
                required: true
            },
            name : {
                type : String,
                required: true
            },
            price : {
                type: Number,
                required: true
            },
            quantity : {
                type : Number,
                min : 1,
                required: true
            }
        }
    ],

    totalAmount : {
        type : Number,
        required : true
    },

    status : {
        type : String,
        enum : ["pending", "confirmed", "shipped", "delivered", "cancelled"],
        default : "pending"
    },

    razorpayOrderId : {
        type : String
    },

    razorpayPaymentId : {
        type : String
    },

    paymentstatus : {
        type : String,
        enum : ["pending", "paid", "failed"],
        default : "pending"
    }
    
}, {timestamps : true});

const Order = mongoose.model("Order", orderSchema);

module.exports = {Order};