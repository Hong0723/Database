'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';

// 클라이언트 측에서 JWT 디코딩을 위한 헬퍼 함수
const decodeJwt = (token: string) => {
  try {
    const base64Url = token.split('.')[1];
    const base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/');
    const jsonPayload = decodeURIComponent(atob(base64).split('').map(function(c) {
      return '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2);
    }).join(''));
    return JSON.parse(jsonPayload);
  } catch (e) {
    return null;
  }
};

interface Product {
  id: number;
  name: string;
  price: string;
  image: string;
  category: string;
  gender: string;
  description: string;
  sizes: string[];
  colors: string[];
}

interface DecodedToken {
  id: number;
  email: string;
  isAdmin: boolean;
  iat: number;
  exp: number;
}

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  const [newProduct, setNewProduct] = useState({
    name: '',
    price: '',
    image: '',
    category: '',
    gender: '',
    description: '',
    sizes: '',
    colors: '',
  });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const decodedToken = decodeJwt(token) as DecodedToken;
      if (decodedToken && decodedToken.isAdmin) {
        setIsAdmin(true);
        fetchProducts();
      } else {
        alert('관리자 권한이 없습니다.');
        router.push('/');
      }
    } catch (err) {
      console.error('토큰 디코딩 오류:', err);
      alert('유효하지 않은 토큰입니다. 다시 로그인해주세요.');
      localStorage.removeItem('token');
      router.push('/login');
    }
  }, []);

  const fetchProducts = async () => {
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
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch('http://localhost:5000/api/products', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newProduct,
          sizes: newProduct.sizes.split(',').map(s => s.trim()),
          colors: newProduct.colors.split(',').map(c => c.trim()),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setNewProduct({
          name: '',
          price: '',
          image: '',
          category: '',
          gender: '',
          description: '',
          sizes: '',
          colors: '',
        });
        fetchProducts();
      } else {
        alert(data.message || '상품 추가 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const handleEditClick = (product: Product) => {
    setEditingProduct(product);
    setNewProduct({
      name: product.name,
      price: product.price.toString(),
      image: product.image,
      category: product.category,
      gender: product.gender,
      description: product.description,
      sizes: product.sizes.join(','),
      colors: product.colors.join(','),
    });
  };

  const handleUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:5000/api/products/${editingProduct.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...newProduct,
          sizes: newProduct.sizes.split(',').map(s => s.trim()),
          colors: newProduct.colors.split(',').map(c => c.trim()),
        }),
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setEditingProduct(null);
        setNewProduct({
          name: '',
          price: '',
          image: '',
          category: '',
          gender: '',
          description: '',
          sizes: '',
          colors: '',
        });
        fetchProducts();
      } else {
        alert(data.message || '상품 업데이트 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  const handleDeleteProduct = async (productId: number) => {
    if (!confirm('정말로 이 상품을 삭제하시겠습니까?')) return;

    const token = localStorage.getItem('token');
    if (!token) return;

    try {
      const response = await fetch(`http://localhost:5000/api/products/${productId}`, {
        method: 'DELETE',
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        fetchProducts();
      } else {
        alert(data.message || '상품 삭제 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">관리자 페이지를 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  if (!isAdmin) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">관리자 권한이 없습니다.</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">관리자 페이지</h1>

      {/* 상품 추가/수정 폼 */}
      <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800">{editingProduct ? '상품 수정' : '새 상품 추가'}</h2>
        <form onSubmit={editingProduct ? handleUpdateProduct : handleAddProduct} className="space-y-6">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-gray-700">상품명</label>
            <input type="text" id="name" name="name" value={newProduct.name} onChange={(e) => setNewProduct({ ...newProduct, name: e.target.value })} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required />
          </div>
          <div>
            <label htmlFor="price" className="block text-sm font-medium text-gray-700">가격</label>
            <input type="number" id="price" name="price" value={newProduct.price} onChange={(e) => setNewProduct({ ...newProduct, price: e.target.value })} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" required />
          </div>
          <div>
            <label htmlFor="image" className="block text-sm font-medium text-gray-700">이미지 URL</label>
            <input type="text" id="image" name="image" value={newProduct.image} onChange={(e) => setNewProduct({ ...newProduct, image: e.target.value })} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="category" className="block text-sm font-medium text-gray-700">카테고리</label>
            <input type="text" id="category" name="category" value={newProduct.category} onChange={(e) => setNewProduct({ ...newProduct, category: e.target.value })} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="gender" className="block text-sm font-medium text-gray-700">성별</label>
            <input type="text" id="gender" name="gender" value={newProduct.gender} onChange={(e) => setNewProduct({ ...newProduct, gender: e.target.value })} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm" />
          </div>
          <div>
            <label htmlFor="description" className="block text-sm font-medium text-gray-700">상품 설명</label>
            <textarea id="description" name="description" value={newProduct.description} onChange={(e) => setNewProduct({ ...newProduct, description: e.target.value })} rows={4} className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm"></textarea>
          </div>
          <div>
            <label htmlFor="sizes" className="block text-sm font-medium text-gray-700 mb-2">사이즈</label>
            <div className="flex flex-wrap gap-2">
              {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map(sizeOption => (
                <button
                  key={sizeOption}
                  type="button"
                  onClick={() => {
                    const currentSizes = Array.isArray(newProduct.sizes) ? newProduct.sizes : (newProduct.sizes ? newProduct.sizes.split(',').map(s => s.trim()) : []);
                    if (currentSizes.includes(sizeOption)) {
                      setNewProduct({ ...newProduct, sizes: currentSizes.filter(s => s !== sizeOption).join(',') });
                    } else {
                      setNewProduct({ ...newProduct, sizes: [...currentSizes, sizeOption].join(',') });
                    }
                  }}
                  className={`px-4 py-2 border rounded-md text-sm font-medium transition-colors duration-200 ${Array.isArray(newProduct.sizes) ? newProduct.sizes.includes(sizeOption) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50' : (newProduct.sizes && newProduct.sizes.split(',').map(s => s.trim()).includes(sizeOption) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50')}`}
                >
                  {sizeOption}
                </button>
              ))}
            </div>
          </div>
          <div>
            <label htmlFor="colors" className="block text-sm font-medium text-gray-700 mb-2">색상</label>
            <div className="flex flex-wrap gap-2">
              {['빨강', '파랑', '초록', '검정', '흰색', '회색'].map(colorOption => (
                <button
                  key={colorOption}
                  type="button"
                  onClick={() => {
                    const currentColors = Array.isArray(newProduct.colors) ? newProduct.colors : (newProduct.colors ? newProduct.colors.split(',').map(c => c.trim()) : []);
                    if (currentColors.includes(colorOption)) {
                      setNewProduct({ ...newProduct, colors: currentColors.filter(c => c !== colorOption).join(',') });
                    } else {
                      setNewProduct({ ...newProduct, colors: [...currentColors, colorOption].join(',') });
                    }
                  }}
                  className={`px-4 py-2 border rounded-md text-sm font-medium transition-colors duration-200 ${Array.isArray(newProduct.colors) ? newProduct.colors.includes(colorOption) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50' : (newProduct.colors && newProduct.colors.split(',').map(c => c.trim()).includes(colorOption) ? 'bg-indigo-600 text-white border-indigo-600' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50')}`}
                >
                  {colorOption}
                </button>
              ))}
            </div>
          </div>
          <button type="submit" className="w-full bg-indigo-600 text-white py-3 px-4 rounded-md shadow-md hover:bg-indigo-700 transition-colors duration-300 text-lg font-semibold">
            {editingProduct ? '상품 수정' : '상품 추가'}
          </button>
          {editingProduct && (
            <button type="button" onClick={() => setEditingProduct(null)} className="w-full mt-3 bg-gray-500 text-white py-3 px-4 rounded-md shadow-md hover:bg-gray-600 transition-colors duration-300 text-lg font-semibold">
              취소
            </button>
          )}
        </form>
      </div>

      {/* 상품 목록 */}
      <div className="bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800">등록된 상품</h2>
        {products.length === 0 ? (
          <p className="text-center text-gray-500 text-lg">등록된 상품이 없습니다.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상품명</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가격</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">카테고리</th>
                  <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">액션</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.name}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.price}원</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{product.category}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <button onClick={() => handleEditClick(product)} className="text-indigo-600 hover:text-indigo-900 mr-4 transition-colors duration-200">수정</button>
                      <button onClick={() => handleDeleteProduct(product.id)} className="text-red-600 hover:text-red-900 transition-colors duration-200">삭제</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
