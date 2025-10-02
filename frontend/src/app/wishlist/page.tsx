'use client';

import Link from 'next/link';
import { useWishlist } from '@/context/WishlistContext'; // Import the context

export default function WishlistPage() {
  // Use state and functions from the context
  const { wishlistItems, loading, error, removeFromWishlist } = useWishlist();

  const handleRemove = (wishlistItemDbId: number) => {
    if (confirm('정말로 이 상품을 위시리스트에서 삭제하시겠습니까?')) {
      removeFromWishlist(wishlistItemDbId);
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">위시리스트를 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">나의 위시리스트</h1>
      {wishlistItems.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-xl text-gray-600 mb-4">위시리스트가 비어있습니다.</p>
          <Link href="/products" className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-300 text-lg font-semibold">
            쇼핑 계속하기
          </Link>
        </div>
      ) : (
        <div className="bg-white p-8 rounded-xl shadow-lg">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {wishlistItems.map(item => (
              <div key={item.wishlistItemDbId} className="border rounded-lg shadow-md overflow-hidden flex flex-col transition-transform duration-300 hover:scale-105">
                <Link href={`/products/${item.productId}`} className="block">
                  <img src={item.image} alt={item.productName} className="w-full h-56 object-cover" />
                </Link>
                <div className="p-4 flex flex-col flex-grow">
                  <h2 className="text-xl font-bold text-gray-800 mb-2 truncate">{item.productName}</h2>
                  <p className="text-xl font-extrabold text-blue-600 mb-3">{parseFloat(item.price).toLocaleString()}원</p>
                  <div className="text-sm text-gray-600 space-y-1 mb-4">
                    <p>사이즈: <span className="font-semibold">{item.size}</span></p>
                    <p>색상: <span className="font-semibold">{item.color}</span></p>
                  </div>
                  <div className="flex justify-between items-center mt-auto pt-4 border-t">
                    <Link href={`/products/${item.productId}`} className="text-blue-600 hover:text-blue-800 text-sm font-medium">상세 보기</Link>
                    <button
                      onClick={() => handleRemove(item.wishlistItemDbId)}
                      className="text-red-600 hover:text-red-800 text-sm font-medium"
                    >
                      삭제
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}