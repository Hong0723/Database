'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Product } from '@/types/Product';
import { useCart } from '@/context/CartContext';
import { useWishlist } from '@/context/WishlistContext';
import { useAuth } from '@/context/AuthContext';

// Helper function to determine if a color is light or dark
// Returns true for light colors, false for dark colors
const isColorLight = (colorName: string): boolean => {
  const name = colorName.toLowerCase();
  // Simple check for common light colors, can be expanded
  const lightColors = ['white', 'yellow', 'beige', 'lime', 'aqua', 'silver', 'lightgray', 'pink'];
  // Check against hex values for more accuracy if needed
  return lightColors.some(lightColor => name.includes(lightColor));
};


interface DecodedToken {
  id: number;
  email: string;
  isAdmin: boolean;
  iat: number;
  exp: number;
}

interface Review {
  id: number;
  productId: number;
  userId: number;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

// Star Rating Component
const StarRating = ({ rating }: { rating: number }) => {
  const stars = [];
  for (let i = 1; i <= 5; i++) {
    stars.push(
      <span key={i} className={`text-2xl ${i <= rating ? 'text-yellow-400' : 'text-gray-300'}`}>
        ★
      </span>
    );
  }
  return <div className="flex">{stars}</div>;
};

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

export default function ProductDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { addToCart } = useCart();
  const { wishlistItems, addToWishlist, removeFromWishlist, isProductInWishlist } = useWishlist();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [selectedSize, setSelectedSize] = useState<string | null>(null);
  const [selectedColor, setSelectedColor] = useState<string | null>(null);

  const [reviews, setReviews] = useState<Review[]>([]);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');

  const fetchProductAndReviews = async () => {
    setLoading(true);
    setError(null);
    setReviewsLoading(true);
    try {
      // Fetch product details
      const productResponse = await fetch(`http://localhost:5000/api/products/${id}`);
      if (!productResponse.ok) {
        throw new Error('상품 상세 정보를 불러오는 데 실패했습니다.');
      }
      const productData: Product = await productResponse.json();
      setProduct(productData);

      // Fetch reviews for the product
      const reviewsResponse = await fetch(`http://localhost:5000/api/reviews?productId=${id}`);
      if (!reviewsResponse.ok) {
        throw new Error('리뷰를 불러오는 데 실패했습니다.');
      }
      const reviewsData: Review[] = await reviewsResponse.json();
      setReviews(reviewsData);

    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
      setReviewsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      fetchProductAndReviews();
    }
  }, [id]);

  const handleAddToCartClick = async () => {
    if (!product) return;
    if (!selectedSize) {
      alert('사이즈를 선택해주세요.');
      return;
    }
    if (!selectedColor) {
      alert('색상을 선택해주세요.');
      return;
    }
    addToCart(product, selectedSize, selectedColor, 1); // quantity is 1
  };

  const handleToggleWishlist = async () => {
    if (!product) return;
    if (!selectedSize) {
      alert('사이즈를 선택해주세요.');
      return;
    }
    if (!selectedColor) {
      alert('색상을 선택해주세요.');
      return;
    }

    const token = localStorage.getItem('token');
    if (!token) {
      alert('로그인이 필요합니다.');
      router.push('/login');
      return;
    }

    const currentWishlistItem = wishlistItems.find(
      item => item.productId === product.id && item.size === selectedSize && item.color === selectedColor
    );

    if (currentWishlistItem) {
      removeFromWishlist(currentWishlistItem.wishlistItemDbId);
    } else {
      addToWishlist(product, selectedSize, selectedColor);
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) {
      alert('리뷰를 작성하려면 로그인이 필요합니다.');
      router.push('/login');
      return;
    }
    if (!newComment.trim()) {
      alert('리뷰 내용을 입력해주세요.');
      return;
    }

    try {
      const decodedToken = decodeJwt(token) as DecodedToken;
      const response = await fetch('http://localhost:5000/api/reviews', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`,
        },
        body: JSON.stringify({
          productId: product!.id,
          userId: decodedToken.id,
          userName: decodedToken.email.split('@')[0], // Simple username from email
          rating: newRating,
          comment: newComment,
        }),
      });
      const data = await response.json();
      if (response.ok) {
        alert(data.message);
        setNewComment('');
        setNewRating(5);
        fetchProductAndReviews(); // 리뷰 목록 새로고침
      } else {
        alert(data.message || '리뷰 제출 중 오류가 발생했습니다.');
      }
    } catch (err) {
      alert('서버와 통신 중 오류가 발생했습니다.');
    }
  };

  if (loading) {
    return <div className="text-center py-10 text-lg font-semibold">상품 상세 정보를 불러오는 중...</div>;
  }

  if (error) {
    return <div className="text-center py-10 text-red-600 text-lg font-semibold">오류: {error}</div>;
  }

  if (!product) {
    return <div className="text-center py-10 text-lg font-semibold">상품을 찾을 수 없습니다.</div>;
  }

  const isCurrentVariantInWishlist = isProductInWishlist(product.id, selectedSize || '', selectedColor || '');

  return (
    <div className="container mx-auto p-6 bg-white rounded-xl shadow-lg">
      <h1 className="text-4xl font-extrabold mb-8 text-center text-gray-900">{product.name}</h1>
      <div className="flex flex-col md:flex-row gap-10">
        <div className="md:w-1/2">
          <img src={product.image} alt={product.name} className="w-full h-auto rounded-lg shadow-md" />
        </div>
        <div className="md:w-1/2 flex flex-col justify-between">
          <div>
            <p className="text-4xl font-extrabold text-blue-700 mb-4">{parseFloat(product.price).toLocaleString()}원</p>
            <p className="text-gray-700 text-lg mb-2">카테고리: <span className="font-medium">{product.category}</span></p>
            <p className="text-gray-700 text-lg mb-2">성별: <span className="font-medium">{product.gender}</span></p>
            <p className="text-gray-800 text-lg mb-6 leading-relaxed">설명: {product.description}</p>

            {/* 사이즈 선택 */}
            {product.sizes && product.sizes.length > 0 && (
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">사이즈:</h3>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sizeOption, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedSize(sizeOption)}
                      className={`px-5 py-2 border rounded-full text-base font-medium transition-all duration-200 ${selectedSize === sizeOption ? 'bg-blue-600 text-white border-transparent ring-2 ring-offset-2 ring-blue-500' : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'}`}
                    >
                      {sizeOption}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* 색상 선택 */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <h3 className="text-xl font-semibold text-gray-800 mb-2">색상:</h3>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map((colorOption, index) => {
                    const isLight = isColorLight(colorOption);
                    const textColor = isLight ? 'text-black' : 'text-white';
                    const ringColor = isLight ? 'ring-gray-400' : 'ring-white';

                    return (
                      <button
                        key={index}
                        onClick={() => setSelectedColor(colorOption)}
                        className={`px-5 py-2 border rounded-full text-base font-medium transition-all duration-200 ${textColor} ${selectedColor === colorOption ? `ring-2 ring-offset-2 ${ringColor}` : 'border-gray-400'}`}
                        style={{ backgroundColor: colorOption.toLowerCase() }}
                      >
                        {colorOption}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex gap-4 mt-6">
            <button onClick={handleToggleWishlist} className={`flex-1 text-xl font-semibold py-3 rounded-lg shadow-md transition-colors duration-300 ${isCurrentVariantInWishlist ? 'bg-red-500 text-white hover:bg-red-600' : 'bg-white text-red-500 border border-red-500 hover:bg-red-50'}`}>
              {isCurrentVariantInWishlist ? '위시리스트에서 제거' : '위시리스트에 추가'}
            </button>
            <button onClick={handleAddToCartClick} className="flex-1 bg-blue-600 text-white text-xl font-semibold py-3 rounded-lg shadow-md hover:bg-blue-700 transition-colors duration-300">
              장바구니에 담기
            </button>
          </div>
        </div>
      </div>

      {/* 리뷰 섹션 */}
      <div className="mt-12 bg-white p-8 rounded-xl shadow-lg">
        <h2 className="text-3xl font-bold text-gray-900 mb-6">상품 리뷰</h2>
        
        {/* 리뷰 작성 폼 */}
        <div className="mb-8 p-6 border border-gray-200 rounded-lg bg-gray-50">
          <h3 className="text-xl font-semibold mb-4">리뷰 작성하기</h3>
          <form onSubmit={handleReviewSubmit} className="space-y-4">
            <div>
              <label htmlFor="rating" className="block text-sm font-medium text-gray-700">평점</label>
              <select 
                id="rating" 
                className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                value={newRating}
                onChange={(e) => setNewRating(Number(e.target.value))}
              >
                <option value={5}>★★★★★ (5/5)</option>
                <option value={4}>★★★★☆ (4/5)</option>
                <option value={3}>★★★☆☆ (3/5)</option>
                <option value={2}>★★☆☆☆ (2/5)</option>
                <option value={1}>★☆☆☆☆ (1/5)</option>
              </select>
            </div>
            <div>
              <label htmlFor="comment" className="block text-sm font-medium text-gray-700">리뷰 내용</label>
              <textarea 
                id="comment" 
                className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm"
                rows={4} 
                value={newComment} 
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="리뷰를 작성해주세요."
              ></textarea>
            </div>
            <button type="submit" className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
              리뷰 제출
            </button>
          </form>
        </div>

        {/* 리뷰 목록 */}
        {reviewsLoading ? (
          <p className="text-center text-gray-600">리뷰를 불러오는 중...</p>
        ) : reviews.length > 0 ? (
          <div className="space-y-4">
            {reviews.map(review => (
              <div key={review.id} className="bg-white p-5 border border-gray-200 rounded-lg shadow-sm">
                <div className="flex justify-between items-center mb-2">
                  <h4 className="text-lg font-semibold text-gray-800">{review.userName}</h4>
                  <StarRating rating={review.rating} />
                </div>
                <p className="text-gray-700 mb-2">{review.comment}</p>
                <p className="text-sm text-gray-500">{new Date(review.createdAt).toLocaleDateString()}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-center text-gray-600">아직 작성된 리뷰가 없습니다.</p>
        )}
      </div>
    </div>
  );
}