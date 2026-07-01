import { Link } from 'react-router-dom';

const Footer = () => {
  return (
    <footer className="bg-white border-t border-gray-100 py-12 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="md:col-span-2">
            <Link to="/" className="text-2xl font-black text-primary flex items-center gap-2 mb-4">
              <span className="text-2xl"></span> CariMakan
            </Link>
            <p className="text-gray-500 text-sm max-w-sm mb-6 leading-relaxed">
              Platform pesan makanan online terbaik di sekitarmu. 
              Temukan berbagai menu lezat dari ribuan mitra restoran kami 
              dengan pengiriman cepat dan aman.
            </p>
            <div className="flex gap-4">
              <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-colors">
                <i className="text-xl"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-colors">
                <i className="text-xl"></i>
              </a>
              <a href="#" className="w-10 h-10 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 hover:bg-primary hover:text-white transition-colors">
                <i className="text-xl"></i>
              </a>
            </div>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-4">Layanan</h4>
            <ul className="space-y-3 text-sm text-gray-500">
              <li><Link to="/explore" className="hover:text-primary transition-colors">Semua Menu</Link></li>
              <li><Link to="/explore?category=Makanan+Berat" className="hover:text-primary transition-colors">Makanan Berat</Link></li>
              <li><Link to="/explore?category=Minuman" className="hover:text-primary transition-colors">Minuman Segar</Link></li>
              <li><Link to="/explore?category=Cemilan" className="hover:text-primary transition-colors">Cemilan Santai</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-bold text-gray-900 mb-4">Dukungan</h4>
            <ul className="space-y-3 text-sm text-gray-500">
              <li><a href="#" className="hover:text-primary transition-colors">Pusat Bantuan</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Syarat & Ketentuan</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Kebijakan Privasi</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Cara Pemesanan</a></li>
              <li><a href="#" className="hover:text-primary transition-colors">Hubungi Kami</a></li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-gray-100 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-gray-400 text-sm font-medium">
            &copy; {new Date().getFullYear()} CariMakan App. All rights reserved.
          </p>
          <div className="flex items-center gap-2 text-sm text-gray-400 font-medium">
            Dibuat dengan <span className="text-red-500"></span> untuk pecinta kuliner
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
