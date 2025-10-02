'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { motion, AnimatePresence } from 'framer-motion';
import { ShoppingCart, Heart, User, LogOut, Home } from 'lucide-react';

export default function Header() {
  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();
  const { user, logout } = useAuth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [notifications, setNotifications] = useState<{ id: number; message: string }[]>([]);

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifIdRef = useRef(0);

  // null/undefined 안전 처리
  const safeCart = cartItems ?? [];
  const safeWishlist = wishlistItems ?? [];

  const totalCartItems = safeCart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const totalWishlistItems = safeWishlist.length;

  // 드롭다운 외부 클릭 닫기
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsDropdownOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 알림 푸시
  const pushNotification = (message: string) => {
    const id = notifIdRef.current++;
    setNotifications((prev) => [...prev, { id, message }]);
    setTimeout(() => {
      setNotifications((prev) => prev.filter((n) => n.id !== id));
    }, 3000);
  };

  // 장바구니 변경 시 알림
  useEffect(() => {
    if (totalCartItems > 0) {
      pushNotification(`장바구니에 상품이 ${totalCartItems}개 있습니다.`);
    }
  }, [totalCartItems]);

  // 위시리스트 변경 시 알림
  useEffect(() => {
    if (totalWishlistItems > 0) {
      pushNotification(`위시리스트에 상품이 ${totalWishlistItems}개 있습니다.`);
    }
  }, [totalWishlistItems]);

  const handleLogout = () => {
    setIsDropdownOpen(false);
    logout();
    router.push('/');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${searchQuery.trim()}`);
      setSearchQuery('');
    }
  };

  const handleUserButtonClick = () => {
    if (user) {
      setIsDropdownOpen(!isDropdownOpen);
    } else {
      router.push('/login');
    }
  };

  return (
    <header className="bg-sky-300 shadow-md sticky top-0 z-50">
      {/* 상단 네비게이션 */}
      <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
        {/* 로고 */}
        <Link
          href="/"
          className="text-2xl font-extrabold tracking-wide text-gray-900"
        >
          DanKook 쇼핑몰
        </Link>

        {/* 검색창 */}
        <form onSubmit={handleSearchSubmit} className="hidden md:block w-full max-w-md mx-6">
          <div className="relative">
            <input
              type="search"
              placeholder="상품 검색..."
              className="w-full px-4 py-2 rounded-lg bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-blue-600"
            >
              🔍
            </button>
          </div>
        </form>

        {/* 우측 버튼들 */}
        <div className="flex items-center space-x-6">
          {/* 위시리스트 */}
          <Link href="/wishlist" className="flex items-center space-x-1 hover:text-blue-600">
            <Heart className="w-5 h-5" />
            <span className="text-sm font-medium">{totalWishlistItems}</span>
          </Link>

          {/* 장바구니 */}
          <Link href="/cart" className="flex items-center space-x-1 hover:text-blue-600">
            <ShoppingCart className="w-5 h-5" />
            <span className="text-sm font-medium">{totalCartItems}</span>
          </Link>

          {/* 내정보 버튼 (드롭다운) */}
          <div className="relative" ref={dropdownRef}>
            <button
              onClick={handleUserButtonClick}
              className="flex items-center space-x-1 px-3 py-2 rounded-md bg-white hover:bg-gray-200 transition-colors"
            >
              <User className="w-5 h-5" />
              <span className="text-sm font-medium">
                {user ? user.email.split('@')[0] : '내정보'}
              </span>
            </button>

            <AnimatePresence>
              {isDropdownOpen && user && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.2 }}
                  className="absolute right-0 mt-2 w-48 bg-white shadow-lg rounded-lg py-2 z-50"
                >
                  <Link
                    href="/mypage"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Home className="w-4 h-4 mr-2" /> 마이페이지
                  </Link>
                  <Link
                    href="/mypage/address"
                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                  >
                    <Home className="w-4 h-4 mr-2" /> 주소 관리
                  </Link>
                  <button
                    onClick={handleLogout}
                    className="flex items-center w-full px-4 py-2 text-sm text-red-600 hover:bg-gray-100"
                  >
                    <LogOut className="w-4 h-4 mr-2" /> 로그아웃
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </nav>

      {/* 모바일 검색창 */}
      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <input
              type="search"
              placeholder="상품 검색..."
              className="w-full px-4 py-2 rounded-lg bg-white text-gray-800 focus:ring-2 focus:ring-blue-500 outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            <button
              type="submit"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-600 hover:text-blue-600"
            >
              🔍
            </button>
          </div>
        </form>
      </div>

      {/* 알림 (Toast) 영역 */}
      <div className="fixed top-16 right-4 space-y-2 z-50">
        <AnimatePresence>
          {notifications.map((n) => (
            <motion.div
              key={n.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 50 }}
              transition={{ duration: 0.3 }}
              className="bg-blue-600 text-white px-4 py-2 rounded-lg shadow-lg text-sm"
            >
              {n.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </header>
  );
}
