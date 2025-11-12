const Order = require("../models/Order");
const Restaurant = require("../models/Restaurant");
const calculateDistance = require("../utils/calculateDistance");
const calculateDeliveryCharge = require("../utils/calculateDeliveryCharge");

exports.createOrder = async (req, res) => {
  try {
    const {
      restaurant,
      items,
      deliveryAddress,
      paymentMethod,
      specialInstructions,
    } = req.body;

    // Get restaurant details
    const restaurantDetails = await Restaurant.findById(restaurant);
    if (!restaurantDetails) {
      return res.status(404).json({
        success: false,
        message: "Restaurant not found",
      });
    }

    // Calculate distance
    const distance = calculateDistance(
      restaurantDetails.address.coordinates.latitude,
      restaurantDetails.address.coordinates.longitude,
      deliveryAddress.coordinates.latitude,
      deliveryAddress.coordinates.longitude
    );

    // Calculate delivery charge
    const deliveryCharge = calculateDeliveryCharge(distance);

    // Calculate subtotal
    const subtotal = items.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    // Calculate total
    const totalAmount = subtotal + deliveryCharge;

    // Create order
    const order = new Order({
      user: req.user._id, // From auth middleware
      restaurant,
      items,
      deliveryAddress,
      subtotal,
      deliveryCharge,
      totalAmount,
      distance,
      paymentMethod,
      specialInstructions,
    });

    await order.save();
    await order.populate(["user", "restaurant", "items.foodItem"]);

    res.status(201).json({
      success: true,
      message: "Order placed successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getAllOrders = async (req, res) => {
  try {
    const { status, user } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (user) filter.user = user;

    const orders = await Order.find(filter)
      .populate("user", "name email phoneNumber")
      .populate("restaurant", "name address")
      .populate("items.foodItem", "name price")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate("user", "name email phoneNumber")
      .populate("restaurant", "name address phoneNumber")
      .populate("items.foodItem", "name price image");

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    ).populate(["user", "restaurant", "items.foodItem"]);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    res.status(200).json({
      success: true,
      message: "Order status updated successfully",
      data: order,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getUserOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .populate("restaurant", "name address")
      .populate("items.foodItem", "name price image")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      data: orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.cancelOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found",
      });
    }

    if (order.status === "Delivered" || order.status === "Cancelled") {
      return res.status(400).json({
        success: false,
        message: "Cannot cancel this order",
      });
    }

    order.status = "Cancelled";
    await order.save();

    res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
