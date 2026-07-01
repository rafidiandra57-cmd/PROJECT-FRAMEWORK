import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';

const NotFound = () => {
  const navigate = useNavigate();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex flex-col items-center justify-center text-center py-24 w-full"
    >
      <motion.div
        animate={{ rotate: [0, -10, 10, -10, 10, 0] }}
        transition={{ duration: 1, delay: 0.5 }}
        className="text-9xl mb-6"
      >
        
      </motion.div>
      <h1 className="text-8xl font-black text-primary mb-4">404</h1>
      <h2 className="text-2xl font-bold text-gray-800 mb-3">Halaman Tidak Ditemukan</h2>
      <p className="text-gray-500 max-w-md mb-8">
        Sepertinya makanan yang kamu cari sudah habis... atau halaman ini memang tidak ada! 
      </p>
      <div className="flex flex-col sm:flex-row gap-3">
        <button
          onClick={() => navigate(-1)}
          className="px-6 py-3 rounded-xl border-2 border-primary text-primary font-semibold hover:bg-primary hover:text-white transition-all duration-200"
        >
           Kembali
        </button>
        <Link
          to="/"
          className="px-6 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-orange-600 transition-all duration-200 shadow-lg shadow-orange-200"
        >
          Ke Beranda 
        </Link>
        <Link
          to="/explore"
          className="px-6 py-3 rounded-xl bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 transition-all duration-200"
        >
          Cari Makanan 
        </Link>
      </div>
    </motion.div>
  );
};

export default NotFound;
