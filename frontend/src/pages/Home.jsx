import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import Button from '../components/common/Button';
import FoodCard from '../components/food/FoodCard';
import api from '../services/api';

const Home = () => {
  const [popularFoods, setPopularFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchPopular = async () => {
      try {
        const res = await api.get('/foods/popular');
        setPopularFoods(res.data);
      } catch (err) {
        console.error('Gagal memuat data popular:', err);
        setError('Gagal memuat data. Pastikan server backend berjalan.');
      } finally {
        setLoading(false);
      }
    };
    fetchPopular();
  }, []);

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="py-12 md:py-20 flex flex-col md:flex-row items-center gap-12">
        <motion.div
          initial={{ opacity: 0, x: -50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1 text-center md:text-left"
        >
          <h1 className="text-4xl md:text-6xl font-black text-gray-900 leading-tight mb-6">
            Lapar? <span className="text-primary">CariMakan</span> Aja Sekarang!
          </h1>
          <p className="text-lg text-gray-500 mb-8 max-w-lg mx-auto md:mx-0">
            Temukan berbagai makanan lezat di sekitarmu dengan mudah, cepat, dan praktis.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
            <Link to="/explore">
              <Button variant="primary" className="px-8 py-3 text-lg">Pesan Sekarang</Button>
            </Link>
            <Link to="/explore">
              <Button variant="outline" className="px-8 py-3 text-lg">Lihat Menu</Button>
            </Link>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, x: 50 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5 }}
          className="flex-1"
        >
          <img
            src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?q=80&w=800&auto=format&fit=crop"
            alt="Hero Food"
            className="w-full h-auto rounded-3xl shadow-2xl object-cover aspect-[4/3]"
          />
        </motion.div>
      </section>

      {/* Popular Foods */}
      <section className="py-16">
        <div className="flex justify-between items-end mb-10">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-2">Makanan Terpopuler </h2>
            <p className="text-gray-500">Pilihan favorit para pengguna CariMakan.</p>
          </div>
          <Link to="/explore" className="text-primary font-medium hover:text-orange-600 hidden sm:block transition-colors">
            Lihat Semua 
          </Link>
        </div>

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3].map(i => (
              <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="h-4 bg-gray-200 rounded w-2/3" />
                  <div className="flex justify-between items-center mt-4">
                    <div className="h-6 bg-gray-200 rounded w-1/3" />
                    <div className="h-9 bg-gray-200 rounded-xl w-1/3" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-2xl p-8 text-center">
            <p className="text-red-600 font-medium"> {error}</p>
            <p className="text-gray-500 text-sm mt-2">Pastikan MySQL berjalan dan database <code>carimakan_db</code> sudah dibuat.</p>
          </div>
        )}

        {!loading && !error && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {popularFoods.map(food => (
              <FoodCard key={food.id} food={food} />
            ))}
          </div>
        )}
      </section>

      {/* Kategori Section */}
      <section className="py-16 border-t border-gray-100">
        <h2 className="text-3xl font-bold text-gray-900 mb-10 text-center">Jelajahi Kategori </h2>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {[
            { label: 'Makanan Berat', emoji: '', color: 'bg-orange-50 hover:bg-orange-100 text-orange-700' },
            { label: 'Cemilan', emoji: '', color: 'bg-yellow-50 hover:bg-yellow-100 text-yellow-700' },
            { label: 'Minuman', emoji: '', color: 'bg-blue-50 hover:bg-blue-100 text-blue-700' },
            { label: 'Dessert', emoji: '', color: 'bg-pink-50 hover:bg-pink-100 text-pink-700' },
          ].map(cat => (
            <Link
              key={cat.label}
              to={`/explore?category=${encodeURIComponent(cat.label)}`}
              className={`${cat.color} rounded-2xl p-6 flex flex-col items-center gap-3 transition-all duration-200 cursor-pointer border border-transparent hover:border-current hover:scale-105`}
            >
              <span className="text-4xl">{cat.emoji}</span>
              <span className="font-semibold text-sm">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
};

export default Home;
