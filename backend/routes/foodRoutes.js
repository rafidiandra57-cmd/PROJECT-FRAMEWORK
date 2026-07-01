const express = require('express');
const router = express.Router();
const foodController = require('../controllers/foodController');

router.get('/popular', foodController.getPopularFoods);
router.get('/categories', foodController.getCategories);
router.get('/', foodController.getAllFoods);
router.get('/:id', foodController.getFoodById);
router.post('/', foodController.createFood);
router.delete('/:id', foodController.deleteFood);

module.exports = router;
