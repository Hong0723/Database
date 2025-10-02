'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

interface OrderItem {
  product_id: number;
  quantity: number;
  price: string;
  productName: string;
  image: string;
}

interface Order {
  id: number;
  userId: number;
  date: string;
  total: string;
  items: OrderItem[];
}

export default function MyPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('token');
    router.push('/login');
  };

  const toggleDropdown = () => {
    setIsDropdownOpen(!isDropdownOpen);
  };

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) {
      router.push('/login');
      return;
    }

    async function fetchOrders() {
      try {
        const response = await fetch('http://localhost:5000/api/orders', {
          headers: {
            'Authorization': `Bearer ${token}`,
          },
        });

        if (!response.ok) {
          throw new Error('주문 내역을 불러오는 데 실패했습니다.');
        }
        const data: Order[] = await response.json();
        setOrders(data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, []);

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">주문 내역을 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  return (
    <div className="bg-gradient-to-br from-blue-100 to-blue-200 min-h-screen p-4">
      <div className="container mx-auto p-6">
        <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">마이페이지</h1>



        <div className="bg-white p-8 rounded-xl shadow-lg">
          <h2 className="text-2xl font-semibold mb-6 text-gray-800">나의 주문 내역</h2>
          {orders.length === 0 ? (
            <div className="text-center py-10">
              <p className="text-xl text-gray-600 mb-4">아직 주문 내역이 없습니다.</p>
              <Link href="/products" className="bg-indigo-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-indigo-700 transition-colors duration-300 text-lg font-semibold">
                쇼핑 계속하기
              </Link>
            </div>
          ) : (
            <div className="space-y-6">
              {orders.map(order => (
                <div key={order.id} className="border border-gray-200 rounded-lg p-6 shadow-sm">
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-xl font-bold text-gray-900">주문 번호: {order.id}</h3>
                    <p className="text-gray-600">주문 날짜: {new Date(order.date).toLocaleDateString()}</p>
                  </div>
                  <div className="mb-4">
                    <p className="text-lg font-semibold text-gray-800">총 결제 금액: {parseFloat(order.total).toLocaleString()}원</p>
                  </div>
                  <h4 className="text-lg font-semibold text-gray-800 mb-3">주문 상품:</h4>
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
                        {order.items.map(item => (
                          <tr key={item.product_id}>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <img src={item.image} alt={item.productName} className="w-16 h-16 object-cover rounded-md" />
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <p className="text-base font-medium text-gray-900">{item.productName}</p>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-base text-gray-900">{parseFloat(item.price).toLocaleString()}원</td>
                            <td className="px-6 py-4 whitespace-nowrap text-base text-gray-900">{item.quantity}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-base font-semibold text-gray-900">{(parseFloat(item.price) * item.quantity).toLocaleString()}원</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
