'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';

interface Product {
  id: number;
  name: string;
  price: string;
  image: string;
}

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchFeaturedProducts() {
      try {
        const response = await fetch('http://localhost:5000/api/products');
        if (!response.ok) {
          throw new Error('추천 상품을 불러오는 데 실패했습니다.');
        }
        const data: Product[] = await response.json();
        setFeaturedProducts(data.slice(0, 4)); // 첫 4개 상품을 추천 상품으로 표시
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchFeaturedProducts();
  }, []);

  return (
    <div className="home-page">
      {/* Hero Banner */}
      <div className="container mx-auto my-8 p-4 bg-white rounded-xl shadow-lg">
        <div className="relative h-96 bg-cover bg-center rounded-lg overflow-hidden" style={{ backgroundImage: 'url(/images/hero-banner.jpg)' }}>
          <div className="absolute inset-0 bg-black bg-opacity-50 flex flex-col justify-center items-center text-white p-4">
            <h1 className="text-5xl md:text-6xl font-extrabold mb-4 text-center leading-tight animate-fade-in-down">
              새로운 시즌, 새로운 시작
            </h1>
            <p className="text-lg md:text-xl mb-8 text-center animate-fade-in-up">
              최신 트렌드를 모두 확인해보세요
            </p>
            <Link href="/products" className="px-8 py-4 bg-indigo-600 text-white text-xl font-semibold rounded-full shadow-lg hover:bg-indigo-700 transition-all duration-300 transform hover:scale-105 animate-bounce-in">
              쇼핑하기
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Products Section */}
      <div className="container mx-auto my-8 p-4 bg-white rounded-xl shadow-lg">
        <h2 className="text-3xl font-bold text-gray-900 mb-6 text-center">추천 상품</h2>
        {loading ? (
          <p className="text-center text-lg">상품을 불러오는 중...</p>
        ) : error ? (
          <p className="text-center text-red-600 text-lg">오류: {error}</p>
        ) : featuredProducts.length === 0 ? (
          <p className="text-center text-gray-500 text-lg">추천 상품이 없습니다.</p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map(product => (
              <div key={product.id} className="bg-gray-50 rounded-lg shadow-md overflow-hidden transform transition-transform duration-300 hover:scale-105">
                <img src={product.image} className="w-full h-48 object-cover" alt={product.name} />
                <div className="p-4 text-center">
                  <h5 className="text-lg font-semibold text-gray-800 mb-2 truncate">{product.name}</h5>
                  <p className="text-xl font-bold text-indigo-600 mb-3">{parseFloat(product.price).toLocaleString()}원</p>
                  <Link href={`/products/${product.id}`} className="inline-block bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition-colors duration-300">
                    상세 보기
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
