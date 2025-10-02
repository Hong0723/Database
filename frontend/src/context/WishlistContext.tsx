'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from './AuthContext';
import { Product } from '@/types/Product';

interface WishlistItem {
  wishlistItemDbId: number;
  productId: number;
  size: string;
  color: string;
  productName: string;
  price: string;
  image: string;
}

interface WishlistContextType {
  wishlistItems: WishlistItem[];
  addToWishlist: (product: Product, selectedSize: string, selectedColor: string) => Promise<void>;
  removeFromWishlist: (wishlistItemDbId: number) => Promise<void>;
  isProductInWishlist: (productId: number, size: string, color: string) => boolean;
  fetchWishlistItems: () => Promise<void>;
  loading: boolean;
  error: string | null;
}

const WishlistContext = createContext<WishlistContextType | undefined>(undefined);

export function WishlistProvider({ children }: { children: ReactNode }) {
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();
  const router = useRouter();

  const fetchWishlistItems = async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem('token');
    if (!token) {
      setWishlistItems([]); // Clear wishlist if not logged in
      setLoading(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/wishlist', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('위시리스트를 불러오는 데 실패했습니다.');
      }
      const data: WishlistItem[] = await response.json();
      setWishlistItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchWishlistItems();
    } else {
      setWishlistItems([]);
      setLoading(false);
    }
  }, [user]);

  const addToWishlist = async (product: Product, selectedSize: string, selectedColor: string) => {
    const token = localStorage.getItem('token');
    if (!token) {
      alert('로그인이 필요합니다.');
      router.push('/login');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product.id, size: selectedSize, color: selectedColor }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        fetchWishlistItems();
      } else {
        alert(data.message || '위시리스트 추가 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const removeFromWishlist = async (wishlistItemDbId: number) => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const response = await fetch(`http://localhost:5000/api/wishlist/${wishlistItemDbId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('위시리스트에서 상품 삭제에 실패했습니다.');
      }
      alert('위시리스트에서 상품이 삭제되었습니다.');
      fetchWishlistItems();
    } catch (err: any) {
      setError(err.message);
    }
  };

  const isProductInWishlist = (productId: number, size: string, color: string) => {
    return wishlistItems.some(item => item.productId === productId && item.size === size && item.color === color);
  };

  return (
    <WishlistContext.Provider value={{ wishlistItems, addToWishlist, removeFromWishlist, isProductInWishlist, fetchWishlistItems, loading, error }}>
      {children}
    </WishlistContext.Provider>
  );
}

export function useWishlist() {
  const context = useContext(WishlistContext);
  if (context === undefined) {
    throw new Error('useWishlist must be used within a WishlistProvider');
  }
  return context;
}
