import { useLocation, Link, Navigate } from 'react-router-dom';
import { motion } from 'framer-motion';



const OrderSuccess = () => {
  const { state } = useLocation();
  const order = state?.order;

  if (!order) return <Navigate to="/" replace />;

  const isTransfer = order.payment_method !== 'cod';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      className="max-w-2xl mx-auto w-full py-8"
    >
      {/* Success Header */}
      <div className="text-center mb-8">
        <motion.div
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
          className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
        >
          <span className="text-5xl"></span>
        </motion.div>
        <h1 className="text-3xl font-black text-gray-900 mb-2">Pesanan Berhasil!</h1>
        <p className="text-gray-500">Terima kasih telah memesan di CariMakan</p>

        <div className="mt-4 inline-flex items-center gap-2 bg-orange-50 border border-orange-200 px-5 py-2 rounded-full">
          <span className="text-gray-600 text-sm">Kode Pesanan:</span>
          <span className="text-primary font-black text-lg tracking-wider">{order.order_code}</span>
        </div>
      </div>

      {/* Detail Pesanan */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden mb-6">
        <div className="px-6 py-4 bg-gray-50 border-b border-gray-100">
          <h2 className="font-bold text-gray-800">Detail Pesanan</h2>
        </div>
        <div className="p-6 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-gray-400 text-xs mb-1">Nama Pemesan</p>
              <p className="font-semibold text-gray-800">{order.customer_name}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1">Nomor HP</p>
              <p className="font-semibold text-gray-800">{order.phone}</p>
            </div>
            <div className="col-span-2">
              <p className="text-gray-400 text-xs mb-1">Alamat Pengiriman</p>
              <p className="font-semibold text-gray-800">{order.address}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1">Metode Pembayaran</p>
              <p className="font-semibold text-gray-800">{order.payment_label}</p>
            </div>
            <div>
              <p className="text-gray-400 text-xs mb-1">Jumlah Item</p>
              <p className="font-semibold text-gray-800">{order.items_count} item</p>
            </div>
          </div>

          <div className="border-t border-gray-100 pt-4 flex justify-between items-center">
            <span className="font-bold text-gray-800">Total Pembayaran</span>
            <span className="text-primary font-black text-xl">Rp {order.total_formatted}</span>
          </div>
        </div>
      </div>

      {/* Instruksi Pembayaran Transfer */}
      {isTransfer && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-6"
        >
          <h3 className="font-bold text-blue-900 mb-3 flex items-center gap-2">
            <span></span> Instruksi Pembayaran Transfer
          </h3>
          <ol className="space-y-2 text-sm text-blue-800">
            <li className="flex gap-2"><span className="font-bold">1.</span> Transfer ke rekening sesuai metode yang dipilih: <strong>{order.payment_label}</strong></li>
            <li className="flex gap-2"><span className="font-bold">2.</span> Total transfer: <strong>Rp {order.total_formatted}</strong></li>
            <li className="flex gap-2"><span className="font-bold">3.</span> Kirim bukti transfer via WhatsApp ke: <strong>0812-3456-7890</strong></li>
            <li className="flex gap-2"><span className="font-bold">4.</span> Sertakan kode pesanan: <strong className="text-primary">{order.order_code}</strong></li>
          </ol>
          <p className="text-blue-600 text-xs mt-3 bg-blue-100 rounded-lg p-2">
             Pesanan akan dikonfirmasi dalam 1x15 menit setelah bukti transfer diterima.
          </p>
        </motion.div>
      )}


      {/* Tombol Aksi */}
      <div className="flex flex-col sm:flex-row gap-3">
        <Link
          to="/"
          className="flex-1 text-center py-3 px-6 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all duration-200"
        >
          Kembali ke Beranda
        </Link>
        <Link
          to="/explore"
          className="flex-1 text-center py-3 px-6 rounded-xl bg-primary text-white font-semibold hover:bg-orange-600 transition-all duration-200 shadow-lg shadow-orange-200"
        >
          Pesan Lagi 
        </Link>
      </div>
    </motion.div>
  );
};

export default OrderSuccess;
