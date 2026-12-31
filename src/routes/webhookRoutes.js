const express = require('express');
const router = express.Router();

router.post(
    '/razorpay',
    express.raw({ type: 'application/json' }),
    (req, res) => {
        console.log("Webhook received:");
        console.log(req.body.toString());

        res.status(200).json({
            message: 'Webhook received successfully',
        })
    }

);

module.exports = router;