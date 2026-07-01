import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import api from '../services/api';

const STATUS_STEPS = [
  { key: 'pending', label: 'Menunggu Konfirmasi', icon: '' },
  { key: 'confirmed', label: 'Dikonfirmasi', icon: '' },
  { key: 'preparing', label: 'Sedang Diproses', icon: '' },
  { key: 'ready', label: 'Siap Diantar', icon: '' },
  { key: 'delivered', label: 'Telah Diterima', icon: '' },
];

const TrackOrder = () => {
  const [orderCode, setOrderCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');

  const formatPrice = (num) => num.toLocaleString('id-ID');

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!orderCode.trim()) {
      setError('Masukkan kode pesanan terlebih dahulu.');
      return;
    }

    setLoading(true);
    setError('');
    setOrder(null);

    try {
      // Kode pesanan format CMK-00001
      // Kita perlu ekstrak ID dari CMK-00001
      const match = orderCode.match(/^CMK-(\d+)$/i);
      if (!match) {
        setError('Format kode pesanan tidak valid. Contoh: CMK-00001');
        setLoading(false);
        return;
      }
      
      const orderId = parseInt(match[1], 10);
      const res = await api.get(`/orders/${orderId}`);
      
      if (res.data.success) {
        setOrder(res.data.data);
      } else {
        setError('Pesanan tidak ditemukan.');
      }
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Pesanan tidak ditemukan. Pastikan kode pesanan benar.');
      } else {
        setError('Terjadi kesalahan saat melacak pesanan. Coba lagi nanti.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-3xl mx-auto w-full py-8"
    >
      <div className="text-center mb-10">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Lacak Pesanan </h1>
        <p className="text-gray-500">Masukkan kode pesanan untuk melihat status terkini.</p>
      </div>

      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8 mb-8">
        <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-4">
          <div className="flex-grow">
            <Input
              type="text"
              placeholder="Contoh: CMK-00001"
              value={orderCode}
              onChange={(e) => {
                setOrderCode(e.target.value);
                setError('');
              }}
              className="py-3.5 text-lg"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="py-3.5 px-8 whitespace-nowrap text-base"
          >
            {loading ? 'Mencari...' : 'Lacak Sekarang'}
          </Button>
        </form>
        {error && (
          <p className="text-red-500 text-sm mt-3 flex items-center gap-1">
            <span></span> {error}
          </p>
        )}
      </div>

      <AnimatePresence>
        {order && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-6"
          >
            {/* Status Tracker */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 p-6 md:p-8">
              <h3 className="font-bold text-lg text-gray-900 mb-6 flex justify-between items-center">
                <span>Status Pesanan: <span className="text-primary">{order.order_code}</span></span>
                {order.status === 'cancelled' && (
                  <span className="bg-red-100 text-red-600 px-3 py-1 rounded-full text-sm">Dibatalkan</span>
                )}
              </h3>

              {order.status !== 'cancelled' ? (
                <div className="relative">
                  <div className="absolute left-[21px] top-[24px] bottom-[24px] w-0.5 bg-gray-200" />
                  
                  <div className="space-y-8">
                    {STATUS_STEPS.map((step, index) => {
                      const currentStepIndex = STATUS_STEPS.findIndex(s => s.key === order.status);
                      const isCompleted = index < currentStepIndex;
                      const isActive = index === currentStepIndex;
                      
                      return (
                        <div key={step.key} className="flex items-center gap-4 relative">
                          <div className={`w-11 h-11 rounded-full flex items-center justify-center text-lg flex-shrink-0 z-10 transition-colors duration-300 ${
                            isActive
                              ? 'bg-primary text-white shadow-lg shadow-orange-200 scale-110'
                              : isCompleted
                                ? 'bg-green-500 text-white'
                                : 'bg-gray-100 text-gray-400'
                          }`}>
                            {isCompleted ? '' : step.icon}
                          </div>
                          <div>
                            <p className={`font-semibold ${
                              isActive ? 'text-primary text-lg' : isCompleted ? 'text-gray-900' : 'text-gray-400'
                            }`}>
                              {step.label}
                            </p>
                            {isActive && (
                              <p className="text-sm text-gray-500 mt-0.5">Status saat ini</p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 bg-red-50 rounded-2xl border border-red-100">
                  <span className="text-5xl block mb-3"></span>
                  <p className="text-red-600 font-bold text-lg">Pesanan telah dibatalkan</p>
                  <p className="text-red-500 text-sm mt-1">Silakan hubungi kami untuk informasi lebih lanjut.</p>
                </div>
              )}
            </div>

            {/* Order Details */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-bold text-gray-800">Detail Pembelian</h3>
                <span className="text-gray-500 text-sm">{new Date(order.created_at).toLocaleString('id-ID')}</span>
              </div>
              <div className="p-6">
                <div className="space-y-4 mb-6">
                  {order.items?.map(item => (
                    <div key={item.id} className="flex items-center gap-4">
                      {item.food_image && (
                        <img src={item.food_image} alt={item.food_name} className="w-16 h-16 rounded-xl object-cover" />
                      )}
                      <div className="flex-grow">
                        <p className="font-bold text-gray-800">{item.food_name}</p>
                        <p className="text-sm text-gray-500">Rp {item.price_formatted} × {item.quantity}</p>
                      </div>
                      <p className="font-bold text-gray-700">Rp {item.subtotal_formatted}</p>
                    </div>
                  ))}
                </div>
                
                <div className="border-t border-gray-100 pt-4 flex flex-col gap-2">
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Metode Pembayaran</span>
                    <span className="font-semibold text-gray-800">{order.payment_label}</span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Alamat Pengiriman</span>
                    <span className="font-semibold text-gray-800 text-right max-w-xs">{order.address}</span>
                  </div>
                  <div className="flex justify-between items-center mt-2 pt-2 border-t border-gray-100">
                    <span className="font-bold text-gray-800">Total Pembayaran</span>
                    <span className="text-primary font-black text-xl">Rp {order.total_formatted}</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TrackOrder;
