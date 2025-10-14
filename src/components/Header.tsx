import { Search, ShoppingCart, User, Menu, Heart } from "lucide-react";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import Badge from "./ui/badge";
import type { TabType } from "../components/MyPage";

interface HeaderProps {
  cartItemsCount?: number;
  wishlistCount?: number;
  onMenuToggle?: () => void;
  currentPage?: string;
  onPageChange?: (page: string) => void;
  isLoggedIn?: boolean;
  userEmail?: string;
  onLogout?: () => void;
  onMyPageTabChange?: (tab: TabType) => void;
  searchQuery?: string;
  onSearchChange?: (query: string) => void;
}

export function Header({
  cartItemsCount = 0,
  wishlistCount = 0,
  onMenuToggle,
  currentPage = "products",
  onPageChange,
  isLoggedIn = false,
  userEmail = "",
  onLogout,
  onMyPageTabChange,
  searchQuery = "",
  onSearchChange,
}: HeaderProps) {
  const handleNavigation = (page: string) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  const handleMyPageTabClick = (tab: TabType) => {
    if (onMyPageTabChange) {
      onMyPageTabChange(tab);
      handleNavigation("mypage");
    }
  };

  return (
    <header className="sticky top-0 z-50 bg-blue-50/95 backdrop-blur supports-[backdrop-filter]:bg-blue-50/90 border-b border-blue-200">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between">
        {/* Logo */}
        <div className="flex items-center gap-4">
          <Button
            variant="ghost"
            size="sm"
            className="md:hidden"
            onClick={onMenuToggle}
          >
            <Menu className="h-5 w-5" />
          </Button>
          <button
            onClick={() => handleNavigation("products")}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="w-8 h-8 bg-blue-600 rounded-md flex items-center justify-center">
              <span className="text-white font-bold">D</span>
            </div>
            <span className="font-bold text-lg hidden sm:block text-blue-900">DanKook 쇼핑몰</span>
          </button>
        </div>

        {/* Navigation - Hidden on mobile */}
        <nav className="hidden md:flex items-center gap-6">
          <button
            onClick={() => handleNavigation("products")}
            className={`hover:text-blue-600 transition-colors ${
              currentPage === "products" ? "text-blue-600 font-medium" : "text-gray-700"
            }`}
          >
            상품
          </button>
          <button 
            onClick={() => handleNavigation("customer-service")}
            className="hover:text-blue-600 transition-colors text-gray-700"
          >
            고객센터
          </button>
        </nav>

        {/* Search Bar - Hidden on small screens */}
        <div className="hidden sm:flex relative max-w-sm flex-1 mx-4">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="상품을 검색하세요..."
            className="pl-10 bg-white border-blue-200 focus:border-blue-400"
            value={searchQuery}
            onChange={(e) => {
              if (onSearchChange) {
                onSearchChange(e.target.value);
                handleNavigation("products");
              }
            }}
          />
        </div>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="sm:hidden text-gray-600 hover:text-blue-600">
            <Search className="h-5 w-5" />
          </Button>

          {/* Wishlist */}
          <Button
            variant="ghost"
            size="sm"
            className="relative text-gray-600 hover:text-blue-600"
            onClick={() => handleNavigation("wishlist")}
          >
            <Heart className={`h-5 w-5 ${wishlistCount > 0 ? "fill-red-500 text-red-500" : ""}`} />
            {wishlistCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500"
              >
                {wishlistCount}
              </Badge>
            )}
          </Button>

          {/* Cart */}
          <Button
            variant="ghost"
            size="sm"
            className="relative text-gray-600 hover:text-blue-600"
            onClick={() => handleNavigation("cart")}
          >
            <ShoppingCart className="h-5 w-5" />
            {cartItemsCount > 0 && (
              <Badge
                variant="destructive"
                className="absolute -top-1 -right-1 h-5 w-5 flex items-center justify-center p-0 text-xs bg-red-500"
              >
                {cartItemsCount}
              </Badge>
            )}
          </Button>

          {/* User Menu */}
          {isLoggedIn ? (
            <Button 
              variant="ghost" 
              size="sm" 
              className="text-gray-600 hover:text-blue-600"
              onClick={() => handleNavigation("mypage")}
            >
              <User className="h-5 w-5" />
            </Button>
          ) : (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleNavigation("login")}
              className="text-gray-600 hover:text-blue-600"
            >
              로그인
            </Button>
          )}
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className="md:hidden px-4 py-2 border-t border-blue-200 bg-blue-50/90">
        <div className="flex justify-between">
          <button
            onClick={() => handleNavigation("products")}
            className={`text-sm py-1 px-2 rounded ${
              currentPage === "products" ? "text-blue-600 bg-blue-100" : "text-gray-700"
            }`}
          >
            상품
          </button>
          <button className="text-sm py-1 px-2 rounded text-gray-700">고객센터</button>
        </div>
      </div>
    </header>
  );
}