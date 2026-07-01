import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/ContextContainer';
import api from '../services/api';

const PAYMENT_METHODS = [
  { value: 'cod', label: 'COD (Bayar di Tempat)', icon: '', desc: 'Bayar langsung saat pesanan tiba' },
  { value: 'transfer_bca', label: 'Transfer BCA', icon: '', desc: 'No. Rek: 1234567890 a/n CariMakan' },
  { value: 'transfer_mandiri', label: 'Transfer Mandiri', icon: '', desc: 'No. Rek: 0987654321 a/n CariMakan' },
  { value: 'transfer_bri', label: 'Transfer BRI', icon: '', desc: 'No. Rek: 1122334455 a/n CariMakan' },
  { value: 'gopay', label: 'GoPay', icon: '', desc: 'No. GoPay: 0812-3456-7890' },
  { value: 'ovo', label: 'OVO', icon: '', desc: 'No. OVO: 0812-3456-7890' },
  { value: 'dana', label: 'DANA', icon: '', desc: 'No. DANA: 0812-3456-7890' },
];

const InputField = ({ label, error, required, children, hint }) => (
  <div>
    <label className="block text-sm font-semibold text-gray-700 mb-1.5">
      {label} {required && <span className="text-red-500">*</span>}
    </label>
    {children}
    {hint && !error && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
    {error && (
      <motion.p
        initial={{ opacity: 0, y: -4 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-xs text-red-500 mt-1 flex items-center gap-1"
      >
        <span></span> {error}
      </motion.p>
    )}
  </div>
);

const Checkout = () => {
  const { cartItems, getTotal, getTotalItems, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    customer_name: '',
    phone: '',
    address: '',
    payment_method: 'cod',
    notes: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [serverErrors, setServerErrors] = useState([]);

  const formatPrice = (num) => num.toLocaleString('id-ID');

  // Validasi form di frontend
  const validate = () => {
    const errs = {};
    if (!form.customer_name.trim() || form.customer_name.trim().length < 2)
      errs.customer_name = 'Nama lengkap minimal 2 karakter.';
    if (!form.phone.trim() || !/^[0-9+\-\s]{8,15}$/.test(form.phone.trim()))
      errs.phone = 'Nomor HP tidak valid (contoh: 0812-3456-7890).';
    if (!form.address.trim() || form.address.trim().length < 10)
      errs.address = 'Alamat pengiriman minimal 10 karakter.';
    if (!form.payment_method)
      errs.payment_method = 'Pilih metode pembayaran.';
    return errs;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    // Clear error saat user mengetik
    if (errors[name]) setErrors(prev => ({ ...prev, [name]: '' }));
    if (serverErrors.length) setServerErrors([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      // Scroll ke error pertama
      document.querySelector('.text-red-500')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    setLoading(true);
    setServerErrors([]);

    try {
      const payload = {
        ...form,
        items: cartItems.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          image_url: item.image_url,
          quantity: item.quantity,
        })),
      };

      const res = await api.post('/orders', payload);

      if (res.data.success) {
        clearCart();
        navigate('/order-success', { state: { order: res.data.order } });
      }
    } catch (err) {
      const apiErrors = err.response?.data?.errors;
      if (Array.isArray(apiErrors)) {
        setServerErrors(apiErrors);
      } else {
        setServerErrors(['Terjadi kesalahan. Coba lagi.']);
      }
    } finally {
      setLoading(false);
    }
  };

  const selectedPayment = PAYMENT_METHODS.find(p => p.value === form.payment_method);

  // Redirect ke cart jika kosong
  if (cartItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto text-center py-24">
        <div className="text-8xl mb-6"></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Keranjang Kosong</h2>
        <p className="text-gray-500 mb-8">Tambahkan makanan ke keranjang terlebih dahulu.</p>
        <Link to="/explore" className="bg-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-orange-600 transition-colors">
          Jelajahi Menu
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto w-full"
    >
      {/* Header */}
      <div className="mb-8">
        <Link to="/cart" className="text-gray-500 hover:text-primary text-sm flex items-center gap-1 mb-3 transition-colors w-fit">
           Kembali ke Keranjang
        </Link>
        <h1 className="text-3xl font-bold text-gray-900">Checkout </h1>
        <p className="text-gray-500 mt-1">{getTotalItems()} item · Total Rp {formatPrice(getTotal())}</p>
      </div>

      {/* Server Errors */}
      <AnimatePresence>
        {serverErrors.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-red-50 border border-red-200 rounded-2xl p-4 mb-6"
          >
            {serverErrors.map((err, i) => (
              <p key={i} className="text-red-600 text-sm flex items-center gap-2">
                <span></span> {err}
              </p>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Form Kiri */}
          <div className="flex-grow space-y-6">
            {/* Data Pemesan */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-bold">1</span>
                Data Pemesan
              </h2>
              <div className="space-y-4">
                <InputField label="Nama Lengkap" required error={errors.customer_name}>
                  <input
                    type="text"
                    name="customer_name"
                    value={form.customer_name}
                    onChange={handleChange}
                    placeholder="Contoh: Budi Santoso"
                    className={`w-full px-4 py-3 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-primary/30 ${
                      errors.customer_name ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-primary'
                    }`}
                  />
                </InputField>
                <InputField label="Nomor HP / WhatsApp" required error={errors.phone}
                  hint="Kami akan menghubungi melalui nomor ini">
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="Contoh: 0812-3456-7890"
                    className={`w-full px-4 py-3 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-primary/30 ${
                      errors.phone ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-primary'
                    }`}
                  />
                </InputField>
              </div>
            </div>

            {/* Alamat Pengiriman */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-bold">2</span>
                Alamat Pengiriman
              </h2>
              <div className="space-y-4">
                <InputField label="Alamat Lengkap" required error={errors.address}
                  hint="Sertakan nama jalan, nomor rumah, RT/RW, kelurahan">
                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Contoh: Jl. Soekarno Hatta No. 10, RT 03/RW 02, Rajabasa, Bandar Lampung"
                    className={`w-full px-4 py-3 rounded-xl border text-sm transition-colors outline-none focus:ring-2 focus:ring-primary/30 resize-none ${
                      errors.address ? 'border-red-400 bg-red-50' : 'border-gray-200 focus:border-primary'
                    }`}
                  />
                </InputField>
                <InputField label="Catatan untuk Penjual" error={null}
                  hint="Opsional: instruksi khusus, alergi makanan, dll">
                  <input
                    type="text"
                    name="notes"
                    value={form.notes}
                    onChange={handleChange}
                    placeholder="Contoh: Tolong sambalnya dipisah, tidak pedas"
                    className="w-full px-4 py-3 rounded-xl border border-gray-200 text-sm focus:border-primary outline-none focus:ring-2 focus:ring-primary/30 transition-colors"
                  />
                </InputField>
              </div>
            </div>

            {/* Metode Pembayaran */}
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-5 flex items-center gap-2">
                <span className="w-8 h-8 bg-primary/10 text-primary rounded-full flex items-center justify-center text-sm font-bold">3</span>
                Metode Pembayaran
              </h2>
              {errors.payment_method && (
                <p className="text-red-500 text-xs mb-3"> {errors.payment_method}</p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {PAYMENT_METHODS.map(method => (
                  <label
                    key={method.value}
                    className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                      form.payment_method === method.value
                        ? 'border-primary bg-primary/5 shadow-sm'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment_method"
                      value={method.value}
                      checked={form.payment_method === method.value}
                      onChange={handleChange}
                      className="sr-only"
                    />
                    <span className="text-2xl flex-shrink-0">{method.icon}</span>
                    <div className="min-w-0">
                      <p className={`font-semibold text-sm ${form.payment_method === method.value ? 'text-primary' : 'text-gray-800'}`}>
                        {method.label}
                      </p>
                      <p className="text-xs text-gray-400 truncate">{method.desc}</p>
                    </div>
                    {form.payment_method === method.value && (
                      <span className="ml-auto text-primary text-lg flex-shrink-0"></span>
                    )}
                  </label>
                ))}
              </div>

              {/* Info metode terpilih */}
              {selectedPayment && form.payment_method !== 'cod' && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-4 bg-blue-50 border border-blue-200 rounded-xl p-4"
                >
                  <p className="text-blue-800 text-sm font-medium"> Instruksi Pembayaran</p>
                  <p className="text-blue-700 text-sm mt-1">{selectedPayment.desc}</p>
                  <p className="text-blue-600 text-xs mt-2">
                    Setelah transfer, kirim bukti pembayaran ke WhatsApp: <strong>0812-3456-7890</strong>
                  </p>
                </motion.div>
              )}
              {form.payment_method === 'cod' && (
                <div className="mt-4 bg-green-50 border border-green-200 rounded-xl p-4">
                  <p className="text-green-800 text-sm font-medium"> COD (Bayar di Tempat)</p>
                  <p className="text-green-700 text-sm mt-1">Siapkan uang pas saat kurir tiba. Pesanan akan dikirim setelah dikonfirmasi penjual.</p>
                </div>
              )}
            </div>
          </div>

          {/* Ringkasan Kanan */}
          <div className="w-full lg:w-80 flex-shrink-0">
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 sticky top-24">
              <h3 className="font-bold text-gray-900 mb-4">Ringkasan Pesanan</h3>

              {/* Item list */}
              <div className="space-y-3 mb-4 max-h-52 overflow-y-auto pr-1">
                {cartItems.map(item => {
                  const priceNum = parseInt(String(item.price).replace(/\./g, ''), 10);
                  return (
                    <div key={item.id} className="flex items-center gap-3">
                      <img src={item.image_url} alt={item.name}
                        className="w-12 h-12 rounded-xl object-cover flex-shrink-0" />
                      <div className="flex-grow min-w-0">
                        <p className="text-sm font-medium text-gray-800 line-clamp-1">{item.name}</p>
                        <p className="text-xs text-gray-400">×{item.quantity}</p>
                      </div>
                      <p className="text-sm font-semibold text-gray-700 flex-shrink-0">
                        Rp {formatPrice(priceNum * item.quantity)}
                      </p>
                    </div>
                  );
                })}
              </div>

              <div className="border-t border-gray-100 pt-4 space-y-2 mb-5">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal ({getTotalItems()} item)</span>
                  <span>Rp {formatPrice(getTotal())}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Ongkos kirim</span>
                  <span className="text-green-600 font-medium">Gratis </span>
                </div>
                <div className="flex justify-between font-bold text-base text-gray-900 pt-2 border-t border-gray-100">
                  <span>Total Bayar</span>
                  <span className="text-primary text-lg">Rp {formatPrice(getTotal())}</span>
                </div>
              </div>

              <motion.button
                type="submit"
                disabled={loading}
                whileHover={{ scale: loading ? 1 : 1.02 }}
                whileTap={{ scale: loading ? 1 : 0.98 }}
                className={`w-full py-3.5 rounded-xl font-bold text-base transition-all duration-200 ${
                  loading
                    ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                    : 'bg-primary text-white hover:bg-orange-600 shadow-lg shadow-orange-200'
                }`}
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <svg className="animate-spin h-4 w-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                    </svg>
                    Memproses...
                  </span>
                ) : (
                  ' Konfirmasi Pesanan'
                )}
              </motion.button>

              <p className="text-xs text-gray-400 text-center mt-3">
                 Data kamu aman dan terenkripsi
              </p>
            </div>
          </div>
        </div>
      </form>
    </motion.div>
  );
};

export default Checkout;
