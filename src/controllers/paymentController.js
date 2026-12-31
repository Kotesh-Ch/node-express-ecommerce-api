const crypto = require('crypto');
const { Order } = require('../models/Order');
const { razorpay } = require('../../config/razorpay');

const createPaymentOrder = async (req, res) => {
    try {
        const { orderId } = req.body;
        
        const order = await Order.findOne({
            _id:orderId,
            user : req.user._id
        });

        if(!order) {
            return res.status(404).json({message : "Order not found"});
        }

        if(order.paymentstatus === 'paid') {
            return res.status(400).json({message: "Order is already paid"});
        }

        const amountInPaise = Math.ceil(order.totalAmount * 100);

        const razorpayOrder = await razorpay.orders.create({
            amount : amountInPaise,
            currency : "INR",
            receipt : order._id.toString()
        });

        order.razorpayOrderId = razorpayOrder.id;
        await order.save();

        res.status(200).json({
            message : "Payment order successfully created",
            key: process.env.RAZORPAY_KEY_ID,
            orderId : razorpayOrder.id,
            amount : razorpayOrder.amount/100,
            currency : razorpayOrder.currency 
        });

    } catch(error) {
        res.status(500).json({
            message : "Payment order creation failed",
            error : error.message
        });
    }
}

const verifyPayment = async (req, res) => {
    try {
        const {
            orderId,
            razorpay_payment_id,
            razorpay_signature
        } = req.body;

        const order = await Order.findOne({
            _id : orderId,
            user : req.user._id
        });

        if(!order) {
            return res.status(404).json({
                message : "Order not found!"
            });
        }
        

        const razorpayOrderId = order.razorpayOrderId;

        
        if(!razorpayOrderId || !razorpay_payment_id || !razorpay_signature) {
            return res.status(400).json({
                message : "Payment details are missing!"
            });
        }

        const expectedSignature = crypto
            .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
            .update(razorpayOrderId + '|' + razorpay_payment_id)
            .digest('hex');

        const bufferExpectedSignature = Buffer.from(expectedSignature, 'hex');
        const bufferReceivedSignature = Buffer.from(razorpay_signature, 'hex');

        const isValid = (bufferExpectedSignature.length === bufferReceivedSignature.length
            && crypto.timingSafeEqual(bufferExpectedSignature, bufferReceivedSignature));
            
        if(!isValid) {
            return res.status(400).json({
                message : 'Invalid payment signature'
            });
        }
        
        if(order.paymentstatus === "paid") {
            return res.status(400).json({
                message : "Payment is already paid!",
                paymentStatus : order.paymentstatus
            });
        }
        
        const payment = await razorpay.payments.fetch(
            razorpay_payment_id
        );
    
        if(payment.order_id !== razorpayOrderId || payment.status !== "captured") {
            return res.status(400).json({
                message : "Payment not captured!"
            });
        }
        
        order.paymentstatus = "paid";
        order.razorpayPaymentId = razorpay_payment_id;
        await order.save();

        res.status(200).json({
            message : "Payment is verified successfully",
            paymentStatus : order.paymentstatus
        })


    } catch(error) {
        res.status(500).json({
            message : "Payment verification failed",
            error : error.message
        });
    }
}

module.exports = { 
    createPaymentOrder ,
    verifyPayment
};