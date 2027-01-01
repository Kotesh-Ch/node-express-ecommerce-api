const mongoose  = require('mongoose');
const { Order } = require('../models/Order');
const { Product } = require('../models/Product');

const placeOrder = async (req, res) => {
    try {
        const { products } = req.body;

        if(!Array.isArray(products) || products.length < 1) {
            return res.status(400).json({
                message : "Please select at least one product"
            });
        }

        let totalAmount = 0;
        const orderProducts = [];
        
        for(const item of products) {
            const product = await Product.findById(item.product);
        
            if(!product) {
                return res.status(404).json({message : "Product not found"});
            }

            if(!Number.isInteger(item.quantity) || item.quantity < 1) {
                return res.status(400).json({message: "Invalid product quantity"});
            }

            if(product.stock < item.quantity) {
                return res.status(400).json({
                    message: `Only ${product.stock} items available for ${product.name}`
                });
            }


            const updatedProducts = await Product.findByIdAndUpdate(
                {
                    _id : product._id,
                    stock : {$gte : item.quantity}
                },
                {
                    $inc : {stock : -item.quantity}
                },
                {returnDocument : 'after'}
            );

            if(!updatedProducts) {
                return res.status(400).json({
                    message : `Insyfficient stock for ${product.name}`
                });
            }

            const productTotalAmount = product.price * item.quantity;
            totalAmount += productTotalAmount;

            orderProducts.push({
                product : product._id,
                name : product.name,
                price : product.price,
                quantity : item.quantity
            });
        }
        
        const order = await Order.create({
            user : req.user._id,
            products : orderProducts,
            totalAmount
        });
        
        res.status(201).json({
            message : "Order placed successfully",
            orderDetails : order
        });

    } catch(error) {
        res.status(500).json({
            message: "Failed to place order",
            error : error.message
        });
    }
}

const getOrders = async (req, res) => {
    try {
        const orders = await Order.find({
            user: req.user._id
        }).populate('user', "_id username");

        res.status(200).json(orders);

    } catch(error) {
        res.status(500).json({
            message: "Failed to get orders",
            error: error.message
        });
    }
};

/*
const placeOrderTransaction = async (req, res) => {
    const session = await mongoose.startSession();

    try {
        session.startTransaction();

        const { products } = req.body;

        if(!Array.isArray(products) || products.length < 1) {
            await session.abortTransaction();
            session.endSession();

            return res.status(400).json({
                message: "Please select at least one product"
            });
        }

        let totalAmount = 0;
        const orderProducts = [];

        for(const item of products) {
            if(!Number.isInteger(item.quantity) || item.quantity < 1) {
                throw new Error("Invalid product quantity");
            }

            const product = await Product.findById(item.product).session(session);

            if(!product) {
                throw new Error("Product not found");
            }

            const updatedProduct = await Product.findOneAndUpdate(
                {
                    _id : product._id,
                    stock : {$gte : item.quantity}
                },
                {
                    $inc : {stock : -item.quantity}
                },
                {
                    new : true,
                    session
                }
            );

            if(!updatedProduct) {
                throw new Error(`Insufficient stock for ${product.name}`);
            }

            const itemTotalAmount = product.price * item.quantity;
            totalAmount += itemTotalAmount;

            orderProducts.push({
                product : product._id,
                name : product.name,
                price : product.price,
                quantity : item.quantity
            });

        }

        const [order] = await Order.create(
            [
                {
                    user : req.user._id,
                    products: orderProducts,
                    totalAmount
                }
            ], {session}
        );

        await session.commitTransaction();

        res.status(201).json({
            message: "Order placed successfully",
            order
        })

    } catch(error) {
        await session.abortTransaction();

        res.status(400).json({
            error : error.message
        });
    } finally {
        session.endSession();
    }
}
*/


module.exports = { 
    placeOrder,
    getOrders
};
