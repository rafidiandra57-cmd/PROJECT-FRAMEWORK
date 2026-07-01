const db = require('../config/db');

// Format harga ke string "25.000"
const formatPrice = (price) => parseInt(price, 10).toLocaleString('id-ID');

// Label metode pembayaran
const paymentLabels = {
  cod: 'COD (Bayar di Tempat)',
  transfer_bca: 'Transfer Bank BCA',
  transfer_mandiri: 'Transfer Bank Mandiri',
  transfer_bri: 'Transfer Bank BRI',
  gopay: 'GoPay',
  ovo: 'OVO',
  dana: 'DANA',
};

// Label status
const statusLabels = {
  pending: 'Menunggu Konfirmasi',
  confirmed: 'Dikonfirmasi',
  preparing: 'Sedang Diproses',
  ready: 'Siap Diantar',
  delivered: 'Telah Diterima',
  cancelled: 'Dibatalkan',
};

// ─── POST /api/orders ─── Buat pesanan baru
exports.createOrder = async (req, res) => {
  const conn = await db.getConnection();
  try {
    const { customer_name, phone, address, payment_method, notes, items } = req.body;

    // Validasi field wajib
    const errors = [];
    if (!customer_name || customer_name.trim().length < 2)
      errors.push('Nama lengkap minimal 2 karakter.');
    if (!phone || !/^[0-9+\-\s]{8,15}$/.test(phone.trim()))
      errors.push('Nomor HP tidak valid (8-15 digit).');
    if (!address || address.trim().length < 10)
      errors.push('Alamat pengiriman minimal 10 karakter.');
    if (!payment_method || !paymentLabels[payment_method])
      errors.push('Metode pembayaran tidak valid.');
    if (!items || !Array.isArray(items) || items.length === 0)
      errors.push('Keranjang belanja kosong.');

    if (errors.length > 0) {
      return res.status(400).json({ success: false, errors });
    }

    // Hitung total dari item (validasi server-side)
    let total = 0;
    for (const item of items) {
      const priceNum = parseInt(String(item.price).replace(/\./g, ''), 10);
      if (isNaN(priceNum) || priceNum <= 0) {
        return res.status(400).json({ success: false, errors: ['Harga item tidak valid.'] });
      }
      if (!item.quantity || item.quantity < 1 || item.quantity > 99) {
        return res.status(400).json({ success: false, errors: ['Jumlah item tidak valid.'] });
      }
      total += priceNum * item.quantity;
    }

    await conn.beginTransaction();

    // Insert order
    const [orderResult] = await conn.query(
      `INSERT INTO orders (customer_name, phone, address, payment_method, notes, total_price, status)
       VALUES (?, ?, ?, ?, ?, ?, 'pending')`,
      [
        customer_name.trim(),
        phone.trim(),
        address.trim(),
        payment_method,
        notes ? notes.trim() : null,
        total,
      ]
    );
    const orderId = orderResult.insertId;
    const orderCode = `CMK-${String(orderId).padStart(5, '0')}`;
    await conn.query('UPDATE orders SET order_code = ? WHERE id = ?', [orderCode, orderId]);

    // Insert order items
    for (const item of items) {
      const priceNum = parseInt(String(item.price).replace(/\./g, ''), 10);
      await conn.query(
        `INSERT INTO order_items (order_id, food_id, food_name, food_image, food_price, quantity, subtotal)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          orderId,
          item.id || null,
          item.name,
          item.image_url || null,
          priceNum,
          item.quantity,
          priceNum * item.quantity,
        ]
      );
    }

    await conn.commit();

    // Automasi status pesanan (karena admin dihilangkan)
    const updateStatus = (status, delay) => {
      setTimeout(async () => {
        try {
          await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, orderId]);
        } catch (e) {
          console.error(`Error auto-updating status to ${status}:`, e);
        }
      }, delay);
    };

    // Jadwalkan perubahan status
    updateStatus('confirmed', 5000);
    updateStatus('preparing', 10000);
    updateStatus('ready', 15000);
    updateStatus('delivered', 20000);

    res.status(201).json({
      success: true,
      message: 'Pesanan berhasil dibuat!',
      order: {
        id: orderId,
        order_code: orderCode,
        customer_name: customer_name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        payment_method,
        payment_label: paymentLabels[payment_method],
        notes: notes || null,
        total_price: total,
        total_formatted: formatPrice(total),
        status: 'pending',
        status_label: statusLabels['pending'],
        items_count: items.reduce((s, i) => s + i.quantity, 0),
      },
    });
  } catch (error) {
    await conn.rollback();
    console.error('Error creating order:', error);
    res.status(500).json({ success: false, errors: ['Gagal membuat pesanan. Coba lagi.'] });
  } finally {
    conn.release();
  }
};

// ─── GET /api/orders ─── Semua pesanan (untuk penjual)
exports.getAllOrders = async (req, res) => {
  try {
    const { status } = req.query;
    let query = `
      SELECT o.*, 
             GROUP_CONCAT(f.name ORDER BY oi.id SEPARATOR ', ') AS items_summary,
             SUM(oi.quantity) AS total_items
      FROM orders o
      LEFT JOIN order_items oi ON o.id = oi.order_id
      LEFT JOIN foods f ON oi.food_id = f.id
    `;
    const params = [];
    if (status && status !== 'all') {
      query += ' WHERE o.status = ?';
      params.push(status);
    }
    query += ' GROUP BY o.id ORDER BY o.created_at DESC';

    const [rows] = await db.query(query, params);

    const orders = rows.map(row => ({
      id: row.id,
      order_code: row.order_code || `CMK-${String(row.id).padStart(5, '0')}`,
      customer_name: row.customer_name,
      phone: row.phone,
      address: row.address,
      payment_method: row.payment_method,
      payment_label: paymentLabels[row.payment_method] || row.payment_method,
      notes: row.notes,
      total_price: row.total_price,
      total_formatted: formatPrice(row.total_price),
      status: row.status,
      status_label: statusLabels[row.status] || row.status,
      items_summary: row.items_summary,
      total_items: row.total_items,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    res.json({ success: true, data: orders, total: orders.length });
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ success: false, errors: ['Gagal memuat pesanan.'] });
  }
};

// ─── GET /api/orders/:id ─── Detail pesanan
exports.getOrderById = async (req, res) => {
  try {
    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) {
      return res.status(404).json({ success: false, errors: ['Pesanan tidak ditemukan.'] });
    }
    const order = orders[0];
    const [items] = await db.query(`
      SELECT oi.*, f.name AS food_name, f.image_url AS food_image, oi.price AS food_price, (oi.quantity * oi.price) AS subtotal
      FROM order_items oi
      JOIN foods f ON oi.food_id = f.id
      WHERE oi.order_id = ?
    `, [req.params.id]);

    res.json({
      success: true,
      data: {
        ...order,
        order_code: `CMK-${String(order.id).padStart(5, '0')}`,
        payment_label: paymentLabels[order.payment_method] || order.payment_method,
        total_formatted: formatPrice(order.total_price),
        status_label: statusLabels[order.status] || order.status,
        items: items.map(item => ({
          ...item,
          price_formatted: formatPrice(item.food_price),
          subtotal_formatted: formatPrice(item.subtotal),
        })),
      },
    });
  } catch (error) {
    console.error('Error fetching order:', error);
    res.status(500).json({ success: false, errors: ['Gagal memuat detail pesanan.'] });
  }
};

// ─── PUT /api/orders/:id/status ─── Update status pesanan (penjual)
exports.updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'delivered', 'cancelled'];

    if (!status || !validStatuses.includes(status)) {
      return res.status(400).json({ success: false, errors: ['Status tidak valid.'] });
    }

    const [orders] = await db.query('SELECT * FROM orders WHERE id = ?', [req.params.id]);
    if (orders.length === 0) {
      return res.status(404).json({ success: false, errors: ['Pesanan tidak ditemukan.'] });
    }

    await db.query('UPDATE orders SET status = ? WHERE id = ?', [status, req.params.id]);

    res.json({
      success: true,
      message: `Status pesanan diperbarui ke: ${statusLabels[status]}`,
      data: {
        id: parseInt(req.params.id),
        status,
        status_label: statusLabels[status],
      },
    });
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ success: false, errors: ['Gagal memperbarui status.'] });
  }
};
