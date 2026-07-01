CREATE DATABASE IF NOT EXISTS carimakan_db;
USE carimakan_db;

CREATE TABLE IF NOT EXISTS foods (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  price DECIMAL(10, 2) NOT NULL,
  rating DECIMAL(3, 1) DEFAULT 0.0,
  reviews INT DEFAULT 0,
  image_url VARCHAR(255),
  isPopular BOOLEAN DEFAULT FALSE,
  category VARCHAR(100),
  restaurant_name VARCHAR(255),
  restaurant_address VARCHAR(255),
  restaurant_openTime VARCHAR(100),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_code VARCHAR(20) UNIQUE,
  customer_name VARCHAR(255) NOT NULL,
  phone VARCHAR(20) NOT NULL,
  address TEXT NOT NULL,
  payment_method ENUM('cod','transfer_bca','transfer_mandiri','transfer_bni','transfer_bri','qris','gopay','ovo','dana') NOT NULL,
  status ENUM('pending','confirmed','preparing','ready','delivered','cancelled') DEFAULT 'pending',
  notes TEXT,
  total_price INT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  food_id INT,
  food_name VARCHAR(255) NOT NULL,
  food_image VARCHAR(500),
  food_price INT NOT NULL,
  quantity INT NOT NULL,
  subtotal INT NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

INSERT INTO foods (name, description, price, rating, reviews, image_url, isPopular, category, restaurant_name, restaurant_address, restaurant_openTime) VALUES
('Bakso Mukbang Premium', 'Bakso urat raksasa khas Polinela dengan kuah sambal taichan yang pedasnya nampol.', 25000, 4.8, 124, '/images/bakso.png', TRUE, 'Makanan Berat', 'Warung Bakso Pak Min', 'Jl. Soekarno Hatta No. 10, Rajabasa', '10:00 - 22:00'),
('Nasi Goreng Gila', 'Nasi goreng spesial dengan topping sosis, bakso, ayam, dan telur ceplok.', 20000, 4.5, 89, '/images/nasgor.png', FALSE, 'Makanan Berat', 'Nasi Goreng Budi', 'Jl. Pramuka Raya', '17:00 - 02:00'),
('Mie Ayam Pangsit', 'Mie ayam lezat dengan pangsit rebus dan goreng renyah.', 15000, 4.7, 210, '/images/mieayam.png', TRUE, 'Makanan Berat', 'Mie Ayam Mas Joko', 'Jl. ZA Pagar Alam', '09:00 - 21:00'),
('Sate Ayam Madura', 'Sate ayam bumbu kacang dengan lontong yang menggugah selera.', 22000, 4.6, 150, '/images/sate.png', FALSE, 'Makanan Berat', 'Sate Madura Cak Hasan', 'Depan Kampus Unila', '16:00 - 23:00'),
('Es Campur Spesial', 'Es campur segar dengan alpukat, nangka, kolang kaling dan sirup pandan.', 12000, 4.9, 320, '/images/escampur.png', TRUE, 'Minuman', 'Es Campur Segar Jaya', 'Pasar Tengah', '10:00 - 17:00');
