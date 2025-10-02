'use client';

import Link from 'next/link';
import { useCart } from '@/context/CartContext'; // Import the context

export default function CartPage() {
  // Use state and functions from the context
  const { cartItems, loading, error, updateQuantity, removeFromCart, total } = useCart();

  const handleRemove = (cartItemId: number) => {
    if (confirm('정말로 이 상품을 장바구니에서 삭제하시겠습니까?')) {
      removeFromCart(cartItemId);
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">장바구니를 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  return (
    <div className="container mx-auto p-6">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">장바구니</h1>
      {cartItems.length === 0 ? (
        <div className="text-center py-10">
          <p className="text-xl text-gray-600 mb-4">장바구니가 비어있습니다.</p>
          <Link href="/products" className="bg-blue-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-300 text-lg font-semibold">
            쇼핑 계속하기
          </Link>
        </div>
      ) : (
        <>
          <div className="bg-white p-8 rounded-xl shadow-lg mb-8">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">상품</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">가격</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">수량</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">소계</th>
                    <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"></th>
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
                        {/* Display selected size and color for the cart item */}
                        <small className="text-gray-500">사이즈: {item.size} / 색상: {item.color}</small>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-lg text-gray-900">{parseFloat(item.price).toLocaleString()}원</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <button
                            className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors duration-200"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity - 1)}
                          >
                            -
                          </button>
                          <span className="text-lg font-medium text-gray-900">{item.quantity}</span>
                          <button
                            className="px-3 py-1 border border-gray-300 rounded-md hover:bg-gray-100 transition-colors duration-200"
                            onClick={() => updateQuantity(item.cartItemId, item.quantity + 1)}
                          >
                            +
                          </button>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-lg font-semibold text-gray-900">{(parseFloat(item.price) * item.quantity).toLocaleString()}원</td>
                      <td className="px-6 py-4 whitespace-nowrap text-right">
                        <button
                          className="text-red-600 hover:text-red-900 transition-colors duration-200"
                          onClick={() => handleRemove(item.cartItemId)}
                        >
                          삭제
                        </button>
                      </td>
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
                {/* Use total from context */}
                <p className="text-2xl font-bold text-blue-600">{total.toLocaleString()}원</p>
              </div>
              <Link href="/checkout" className="w-full block text-center bg-blue-600 text-white px-6 py-3 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-300 text-lg font-semibold">
                결제 진행하기
              </Link>
            </div>
          </div>
        </>
      )}
    </div>
  );
}