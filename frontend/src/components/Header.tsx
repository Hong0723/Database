'use client';

import Link from 'next/link';
import { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/navigation';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { ShoppingCart, Heart, User, LogOut, Home, Search } from 'lucide-react';
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";

export default function Header() {
  const { cartItems } = useCart();
  const { wishlistItems } = useWishlist();
  const { user, logout } = useAuth();
  const router = useRouter();

  const [searchQuery, setSearchQuery] = useState('');
  const prevCartItemsRef = useRef(0);
  const prevWishlistItemsRef = useRef(0);

  const safeCart = cartItems ?? [];
  const safeWishlist = wishlistItems ?? [];

  const totalCartItems = safeCart.reduce((sum, item) => sum + (item.quantity || 0), 0);
  const totalWishlistItems = safeWishlist.length;

  useEffect(() => {
    if (totalCartItems > prevCartItemsRef.current) {
      toast.success("상품이 장바구니에 추가되었습니다!");
    }
    prevCartItemsRef.current = totalCartItems;
  }, [totalCartItems]);

  useEffect(() => {
    if (totalWishlistItems > prevWishlistItemsRef.current) {
      toast.info("상품이 위시리스트에 추가되었습니다!");
    }
    prevWishlistItemsRef.current = totalWishlistItems;
  }, [totalWishlistItems]);

  const handleLogout = () => {
    logout();
    router.push('/');
    toast.success("로그아웃되었습니다.");
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/products?q=${searchQuery.trim()}`);
      setSearchQuery('');
    }
  };

  const getUserInitials = (email: string) => {
    return email ? email[0].toUpperCase() : '?';
  }

  return (
    <header className="bg-background border-b shadow-sm sticky top-0 z-50">
      <nav className="container mx-auto px-4 py-3 flex justify-between items-center">
        <Link href="/" className="text-2xl font-extrabold tracking-wide text-foreground">
          DanKook 쇼핑몰
        </Link>

        <form onSubmit={handleSearchSubmit} className="hidden md:block w-full max-w-md mx-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="상품 검색..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted text-foreground focus:ring-2 focus:ring-ring outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>

        <div className="flex items-center space-x-2 md:space-x-4">
          <Link href="/wishlist">
            <Button variant="ghost" size="icon" className="relative">
              <Heart className="h-5 w-5" />
              {totalWishlistItems > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center p-0">{totalWishlistItems}</Badge>
              )}
            </Button>
          </Link>

          <Link href="/cart">
            <Button variant="ghost" size="icon" className="relative">
              <ShoppingCart className="h-5 w-5" />
              {totalCartItems > 0 && (
                <Badge variant="destructive" className="absolute -top-2 -right-2 h-5 w-5 justify-center p-0">{totalCartItems}</Badge>
              )}
            </Button>
          </Link>

          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-8 w-8">
                    <AvatarImage src="/placeholder-user.jpg" alt={user.email} />
                    <AvatarFallback>{getUserInitials(user.email)}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.email.split('@')[0]}</p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/mypage">
                    <Home className="mr-2 h-4 w-4" />
                    <span>마이페이지</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link href="/mypage/address">
                    <Home className="mr-2 h-4 w-4" />
                    <span>주소 관리</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="text-red-600">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>로그아웃</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => router.push('/login')}>
              <User className="mr-2 h-4 w-4" />
              로그인
            </Button>
          )}
        </div>
      </nav>

      <div className="md:hidden px-4 pb-3">
        <form onSubmit={handleSearchSubmit}>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              type="search"
              placeholder="상품 검색..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-muted text-foreground focus:ring-2 focus:ring-ring outline-none"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </form>
      </div>

    </header>
  );
}