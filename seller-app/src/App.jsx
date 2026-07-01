import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import api from './services/api';

const STATUS_CONFIG = {
  pending:   { label: 'Menunggu', color: 'bg-yellow-100 text-yellow-800', dot: 'bg-yellow-500', icon: '' },
  confirmed: { label: 'Dikonfirmasi', color: 'bg-blue-100 text-blue-800', dot: 'bg-blue-500', icon: '' },
  preparing: { label: 'Diproses', color: 'bg-purple-100 text-purple-800', dot: 'bg-purple-500', icon: '' },
  ready:     { label: 'Siap Antar', color: 'bg-indigo-100 text-indigo-800', dot: 'bg-indigo-500', icon: '' },
  delivered: { label: 'Terkirim', color: 'bg-green-100 text-green-800', dot: 'bg-green-500', icon: '' },
  cancelled: { label: 'Dibatalkan', color: 'bg-red-100 text-red-800', dot: 'bg-red-500', icon: '' },
};

const NEXT_STATUS = {
  pending: 'confirmed',
  confirmed: 'preparing',
  preparing: 'ready',
  ready: 'delivered',
};

const SELLER_PASSWORD = 'admin123';

const SellerDashboard = () => {
  const [authenticated, setAuthenticated] = useState(() =>
    sessionStorage.getItem('seller_auth') === 'true'
  );
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [orderDetail, setOrderDetail] = useState(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [toast, setToast] = useState(null);

  const showToast = (msg, type = 'success') => {
    setToast({ msg, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchOrders = useCallback(async () => {
    setLoading(true);
    try {
      const params = filterStatus !== 'all' ? { status: filterStatus } : {};
      const res = await api.get('/orders', { params });
      setOrders(res.data.data || []);
    } catch {
      showToast('Gagal memuat pesanan', 'error');
    } finally {
      setLoading(false);
    }
  }, [filterStatus]);

  useEffect(() => {
    if (authenticated) fetchOrders();
  }, [authenticated, fetchOrders]);

  // Auto-refresh setiap 30 detik
  useEffect(() => {
    if (!authenticated) return;
    const interval = setInterval(fetchOrders, 30000);
    return () => clearInterval(interval);
  }, [authenticated, fetchOrders]);

  const fetchOrderDetail = async (orderId) => {
    setLoadingDetail(true);
    try {
      const res = await api.get(`/orders/${orderId}`);
      setOrderDetail(res.data.data);
    } catch {
      showToast('Gagal memuat detail', 'error');
    } finally {
      setLoadingDetail(false);
    }
  };

  const handleStatusUpdate = async (orderId, newStatus) => {
    setUpdatingId(orderId);
    try {
      await api.put(`/orders/${orderId}/status`, { status: newStatus });
      showToast(`Status diperbarui ke: ${STATUS_CONFIG[newStatus]?.label}`);
      fetchOrders();
      if (selectedOrder?.id === orderId) {
        fetchOrderDetail(orderId);
      }
    } catch {
      showToast('Gagal memperbarui status', 'error');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (password === SELLER_PASSWORD) {
      sessionStorage.setItem('seller_auth', 'true');
      setAuthenticated(true);
    } else {
      setAuthError('Password salah. Coba lagi.');
      setPassword('');
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem('seller_auth');
    setAuthenticated(false);
    setOrders([]);
  };

  // Statistik
  const stats = {
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    preparing: orders.filter(o => ['confirmed', 'preparing', 'ready'].includes(o.status)).length,
    delivered: orders.filter(o => o.status === 'delivered').length,
    revenue: orders
      .filter(o => o.status !== 'cancelled')
      .reduce((s, o) => s + parseInt(o.total_price, 10), 0),
  };

  // ─── Login Screen ───
  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto mt-16">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 text-center"
        >
          <div className="text-5xl mb-4"></div>
          <h1 className="text-2xl font-black text-gray-900 mb-1">Dashboard Penjual</h1>
          <p className="text-gray-500 text-sm mb-6">Masukkan password untuk mengakses dashboard</p>

          <form onSubmit={handleLogin}>
            <input
              type="password"
              value={password}
              onChange={e => { setPassword(e.target.value); setAuthError(''); }}
              placeholder="Masukkan password..."
              className={`w-full px-4 py-3 rounded-xl border text-center text-lg tracking-widest mb-3 outline-none focus:ring-2 focus:ring-primary/30 transition-all ${
                authError ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-primary'
              }`}
            />
            {authError && <p className="text-red-500 text-sm mb-3"> {authError}</p>}
            <button
              type="submit"
              className="w-full bg-primary text-white py-3 rounded-xl font-bold hover:bg-orange-600 transition-colors shadow-lg shadow-orange-200"
            >
              Masuk 
            </button>
          </form>
          <p className="text-gray-400 text-xs mt-4">Password default: <code className="bg-gray-100 px-2 py-0.5 rounded">admin123</code></p>
        </motion.div>
      </div>
    );
  }

  // ─── Dashboard ───
  return (
    <div className="w-full">
      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-20 right-4 z-50 px-5 py-3 rounded-xl shadow-lg text-white font-medium text-sm ${
              toast.type === 'error' ? 'bg-red-500' : 'bg-green-500'
            }`}
          >
            {toast.msg}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Dashboard Penjual </h1>
          <p className="text-gray-500 mt-1">Kelola semua pesanan masuk</p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchOrders}
            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-xl text-sm font-medium transition-colors flex items-center gap-2"
          >
             Refresh
          </button>
          <button
            onClick={handleLogout}
            className="bg-red-50 hover:bg-red-100 text-red-600 px-4 py-2 rounded-xl text-sm font-medium transition-colors"
          >
            Keluar
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
        {[
          { label: 'Total Pesanan', value: stats.total, icon: '', color: 'bg-blue-50 text-blue-700' },
          { label: 'Menunggu', value: stats.pending, icon: '', color: 'bg-yellow-50 text-yellow-700' },
          { label: 'Diproses', value: stats.preparing, icon: '', color: 'bg-purple-50 text-purple-700' },
          { label: 'Selesai', value: stats.delivered, icon: '', color: 'bg-green-50 text-green-700' },
          { label: 'Total Omset', value: `Rp ${stats.revenue.toLocaleString('id-ID')}`, icon: '', color: 'bg-orange-50 text-orange-700', wide: true },
        ].map(s => (
          <div key={s.label} className={`bg-white rounded-2xl border border-gray-100 shadow-sm p-5 ${s.wide ? 'col-span-2 lg:col-span-1' : ''}`}>
            <p className="text-gray-500 text-xs mb-2">{s.icon} {s.label}</p>
            <p className={`font-black text-2xl ${s.color.split(' ')[1]}`}>{s.value}</p>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2 mb-6">
        {[
          { value: 'all', label: 'Semua' },
          ...Object.entries(STATUS_CONFIG).map(([k, v]) => ({ value: k, label: v.label }))
        ].map(tab => (
          <button
            key={tab.value}
            onClick={() => setFilterStatus(tab.value)}
            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
              filterStatus === tab.value
                ? 'bg-primary text-white shadow-md shadow-orange-200'
                : 'bg-white border border-gray-200 text-gray-600 hover:border-primary hover:text-primary'
            }`}
          >
            {STATUS_CONFIG[tab.value]?.icon} {tab.label}
            {tab.value !== 'all' && orders.filter(o => o.status === tab.value).length > 0 && (
              <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${
                filterStatus === tab.value ? 'bg-white/30' : 'bg-gray-100'
              }`}>
                {orders.filter(o => o.status === tab.value).length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Orders Table */}
      {loading ? (
        <div className="space-y-3">
          {[1,2,3].map(i => (
            <div key={i} className="bg-white rounded-2xl border border-gray-100 h-20 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-20 bg-white rounded-2xl border border-gray-100">
          <p className="text-5xl mb-3"></p>
          <p className="text-gray-500 font-medium">Belum ada pesanan masuk</p>
        </div>
      ) : (
        <div className="space-y-3">
          {orders.map(order => {
            const cfg = STATUS_CONFIG[order.status] || STATUS_CONFIG.pending;
            const nextStatus = NEXT_STATUS[order.status];
            const nextCfg = nextStatus ? STATUS_CONFIG[nextStatus] : null;

            return (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 5 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Order Info */}
                  <div className="flex-grow min-w-0">
                    <div className="flex items-center gap-2 mb-1 flex-wrap">
                      <span className="font-black text-primary">{order.order_code}</span>
                      <span className={`text-xs font-semibold px-2.5 py-1 rounded-full flex items-center gap-1 ${cfg.color}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${cfg.dot} inline-block`} />
                        {cfg.icon} {cfg.label}
                      </span>
                    </div>
                    <p className="font-semibold text-gray-800">{order.customer_name}</p>
                    <p className="text-sm text-gray-500 truncate">{order.items_summary}</p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-400 flex-wrap">
                      <span> {order.phone}</span>
                      <span> {order.payment_label}</span>
                      <span> {new Date(order.created_at).toLocaleString('id-ID')}</span>
                    </div>
                  </div>

                  {/* Price & Actions */}
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <div className="text-right">
                      <p className="font-black text-primary text-lg">Rp {order.total_formatted}</p>
                      <p className="text-xs text-gray-400">{order.total_items} item</p>
                    </div>

                    {/* Action Buttons */}
                    <div className="flex flex-col gap-2">
                      <button
                        onClick={() => {
                          setSelectedOrder(order);
                          fetchOrderDetail(order.id);
                        }}
                        className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors"
                      >
                         Detail
                      </button>

                      {nextStatus && order.status !== 'cancelled' && (
                        <button
                          onClick={() => handleStatusUpdate(order.id, nextStatus)}
                          disabled={updatingId === order.id}
                          className="bg-primary hover:bg-orange-600 text-white px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                        >
                          {updatingId === order.id ? '...' : ` ${nextCfg?.label}`}
                        </button>
                      )}

                      {order.status === 'pending' && (
                        <button
                          onClick={() => handleStatusUpdate(order.id, 'cancelled')}
                          disabled={updatingId === order.id}
                          className="bg-red-50 hover:bg-red-100 text-red-600 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors disabled:opacity-50"
                        >
                           Tolak
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Detail Modal */}
      <AnimatePresence>
        {selectedOrder && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4"
            onClick={() => { setSelectedOrder(null); setOrderDetail(null); }}
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              onClick={e => e.stopPropagation()}
              className="bg-white rounded-3xl shadow-2xl max-w-lg w-full max-h-[80vh] overflow-y-auto"
            >
              {/* Modal Header */}
              <div className="p-6 border-b border-gray-100 flex justify-between items-center sticky top-0 bg-white rounded-t-3xl">
                <div>
                  <h2 className="font-black text-primary text-xl">{selectedOrder.order_code}</h2>
                  <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${STATUS_CONFIG[selectedOrder.status]?.color}`}>
                    {STATUS_CONFIG[selectedOrder.status]?.icon} {STATUS_CONFIG[selectedOrder.status]?.label}
                  </span>
                </div>
                <button onClick={() => { setSelectedOrder(null); setOrderDetail(null); }}
                  className="w-8 h-8 rounded-full bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-gray-600 transition-colors">
                  
                </button>
              </div>

              {/* Modal Body */}
              <div className="p-6 space-y-5">
                {loadingDetail ? (
                  <div className="space-y-3 animate-pulse">
                    {[1,2,3].map(i => <div key={i} className="h-8 bg-gray-200 rounded" />)}
                  </div>
                ) : orderDetail ? (
                  <>
                    {/* Customer Info */}
                    <div className="bg-gray-50 rounded-xl p-4 space-y-2 text-sm">
                      <p><span className="text-gray-400">Nama:</span> <strong>{orderDetail.customer_name}</strong></p>
                      <p><span className="text-gray-400">HP:</span> <strong>{orderDetail.phone}</strong></p>
                      <p><span className="text-gray-400">Alamat:</span> <strong>{orderDetail.address}</strong></p>
                      <p><span className="text-gray-400">Pembayaran:</span> <strong>{orderDetail.payment_label}</strong></p>
                      {orderDetail.notes && <p><span className="text-gray-400">Catatan:</span> <strong className="text-orange-600">{orderDetail.notes}</strong></p>}
                      <p><span className="text-gray-400">Waktu:</span> <strong>{new Date(orderDetail.created_at).toLocaleString('id-ID')}</strong></p>
                    </div>

                    {/* Items */}
                    <div>
                      <h4 className="font-bold text-gray-800 mb-3">Item Pesanan</h4>
                      <div className="space-y-3">
                        {orderDetail.items?.map(item => (
                          <div key={item.id} className="flex items-center gap-3">
                            {item.food_image && (
                              <img src={item.food_image} alt={item.food_name}
                                className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                            )}
                            <div className="flex-grow">
                              <p className="font-semibold text-gray-800 text-sm">{item.food_name}</p>
                              <p className="text-xs text-gray-400">Rp {item.price_formatted} × {item.quantity}</p>
                            </div>
                            <p className="font-bold text-gray-700">Rp {item.subtotal_formatted}</p>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Total */}
                    <div className="border-t pt-3 flex justify-between items-center">
                      <span className="font-bold text-gray-800">Total</span>
                      <span className="font-black text-primary text-xl">Rp {orderDetail.total_formatted}</span>
                    </div>

                    {/* Update Status */}
                    {orderDetail.status !== 'delivered' && orderDetail.status !== 'cancelled' && (
                      <div>
                        <h4 className="font-bold text-gray-800 mb-2">Update Status</h4>
                        <div className="flex flex-wrap gap-2">
                          {Object.keys(STATUS_CONFIG)
                            .filter(s => s !== orderDetail.status)
                            .map(s => (
                              <button
                                key={s}
                                onClick={() => handleStatusUpdate(orderDetail.id, s)}
                                disabled={updatingId === orderDetail.id}
                                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                                  s === 'cancelled'
                                    ? 'bg-red-50 text-red-600 hover:bg-red-100'
                                    : 'bg-primary/10 text-primary hover:bg-primary/20'
                                } disabled:opacity-50`}
                              >
                                {STATUS_CONFIG[s]?.icon} {STATUS_CONFIG[s]?.label}
                              </button>
                            ))}
                        </div>
                      </div>
                    )}
                  </>
                ) : null}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default SellerDashboard;
