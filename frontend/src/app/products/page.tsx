'use client';

import { useEffect, useState, Suspense } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { Product } from '@/types/Product';

function ProductsContent() {
  const [products, setProducts] = useState<Product[]>([]);
  const [filteredProducts, setFilteredProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  const searchParams = useSearchParams();
  const query = searchParams.get('q');

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      try {
        const response = await fetch('http://localhost:5000/api/products');
        if (!response.ok) {
          throw new Error('상품을 불러오는 데 실패했습니다.');
        }
        const data: Product[] = await response.json();
        setProducts(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchProducts();
  }, []);

  useEffect(() => {
    if (query) {
      const lowercasedQuery = query.toLowerCase();
      const filtered = products.filter(product => 
        product.name.toLowerCase().includes(lowercasedQuery) ||
        product.category.toLowerCase().includes(lowercasedQuery) ||
        product.description.toLowerCase().includes(lowercasedQuery)
      );
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts(products);
    }
  }, [query, products]);

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">상품 목록을 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">
        {query ? `'${query}'에 대한 검색 결과` : '모든 상품'}
      </h1>
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
        {filteredProducts.map((product) => (
          <div key={product.id} className="bg-white rounded-xl shadow-lg overflow-hidden transform transition-transform duration-300 hover:scale-105">
            <Link href={`/products/${product.id}`} className="block">
              <img src={product.image} alt={product.name} className="w-full h-56 object-cover" />
            </Link>
            <div className="p-5">
              <h2 className="text-xl font-bold text-gray-800 mb-2 truncate">{product.name}</h2>
              <p className="text-2xl font-extrabold text-blue-600 mb-3">{parseFloat(product.price).toLocaleString()}원</p>
              <p className="text-gray-600 text-sm mb-1">카테고리: {product.category}</p>
              <p className="text-gray-600 text-sm">성별: {product.gender}</p>
              <Link href={`/products/${product.id}`} className="mt-4 block text-center bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors duration-300">
                상세 보기
              </Link>
            </div>
          </div>
        ))}
      </div>
      {filteredProducts.length === 0 && (
        <p className="text-center text-gray-500 mt-10 text-lg">
          {query ? '검색 결과가 없습니다.' : '등록된 상품이 없습니다.'}
        </p>
      )}
    </div>
  );
}

// Next.js 13 requires a Suspense boundary when using useSearchParams at the page level.
export default function ProductsPage() {
  return (
    <Suspense fallback={<div className="text-center py-10 text-lg font-semibold">로딩 중...</div>}>
      <ProductsContent />
    </Suspense>
  );
}