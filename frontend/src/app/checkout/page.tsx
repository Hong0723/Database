'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface CartItem {
  cartItemId: number;
  product_id: number;
  quantity: number;
  productName: string;
  price: string;
  image: string;
  sizes: string[];
  colors: string[];
}

export default function CheckoutPage() {
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();

  const fetchCartItems = async () => {
    setLoading(true);
    setError(null);
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/cart', {
        headers: {
          'Authorization': `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        throw new Error('장바구니를 불러오는 데 실패했습니다.');
      }
      const data: CartItem[] = await response.json();
      setCartItems(data);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCartItems();
  }, []);

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + parseFloat(item.price) * item.quantity, 0);
  };

  const handlePlaceOrder = async () => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    if (cartItems.length === 0) {
      alert('장바구니가 비어있습니다. 상품을 추가해주세요.');
      return;
    }

    if (!confirm('주문을 확정하시겠습니까?')) return;

    try {
      const response = await fetch('http://localhost:5000/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        alert(data.message);
        router.push('/mypage'); // 주문 성공 후 마이페이지로 이동
      } else {
        alert(data.message || '주문 처리 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">결제 정보를 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">결제하기</h1>
      {cartItems.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-xl text-gray-600 mb-4">장바구니가 비어있습니다. 상품을 추가해주세요.</p>
          <Link href="/products" className="bg-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-300 text-lg font-semibold">
            쇼핑 계속하기
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
            <h2 className="text-2xl font-semibold mb-4 text-gray-800">주문 상품 확인</h2>
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상품</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가격</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">수량</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">소계</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {cartItems.map(item => (
                    <tr key={item.cartItemId}>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <img src={item.image} alt={item.productName} className="w-20 h-20 object-cover rounded-md" />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <p className="text-lg font-medium text-gray-900">{item.productName}</p>
                        <small className="text-gray-500">사이즈: {item.sizes.join(', ')} / 색상: {item.colors.join(', ')}</small>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-900">{parseFloat(item.price).toLocaleString()}원</td>
                      <td className="px-6 py-4 whitespace-nowrap text-lg font-medium text-gray-900">{item.quantity}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-lg font-semibold text-gray-900">{(parseFloat(item.price) * item.quantity).toLocaleString()}원</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-end mb-8">
            <div className="bg-white p-6 rounded-xl shadow-lg w-full md:w-1/3">
              <h2 className="text-2xl font-semibold mb-4 text-gray-800">총 결제 금액</h2>
              <div className="flex justify-between items-center mb-4">
                <p className="text-lg text-gray-700">총액:</p>
                <p className="text-2xl font-bold text-indigo-600">{calculateTotal().toLocaleString()}원</p>
              </div>
              <button onClick={handlePlaceOrder} className="w-full block text-center bg-green-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-green-700 transition-colors duration-300 text-lg font-semibold">
                주문 확정하기
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
