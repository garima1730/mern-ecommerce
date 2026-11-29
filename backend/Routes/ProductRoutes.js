
const productRoute = require("express").Router();
const asyncHandler = require("express-async-handler");
const Product = require("../Models/ProductModel");
const { protect, admin } = require("../Middleware/AuthMiddleware");

// Escape special characters in search input
const escapeRegex = (value) =>
  String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// @desc    Get all products with search, filters, sorting and pagination
// @route   GET /api/products
// @access  Public
productRoute.get(
  "/",
  asyncHandler(async (req, res) => {
    const pageSize = 9;
    const page = Math.max(1, Number(req.query.pageNumber) || 1);

    const {
      keyword,
      category,
      brand,
      minPrice,
      maxPrice,
      sort,
    } = req.query;

    const filters = {};

    // Search by product name or brand
    if (keyword) {
      const searchRegex = new RegExp(escapeRegex(keyword), "i");

      filters.$or = [
        { name: searchRegex },
        { brand: searchRegex },
      ];
    }

    // Filter by category
    if (category && category !== "All") {
      filters.category = new RegExp(
        `^${escapeRegex(category)}$`,
        "i"
      );
    }

    // Filter by brand
    if (brand && brand !== "All") {
      filters.brand = new RegExp(
        `^${escapeRegex(brand)}$`,
        "i"
      );
    }

    // Filter by minimum price
    if (minPrice !== undefined && minPrice !== "") {
      const minimum = Number(minPrice);

      if (Number.isFinite(minimum)) {
        filters.price = {
          ...filters.price,
          $gte: minimum,
        };
      }
    }

    // Filter by maximum price
    if (maxPrice !== undefined && maxPrice !== "") {
      const maximum = Number(maxPrice);

      if (Number.isFinite(maximum)) {
        filters.price = {
          ...filters.price,
          $lte: maximum,
        };
      }
    }

    // Sorting
    let sortOption = { createdAt: -1 };

    if (sort === "price-low") {
      sortOption = { price: 1 };
    } else if (sort === "price-high") {
      sortOption = { price: -1 };
    } else if (sort === "rating") {
      sortOption = { rating: -1 };
    } else if (sort === "newest") {
      sortOption = { createdAt: -1 };
    }

    // Fetch products
    const total = await Product.countDocuments(filters);

    const products = await Product.find(filters)
      .sort(sortOption)
      .skip(pageSize * (page - 1))
      .limit(pageSize);

    // Fetch all available categories for the frontend
    const categories = await Product.distinct("category", {
      category: { $nin: ["", null] },
    });

    res.json({
      products,
      categories,
      page,
      pages: Math.ceil(total / pageSize),
      total,
    });
  })
);

// @desc    Get all products for admin
// @route   GET /api/products/all
// @access  Private/Admin
productRoute.get(
  "/all",
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const products = await Product.find({});
    res.json(products);
  })
);

// @desc    Get a single product
// @route   GET /api/products/:id
// @access  Public
productRoute.get(
  "/:id",
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (product) {
      res.json(product);
    } else {
      res.status(404);
      throw new Error("Product not found");
    }
  })
);

// @desc    Create a product review
// @route   POST /api/products/:id/review
// @access  Private
productRoute.post(
  "/:id/review",
  protect,
  asyncHandler(async (req, res) => {
    const { rating, comment } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    const alreadyReviewed = product.reviews.find(
      (review) => review.user.toString() === req.user._id.toString()
    );

    if (alreadyReviewed) {
      res.status(400);
      throw new Error("Product already reviewed");
    }

    const review = {
      name: req.user.name,
      rating: Number(rating),
      comment,
      user: req.user._id,
    };

    product.reviews.push(review);

    product.numReviews = product.reviews.length;

    product.rating =
      product.reviews.reduce(
        (sum, item) => sum + item.rating,
        0
      ) / product.reviews.length;

    await product.save();

    res.status(201).json({
      message: "Review added successfully",
    });
  })
);

// @desc    Delete a product
// @route   DELETE /api/products/:id
// @access  Private/Admin
productRoute.delete(
  "/:id",
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    await Product.deleteOne({ _id: product._id });

    res.json({
      message: "Product removed successfully",
    });
  })
);

// @desc    Create a product
// @route   POST /api/products
// @access  Private/Admin
productRoute.post(
  "/",
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const {
      name,
      brand,
      category,
      price,
      description,
      image,
      countInStock,
    } = req.body;

    const product = new Product({
      name,
      brand,
      category,
      price,
      description,
      image,
      countInStock,
      rating: 0,
      numReviews: 0,
      reviews: [],
    });

    const createdProduct = await product.save();

    res.status(201).json(createdProduct);
  })
);

// @desc    Update a product
// @route   PUT /api/products/:id
// @access  Private/Admin
productRoute.put(
  "/:id",
  protect,
  admin,
  asyncHandler(async (req, res) => {
    const {
      name,
      brand,
      category,
      price,
      description,
      image,
      countInStock,
    } = req.body;

    const product = await Product.findById(req.params.id);

    if (!product) {
      res.status(404);
      throw new Error("Product not found");
    }

    product.name = name ?? product.name;
    product.brand = brand ?? product.brand;
    product.category = category ?? product.category;
    product.price = price ?? product.price;
    product.description = description ?? product.description;
    product.image = image ?? product.image;
    product.countInStock = countInStock ?? product.countInStock;

    const updatedProduct = await product.save();

    res.json(updatedProduct);
  })
);

module.exports = productRoute;
