const express = require("express");
const router = express.Router();
const orderController = require("../controllers/order.controller");
const auth = require("../middleware/auth");

router.post("/", auth, orderController.createOrder);
router.get("/", orderController.getAllOrders);
router.get("/my-orders", auth, orderController.getUserOrders);
router.get("/:id", orderController.getOrderById);
router.put("/:id/status", orderController.updateOrderStatus);
router.put("/:id/cancel", auth, orderController.cancelOrder);

module.exports = router;
