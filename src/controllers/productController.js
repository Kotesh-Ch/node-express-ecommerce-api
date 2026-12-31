const { Product } = require('../models/Product');

const getAllProducts = async (req, res) => {
    try {
        const products = await Product.find();
        res.status(200).json(products);

    } catch(error) {
        res.status(500).json({Error: error.message});
    }
}

const filterProducts = async (req, res) => {
    try {
        const { keyword, category, sort } = req.query;

        const filter = {};

        if(keyword) {
            filter.name = {
                $regex : keyword,
                $options : "i"
            } 
        }

        if(category) {
            filter.category = {
                $regex : `^${category}$`,
                $options :"i"
            }
        }

        const sortOption = {};

        if (sort) {
            const sortBy = sort.toLowerCase();
            if (sortBy === "low") {
                sortOption.price = 1;
            } else if (sortBy === "high") {
                sortOption.price = -1;
            } else if (sortBy === "newest") {
                sortOption._id = -1;
            }
        }


        const products = await Product.find(filter).sort(sortOption);

        if(products.length === 0) {
            return res.status(404).json({message: "Sorry, this kind of products not available right now"});
        }

        res.status(200).json({
            count : products.length,
            products
        });

    } catch(error) {
        res.status(500).json({message: error.message});
    }
};

module.exports = {
    getAllProducts,
    filterProducts
}