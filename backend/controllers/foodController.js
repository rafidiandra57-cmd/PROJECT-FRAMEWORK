const db = require('../config/db');

// Helper: format harga integer ke "25.000"
const formatPrice = (price) => parseInt(price, 10).toLocaleString('id-ID');

const mapFood = (row) => ({
  id: row.id,
  name: row.name,
  description: row.description,
  price: formatPrice(row.price),
  rating: parseFloat(row.rating),
  reviews: row.reviews,
  image_url: row.image_url,
  isPopular: row.isPopular === 1 || row.isPopular === true,
  category: row.category,
  restaurant: {
    name: row.restaurant_name,
    address: row.restaurant_address,
    openTime: row.restaurant_openTime,
  },
});

// ─── GET /api/foods ─── Semua makanan (dengan pagination & filter)
exports.getAllFoods = async (req, res) => {
  try {
    const { category, search, page = 1, limit = 12 } = req.query;
    const offset = (Math.max(1, parseInt(page)) - 1) * Math.min(50, parseInt(limit));
    const pageLimit = Math.min(50, parseInt(limit));

    let baseQuery = 'FROM foods';
    const queryParams = [];
    const conditions = [];

    if (category && category !== 'Semua') {
      conditions.push('category = ?');
      queryParams.push(category);
    }
    if (search) {
      conditions.push('(name LIKE ? OR description LIKE ?)');
      queryParams.push(`%${search}%`, `%${search}%`);
    }
    if (conditions.length > 0) baseQuery += ' WHERE ' + conditions.join(' AND ');

    // Total count untuk pagination
    const [countResult] = await db.query(`SELECT COUNT(*) AS total ${baseQuery}`, queryParams);
    const total = countResult[0].total;
    const totalPages = Math.ceil(total / pageLimit);

    // Data
    const [rows] = await db.query(
      `SELECT * ${baseQuery} ORDER BY isPopular DESC, rating DESC LIMIT ? OFFSET ?`,
      [...queryParams, pageLimit, offset]
    );

    res.json({
      data: rows.map(mapFood),
      meta: {
        total,
        page: parseInt(page),
        limit: pageLimit,
        totalPages,
        hasNext: parseInt(page) < totalPages,
        hasPrev: parseInt(page) > 1,
      },
    });
  } catch (error) {
    console.error('Error fetching foods:', error);
    res.status(500).json({ message: 'Server error while fetching foods' });
  }
};

// ─── GET /api/foods/popular ───
exports.getPopularFoods = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT * FROM foods WHERE isPopular = TRUE ORDER BY rating DESC LIMIT 6'
    );
    res.json(rows.map(mapFood));
  } catch (error) {
    console.error('Error fetching popular foods:', error);
    res.status(500).json({ message: 'Server error while fetching popular foods' });
  }
};

// ─── GET /api/foods/categories ─── Daftar kategori
exports.getCategories = async (req, res) => {
  try {
    const [rows] = await db.query(
      'SELECT category, COUNT(*) AS count FROM foods GROUP BY category ORDER BY count DESC'
    );
    res.json(rows);
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// ─── GET /api/foods/:id ───
exports.getFoodById = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM foods WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Food not found' });
    res.json(mapFood(rows[0]));
  } catch (error) {
    console.error('Error fetching food detail:', error);
    res.status(500).json({ message: 'Server error while fetching food detail' });
  }
};

// ─── POST /api/foods ─── Tambah makanan (admin/seller)
exports.createFood = async (req, res) => {
  try {
    const { name, description, price, image_url, isPopular, category,
            restaurant_name, restaurant_address, restaurant_openTime } = req.body;

    // Validasi
    const errors = [];
    if (!name || name.trim().length < 2) errors.push('Nama makanan minimal 2 karakter.');
    if (!description || description.trim().length < 10) errors.push('Deskripsi minimal 10 karakter.');
    if (!price || isNaN(parseInt(price)) || parseInt(price) < 500) errors.push('Harga tidak valid (min Rp 500).');
    if (!category) errors.push('Kategori wajib diisi.');
    if (!restaurant_name || restaurant_name.trim().length < 2) errors.push('Nama restoran wajib diisi.');
    if (errors.length > 0) return res.status(400).json({ success: false, errors });

    const [result] = await db.query(
      `INSERT INTO foods (name, description, price, rating, reviews, image_url, isPopular, category,
        restaurant_name, restaurant_address, restaurant_openTime)
       VALUES (?, ?, ?, 0.0, 0, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(), description.trim(), parseInt(price),
        image_url || null,
        isPopular ? 1 : 0,
        category,
        restaurant_name.trim(),
        restaurant_address?.trim() || null,
        restaurant_openTime?.trim() || null,
      ]
    );

    const [newFood] = await db.query('SELECT * FROM foods WHERE id = ?', [result.insertId]);
    res.status(201).json({ success: true, message: 'Makanan berhasil ditambahkan!', data: mapFood(newFood[0]) });
  } catch (error) {
    console.error('Error creating food:', error);
    res.status(500).json({ success: false, errors: ['Gagal menambahkan makanan.'] });
  }
};

// ─── DELETE /api/foods/:id ─── Hapus makanan (admin/seller)
exports.deleteFood = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT id, name FROM foods WHERE id = ?', [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ success: false, errors: ['Makanan tidak ditemukan.'] });

    await db.query('DELETE FROM foods WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: `"${rows[0].name}" berhasil dihapus.` });
  } catch (error) {
    console.error('Error deleting food:', error);
    res.status(500).json({ success: false, errors: ['Gagal menghapus makanan.'] });
  }
};
