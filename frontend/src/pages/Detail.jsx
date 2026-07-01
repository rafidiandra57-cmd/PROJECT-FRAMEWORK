import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/common/Button';
import { useCart } from '../context/ContextContainer';
import api from '../services/api';

const Detail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [food, setFood] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [addedToCart, setAddedToCart] = useState(false);

  useEffect(() => {
    const fetchFood = async () => {
      setLoading(true);
      try {
        const res = await api.get(`/foods/${id}`);
        setFood(res.data);
      } catch (err) {
        console.error('Gagal memuat detail makanan:', err);
        setError('Makanan tidak ditemukan atau server tidak berjalan.');
      } finally {
        setLoading(false);
      }
    };
    fetchFood();
  }, [id]);

  const handleAddToCart = () => {
    if (!food) return;
    addToCart(food, quantity);
    setAddedToCart(true);
    setTimeout(() => setAddedToCart(false), 2000);
  };

  const handleBuyNow = () => {
    if (!food) return;
    addToCart(food, quantity);
    navigate('/cart');
  };

  const getPrice = () => {
    if (!food) return 0;
    return typeof food.price === 'string'
      ? parseInt(food.price.replace(/\./g, ''), 10)
      : Number(food.price);
  };

  const formatPrice = (num) => num.toLocaleString('id-ID');

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto w-full animate-pulse">
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="h-64 md:h-96 bg-gray-200" />
          <div className="p-8 md:p-12 flex flex-col md:flex-row gap-12">
            <div className="flex-grow space-y-4">
              <div className="h-8 bg-gray-200 rounded w-2/3" />
              <div className="h-6 bg-gray-200 rounded w-1/4" />
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-full" />
              <div className="h-4 bg-gray-200 rounded w-3/4" />
            </div>
            <div className="w-full md:w-80 h-64 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !food) {
    return (
      <div className="max-w-5xl mx-auto w-full text-center py-20">
        <p className="text-6xl mb-4"></p>
        <p className="text-gray-700 text-xl font-semibold mb-2">{error || 'Makanan tidak ditemukan'}</p>
        <Button variant="primary" onClick={() => navigate(-1)} className="mt-4"> Kembali</Button>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="max-w-5xl mx-auto w-full"
    >
      <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
        <div className="h-64 md:h-96 w-full relative">
          <img
            src={food.image_url}
            alt={food.name}
            className="w-full h-full object-cover"
          />
          <button
            onClick={() => navigate(-1)}
            className="absolute top-6 left-6 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-full shadow-md hover:bg-white transition-all text-sm font-medium text-gray-700"
          >
             Kembali
          </button>
          {food.isPopular && (
            <span className="absolute top-6 right-6 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
               Terlaris
            </span>
          )}
        </div>

        <div className="p-8 md:p-12 flex flex-col md:flex-row gap-12">
          {/* Info Makanan */}
          <div className="flex-grow space-y-6">
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <span className="bg-yellow-100 text-yellow-700 text-xs font-bold px-2 py-1 rounded">
                   {food.rating}
                </span>
                <span className="text-gray-500 text-sm">({food.reviews} ulasan)</span>
                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                  {food.category}
                </span>
              </div>
              <h1 className="text-3xl md:text-4xl font-bold text-gray-900">{food.name}</h1>
              <p className="text-primary font-black text-2xl mt-4">Rp {food.price}</p>
            </div>

            <div>
              <h3 className="text-lg font-bold mb-2">Deskripsi</h3>
              <p className="text-gray-600 leading-relaxed">{food.description}</p>
            </div>

            {food.restaurant && (
              <div className="bg-gray-50 p-6 rounded-2xl">
                <h3 className="text-lg font-bold mb-4">Informasi Restoran</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <span className="text-xl"></span>
                    <div>
                      <p className="font-semibold text-gray-900">{food.restaurant.name}</p>
                      <p className="text-gray-500 text-sm">{food.restaurant.address}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-xl"></span>
                    <p className="text-gray-600 text-sm">Buka: {food.restaurant.openTime}</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Panel Pesan */}
          <div className="w-full md:w-80 flex-shrink-0">
            <div className="bg-white border border-gray-200 p-6 rounded-2xl shadow-lg sticky top-24">
              <h3 className="font-bold text-lg mb-4">Pesan Sekarang</h3>

              {/* Quantity Selector */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-gray-600 font-medium">Jumlah</span>
                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center font-bold hover:bg-orange-100 hover:text-primary transition-colors text-lg"
                  >
                    −
                  </button>
                  <span className="font-semibold text-lg w-8 text-center">{quantity}</span>
                  <button
                    onClick={() => setQuantity(q => q + 1)}
                    className="w-9 h-9 rounded-full bg-gray-100 flex items-center justify-center font-bold hover:bg-orange-100 hover:text-primary transition-colors text-lg"
                  >
                    +
                  </button>
                </div>
              </div>

              {/* Total */}
              <div className="border-t border-gray-100 pt-4 mb-6">
                <div className="flex justify-between text-sm text-gray-500 mb-2">
                  <span>Harga satuan</span>
                  <span>Rp {food.price}</span>
                </div>
                <div className="flex justify-between font-bold text-lg">
                  <span>Total</span>
                  <span className="text-primary">Rp {formatPrice(getPrice() * quantity)}</span>
                </div>
              </div>

              {/* Buttons */}
              <div className="space-y-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={handleAddToCart}
                  className={`w-full py-3 text-base font-semibold rounded-xl border-2 transition-all duration-200 ${
                    addedToCart
                      ? 'bg-green-500 text-white border-green-500'
                      : 'border-primary text-primary hover:bg-primary hover:text-white'
                  }`}
                >
                  {addedToCart ? ' Ditambahkan!' : ' + Keranjang'}
                </motion.button>
                <Button variant="primary" className="w-full py-3 text-base" onClick={handleBuyNow}>
                  Beli Sekarang
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Detail;
