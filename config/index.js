require('dotenv').config();

exports.config = {
    port : process.env.PORT || 5000,
    dburl : process.env.MONGODB_URI,
    jwt_secret_key : process.env.JWT_SECRET,
    key_id : process.env.RAZORPAY_KEY_ID,
    key_secret : process.env.RAZORPAY_KEY_SECRET
}
