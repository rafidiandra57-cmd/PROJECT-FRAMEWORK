import { motion } from 'framer-motion';

const Button = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseStyle = "px-4 py-2 rounded-xl font-medium shadow-md transition-all duration-200 text-sm flex items-center justify-center";
  const variants = {
    primary: "bg-primary hover:bg-orange-600 text-white hover:shadow-orange-200",
    secondary: "bg-secondary hover:bg-orange-500 text-white",
    outline: "border-2 border-primary text-primary hover:bg-primary hover:text-white"
  };

  return (
    <motion.button 
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.95 }}
      className={`${baseStyle} ${variants[variant]} ${className}`}
      {...props}
    >
      {children}
    </motion.button>
  );
};

export default Button;
