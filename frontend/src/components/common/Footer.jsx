import React from "react";
import { Link } from "react-router-dom";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300">
      <div className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-4 gap-8">
          {/* Giới thiệu */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">Về chúng tôi</h3>
            <p className="text-sm mb-4">
              Nền tảng mua sắm trực tuyến đáng tin cậy với những sản phẩm chất
              lượng và giá tốt nhất.
            </p>
            <div className="flex gap-3">
              <a
                href="#"
                className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700"
              >
                f
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-pink-600 rounded-full flex items-center justify-center hover:bg-pink-700"
              >
                📷
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-blue-400 rounded-full flex items-center justify-center hover:bg-blue-500"
              >
                🐦
              </a>
            </div>
          </div>

          {/* Hỗ trợ khách hàng */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">
              Hỗ trợ khách hàng
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/orders" className="hover:text-white">
                  Theo dõi đơn hàng
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Chính sách đổi trả
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Bảo hành
                </a>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Câu hỏi thường gặp
                </a>
              </li>
              <li>
                <Link to="/contacts" className="hover:text-white">
                  Liên hệ chúng tôi
                </Link>
              </li>
            </ul>
          </div>

          {/* Liên kết nhanh */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">
              Liên kết nhanh
            </h3>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/products" className="hover:text-white">
                  Tất cả sản phẩm
                </Link>
              </li>
              <li>
                <Link to="/cart" className="hover:text-white">
                  Giỏ hàng
                </Link>
              </li>
              <li>
                <Link to="/orders" className="hover:text-white">
                  Đơn hàng của tôi
                </Link>
              </li>
              <li>
                <Link to="/users/profile/me" className="hover:text-white">
                  Tài khoản của tôi
                </Link>
              </li>
              <li>
                <a href="#" className="hover:text-white">
                  Địa điểm cửa hàng
                </a>
              </li>
            </ul>
          </div>

          {/* Thông tin liên hệ */}
          <div>
            <h3 className="text-white font-bold text-lg mb-4">
              Địa chỉ liên lạc
            </h3>
            <ul className="space-y-3 text-sm">
              <li className="flex items-start gap-2">
                <span>📍</span>
                <span>123 Đường Chính, TP. Hồ Chí Minh, Việt Nam</span>
              </li>
              <li className="flex items-center gap-2">
                <span>📞</span>
                <span>Hotline: 1900-xxxx</span>
              </li>
              <li className="flex items-center gap-2">
                <span>📧</span>
                <span>support@shop.com</span>
              </li>
              <li className="flex items-center gap-2">
                <span>🕐</span>
                <span>Thứ 2 - Chủ Nhật: 8:00 - 22:00</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Phương thức thanh toán */}
        <div className="border-t border-gray-800 mt-8 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h4 className="text-white font-semibold mb-2">
                Phương thức thanh toán
              </h4>
              <div className="flex gap-2">
                <div className="bg-white px-3 py-1 rounded text-xs font-bold text-blue-600">
                  VISA
                </div>
                <div className="bg-white px-3 py-1 rounded text-xs font-bold text-orange-600">
                  Master
                </div>
                <div className="bg-white px-3 py-1 rounded text-xs font-bold text-blue-800">
                  PayPal
                </div>
                <div className="bg-white px-3 py-1 rounded text-xs font-bold">
                  COD
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-white font-semibold mb-2">
                Đơn vị vận chuyển
              </h4>
              <div className="flex gap-2">
                <div className="bg-white px-3 py-1 rounded text-xs font-bold text-red-600">
                  📦 Nhanh
                </div>
                <div className="bg-white px-3 py-1 rounded text-xs font-bold text-green-600">
                  🚚 Tiêu chuẩn
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bản quyền */}
        <div className="border-t border-gray-800 mt-8 pt-6 text-center text-sm">
          <p>&copy; 2024 MERN E-Commerce. Bản quyền thuộc về chúng tôi.</p>
          <p className="text-gray-500 mt-2">
            Xây dựng bằng MongoDB, Express, React và Node.js
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
