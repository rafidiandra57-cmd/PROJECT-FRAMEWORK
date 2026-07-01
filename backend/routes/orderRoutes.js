const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const orderController = require('../controllers/orderController');

const orderLimiter = rateLimit({
  windowMs: 10 * 60 * 1000, // 10 menit
  max: 10,
  message: { error: 'Terlalu banyak pesanan. Coba lagi dalam 10 menit.' },
});

// Customer
router.post('/', orderLimiter, orderController.createOrder);           // Buat pesanan baru
router.get('/:id', orderController.getOrderById);        // Detail pesanan

// Seller / Admin
router.get('/', orderController.getAllOrders);            // Semua pesanan
router.put('/:id/status', orderController.updateOrderStatus); // Update status

module.exports = router;
