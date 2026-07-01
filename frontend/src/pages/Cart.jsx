import { motion, AnimatePresence } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/ContextContainer';
import Button from '../components/common/Button';

const Cart = () => {
  const { cartItems, removeFromCart, updateQuantity, clearCart, getTotal, getTotalItems } = useCart();
  const navigate = useNavigate();

  const formatPrice = (num) => num.toLocaleString('id-ID');

  const handleCheckout = () => {
    navigate('/checkout');
  };

  if (cartItems.length === 0) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-3xl mx-auto w-full text-center py-24"
      >
        <div className="text-8xl mb-6"></div>
        <h2 className="text-2xl font-bold text-gray-800 mb-3">Keranjang Kamu Kosong</h2>
        <p className="text-gray-500 mb-8">Yuk, mulai tambahkan makanan favoritmu!</p>
        <Link to="/explore">
          <Button variant="primary" className="px-10 py-3 text-base">
            Jelajahi Menu
          </Button>
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto w-full"
    >
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Keranjang Belanja </h1>
          <p className="text-gray-500 mt-1">{getTotalItems()} item dalam keranjang</p>
        </div>
        <button
          onClick={clearCart}
          className="text-red-400 hover:text-red-600 text-sm font-medium transition-colors flex items-center gap-1"
        >
           Kosongkan
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* List Item Keranjang */}
        <div className="flex-grow space-y-4">
          <AnimatePresence>
            {cartItems.map(item => {
              const priceNum = typeof item.price === 'string'
                ? parseInt(item.price.replace(/\./g, ''), 10)
                : Number(item.price);
              const subtotal = priceNum * item.quantity;

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: 20, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex items-center gap-5"
                >
                  {/* Gambar */}
                  <Link to={`/detail/${item.id}`}>
                    <img
                      src={item.image_url}
                      alt={item.name}
                      className="w-20 h-20 rounded-xl object-cover flex-shrink-0 hover:scale-105 transition-transform"
                    />
                  </Link>

                  {/* Info */}
                  <div className="flex-grow min-w-0">
                    <Link to={`/detail/${item.id}`} className="hover:text-primary transition-colors">
                      <h3 className="font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                    </Link>
                    {item.restaurant?.name && (
                      <p className="text-gray-400 text-xs mt-0.5">{item.restaurant.name}</p>
                    )}
                    <p className="text-primary font-bold mt-1">Rp {item.price}</p>
                  </div>

                  {/* Quantity Control */}
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold hover:bg-red-100 hover:text-red-600 transition-colors"
                    >
                      −
                    </button>
                    <span className="w-8 text-center font-semibold">{item.quantity}</span>
                    <button
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                      className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center font-bold hover:bg-orange-100 hover:text-primary transition-colors"
                    >
                      +
                    </button>
                  </div>

                  {/* Subtotal & Hapus */}
                  <div className="text-right flex-shrink-0">
                    <p className="font-bold text-gray-800">Rp {formatPrice(subtotal)}</p>
                    <button
                      onClick={() => removeFromCart(item.id)}
                      className="text-red-400 hover:text-red-600 text-xs mt-1 transition-colors"
                    >
                      Hapus
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="w-full lg:w-80 flex-shrink-0">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 sticky top-24">
            <h3 className="font-bold text-lg mb-5 text-gray-900">Ringkasan Pesanan</h3>

            <div className="space-y-3 mb-5">
              {cartItems.map(item => {
                const priceNum = typeof item.price === 'string'
                  ? parseInt(item.price.replace(/\./g, ''), 10)
                  : Number(item.price);
                return (
                  <div key={item.id} className="flex justify-between text-sm text-gray-600">
                    <span className="line-clamp-1 flex-1 mr-2">{item.name} ×{item.quantity}</span>
                    <span className="flex-shrink-0">Rp {formatPrice(priceNum * item.quantity)}</span>
                  </div>
                );
              })}
            </div>

            <div className="border-t border-gray-100 pt-4 mb-6">
              <div className="flex justify-between text-sm text-gray-500 mb-2">
                <span>Subtotal ({getTotalItems()} item)</span>
                <span>Rp {formatPrice(getTotal())}</span>
              </div>
              <div className="flex justify-between text-sm text-gray-500 mb-3">
                <span>Ongkos kirim</span>
                <span className="text-green-600 font-medium">Gratis </span>
              </div>
              <div className="flex justify-between font-bold text-lg text-gray-900">
                <span>Total</span>
                <span className="text-primary">Rp {formatPrice(getTotal())}</span>
              </div>
            </div>

            <Button
              variant="primary"
              className="w-full py-3 text-base"
              onClick={handleCheckout}
            >
              Lanjut ke Checkout 
            </Button>

            <Link to="/explore" className="block text-center text-sm text-gray-500 hover:text-primary mt-4 transition-colors">
              + Tambah Menu Lagi
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Cart;
