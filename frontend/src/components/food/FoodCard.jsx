import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/ContextContainer';

const FoodCard = ({ food }) => {
  const { addToCart } = useCart();

  const handleAddToCart = (e) => {
    e.preventDefault(); // prevent navigating to detail page
    addToCart(food, 1);
  };

  return (
    <motion.div
      whileHover={{ y: -5 }}
      className="bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-100 group flex flex-col h-full"
    >
      <Link to={`/detail/${food.id}`} className="block relative overflow-hidden flex-shrink-0">
        <img
          src={food.image_url}
          alt={food.name}
          className="w-full h-48 object-cover group-hover:scale-110 transition duration-500 bg-gray-100"
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=500&auto=format&fit=crop';
          }}
        />
        {food.isPopular && (
          <span className="absolute top-3 right-3 bg-primary text-white text-xs font-bold px-3 py-1 rounded-full shadow-md">
             Terlaris
          </span>
        )}
        {food.category && (
          <span className="absolute bottom-3 left-3 bg-black/50 backdrop-blur-sm text-white text-xs px-2 py-1 rounded-full">
            {food.category}
          </span>
        )}
      </Link>

      <div className="p-5 flex flex-col flex-grow">
        <Link to={`/detail/${food.id}`}>
          <h3 className="text-xl font-bold text-gray-800 group-hover:text-primary transition duration-200 line-clamp-1">
            {food.name}
          </h3>
        </Link>
        <p className="text-gray-500 text-sm mt-2 line-clamp-2 flex-grow">
          {food.description}
        </p>

        {food.rating && (
          <div className="flex items-center gap-1 mt-3">
            <svg className="w-3.5 h-3.5 text-yellow-400 fill-current" viewBox="0 0 20 20"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"/></svg>
            <span className="text-xs text-gray-600 font-medium">{food.rating}</span>
            {food.reviews && <span className="text-xs text-gray-400">({food.reviews})</span>}
          </div>
        )}

        <div className="mt-4 flex justify-between items-center">
          <div>
            <span className="text-xs text-gray-400 block">Harga</span>
            <span className="text-primary font-extrabold text-xl">Rp {food.price}</span>
          </div>
          <motion.button
            whileHover={{ scale: 1.08 }}
            whileTap={{ scale: 0.92 }}
            onClick={handleAddToCart}
            className="bg-primary hover:bg-orange-600 text-white font-medium px-4 py-2 rounded-xl shadow-md hover:shadow-orange-200 transition duration-200 text-sm"
          >
            + Tambah
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default FoodCard;
