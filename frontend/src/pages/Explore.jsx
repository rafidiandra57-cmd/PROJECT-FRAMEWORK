import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Input from '../components/common/Input';
import Button from '../components/common/Button';
import FoodCard from '../components/food/FoodCard';
import api from '../services/api';

const CATEGORIES = ['Semua', 'Makanan Berat', 'Cemilan', 'Minuman', 'Dessert'];

const Explore = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'Semua');
  const [maxPrice, setMaxPrice] = useState(100000);
  const [foods, setFoods] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchFoods = async (cat, searchTerm) => {
    setLoading(true);
    setError(null);
    try {
      const params = {};
      if (cat && cat !== 'Semua') params.category = cat;
      if (searchTerm) params.search = searchTerm;

      const res = await api.get('/foods', { params });
      setFoods(res.data.data || []);
    } catch (err) {
      console.error('Gagal memuat data:', err);
      setError('Gagal memuat data. Pastikan server backend berjalan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoods(selectedCategory, '');
  }, [selectedCategory]);

  const handleSearch = () => {
    fetchFoods(selectedCategory, search);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') handleSearch();
  };

  const handleCategoryChange = (cat) => {
    setSelectedCategory(cat);
    setSearch('');
    if (cat !== 'Semua') {
      setSearchParams({ category: cat });
    } else {
      setSearchParams({});
    }
  };

  // Filter berdasarkan harga di frontend
  const filteredFoods = foods.filter(food => {
    const priceNum = typeof food.price === 'string'
      ? parseInt(food.price.replace(/\./g, ''), 10)
      : Number(food.price);
    return priceNum <= maxPrice;
  });

  return (
    <div className="w-full flex flex-col md:flex-row gap-8">
      {/* Sidebar Filter */}
      <aside className="w-full md:w-64 flex-shrink-0">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
          <h3 className="text-xl font-bold mb-4">Filter</h3>

          <div className="mb-6">
            <h4 className="font-semibold text-gray-700 mb-3">Kategori</h4>
            <div className="space-y-2">
              {CATEGORIES.map(cat => (
                <label key={cat} className="flex items-center space-x-2 cursor-pointer group">
                  <input
                    type="radio"
                    name="category"
                    value={cat}
                    checked={selectedCategory === cat}
                    onChange={() => handleCategoryChange(cat)}
                    className="accent-primary"
                  />
                  <span className={`text-sm transition-colors duration-200 ${selectedCategory === cat ? 'text-primary font-semibold' : 'text-gray-600 group-hover:text-primary'}`}>
                    {cat}
                  </span>
                </label>
              ))}
            </div>
          </div>

          <div className="mb-6">
            <h4 className="font-semibold text-gray-700 mb-3">
              Harga Maksimal: <span className="text-primary font-bold">Rp {maxPrice.toLocaleString('id-ID')}</span>
            </h4>
            <input
              type="range"
              min="5000"
              max="100000"
              step="5000"
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-primary"
            />
            <div className="flex justify-between text-xs text-gray-500 mt-2">
              <span>Rp 5rb</span>
              <span>Rp 100rb+</span>
            </div>
          </div>

          <Button
            variant="primary"
            className="w-full"
            onClick={() => fetchFoods(selectedCategory, search)}
          >
            Terapkan Filter
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-grow">
        <div className="mb-8 flex flex-col sm:flex-row gap-4">
          <div className="flex-grow">
            <Input
              placeholder="Cari makanan favoritmu..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onKeyDown={handleKeyDown}
              className="py-3"
            />
          </div>
          <Button variant="secondary" className="px-8 whitespace-nowrap" onClick={handleSearch}>
             Cari
          </Button>
        </div>

        {/* Result info */}
        {!loading && !error && (
          <p className="text-gray-500 text-sm mb-4">
            Menampilkan <span className="font-semibold text-gray-800">{filteredFoods.length}</span> menu
            {selectedCategory !== 'Semua' && (
              <> untuk kategori <span className="text-primary font-semibold">{selectedCategory}</span></>
            )}
          </p>
        )}

        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden animate-pulse">
                <div className="h-48 bg-gray-200" />
                <div className="p-5 space-y-3">
                  <div className="h-5 bg-gray-200 rounded w-3/4" />
                  <div className="h-4 bg-gray-200 rounded w-full" />
                  <div className="flex justify-between mt-4">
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

        {!loading && !error && filteredFoods.length === 0 && (
          <div className="text-center py-20">
            <p className="text-6xl mb-4"></p>
            <p className="text-gray-500 text-lg font-medium">Makanan tidak ditemukan</p>
            <p className="text-gray-400 text-sm mt-2">Coba ubah filter atau kata kunci pencarian</p>
          </div>
        )}

        {!loading && !error && filteredFoods.length > 0 && (
          <AnimatePresence mode="wait">
            <motion.div
              key={selectedCategory + search}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            >
              {filteredFoods.map(food => (
                <FoodCard key={food.id} food={food} />
              ))}
            </motion.div>
          </AnimatePresence>
        )}
      </div>
    </div>
  );
};

export default Explore;
