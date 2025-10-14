import { useState } from "react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import  Badge from "./ui/badge";
import { Separator } from "./ui/separator";
import { Textarea } from "./ui/textarea";
import { Star, Heart, ShoppingCart, Minus, Plus } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

interface Review {
  id: string;
  author: string;
  rating: number;
  content: string;
  date: string;
  helpful: number;
}

const mockReviews: Review[] = [
  {
    id: "1",
    author: "김**",
    rating: 5,
    content: "정말 좋은 상품이에요! 품질도 만족스럽고 디자인도 예뻐요.",
    date: "2025.9.25",
    helpful: 12
  },
  {
    id: "2", 
    author: "이**",
    rating: 4,
    content: "사이즈가 딱 맞고 착용감이 편해요. 추천합니다.",
    date: "2025.9.20",
    helpful: 8
  }
];

export function ProductDetail() {
  const [selectedSize, setSelectedSize] = useState("M");
  const [quantity, setQuantity] = useState(1);
  const [isWishlisted, setIsWishlisted] = useState(false);
  const [selectedTab, setSelectedTab] = useState("description");

  const sizes = ["S", "M", "L", "XL"];
  const colors = ["블랙", "화이트", "네이비"];

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta));
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star 
        key={i} 
        className={`h-4 w-4 ${i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`} 
      />
    ));
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Breadcrumb */}
        <nav className="mb-6 text-sm text-gray-600">
          <span>홈</span> &gt; <span>의류</span> &gt; <span>티셔츠</span> &gt; <span className="text-gray-900">스타일리시 티셔츠</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Product Images */}
          <div className="space-y-4">
            <div className="aspect-square bg-white rounded-lg overflow-hidden border border-gray-200">
              <ImageWithFallback
                src="https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=600&h=600&fit=crop"
                alt="스타일리시 티셔츠"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-4 gap-2">
              {[1,2,3,4].map((i) => (
                <div key={i} className="aspect-square bg-white rounded border border-gray-200 overflow-hidden cursor-pointer hover:border-blue-400">
                  <ImageWithFallback
                    src={`https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=150&h=150&fit=crop&crop=entropy&seed=${i}`}
                    alt={`상품 이미지 ${i}`}
                    className="w-full h-full object-cover"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Product Info */}
          <div className="space-y-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-2">스타일리시 티셔츠</h1>
              <div className="flex items-center gap-2 mb-4">
                <div className="flex items-center gap-1">
                  {renderStars(4)}
                  <span className="text-sm text-gray-600 ml-1">(4.0)</span>
                </div>
                <span className="text-sm text-gray-400">|</span>
                <span className="text-sm text-gray-600">리뷰 127개</span>
              </div>
              <div className="flex items-center gap-3 mb-4">
                <span className="text-3xl font-bold text-blue-600">29,000원</span>
                <span className="text-lg text-gray-400 line-through">39,000원</span>
                <Badge className="bg-red-100 text-red-800 border-red-200">25% 할인</Badge>
              </div>
              <p className="text-gray-600 leading-relaxed">
                편안하고 스타일리시한 디자인의 티셔츠입니다. 
                고품질 원단을 사용하여 착용감이 우수하며, 다양한 코디에 활용할 수 있습니다.
              </p>
            </div>

            {/* Product Options */}
            <div className="space-y-4">
              {/* Size Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">사이즈:</label>
                <div className="flex gap-2">
                  {sizes.map((size) => (
                    <button
                      key={size}
                      onClick={() => setSelectedSize(size)}
                      className={`px-4 py-2 border rounded-md transition-colors ${
                        selectedSize === size
                          ? "border-blue-500 bg-blue-50 text-blue-600"
                          : "border-gray-300 hover:border-gray-400"
                      }`}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">색상:</label>
                <div className="flex gap-2">
                  {colors.map((color) => (
                    <button
                      key={color}
                      className="px-4 py-2 border border-gray-300 rounded-md hover:border-gray-400 transition-colors"
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div>
                <label className="block text-sm font-medium text-gray-900 mb-2">수량:</label>
                <div className="flex items-center gap-3">
                  <div className="flex items-center border border-gray-300 rounded-md">
                    <button
                      onClick={() => handleQuantityChange(-1)}
                      className="p-2 hover:bg-gray-100 transition-colors"
                    >
                      <Minus className="h-4 w-4" />
                    </button>
                    <span className="px-4 py-2 border-x border-gray-300 min-w-[60px] text-center">
                      {quantity}
                    </span>
                    <button
                      onClick={() => handleQuantityChange(1)}
                      className="p-2 hover:bg-gray-100 transition-colors"
                    >
                      <Plus className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="space-y-3">
              <div className="flex gap-3">
                <Button 
                  size="lg" 
                  className="flex-1 bg-blue-600 hover:bg-blue-700"
                >
                  <ShoppingCart className="h-5 w-5 mr-2" />
                  장바구니 담기
                </Button>
                <Button
                  variant="outline"
                  size="lg"
                  onClick={() => setIsWishlisted(!isWishlisted)}
                  className={isWishlisted ? "border-red-300 text-red-600" : ""}
                >
                  <Heart className={`h-5 w-5 ${isWishlisted ? "fill-red-500 text-red-500" : ""}`} />
                </Button>
              </div>
              <Button size="lg" className="w-full bg-green-600 hover:bg-green-700">
                바로 구매하기
              </Button>
            </div>

            {/* Shipping Info */}
            <div className="bg-gray-50 p-4 rounded-lg">
              <h4 className="font-medium text-gray-900 mb-2">배송 정보</h4>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• 무료배송 (50,000원 이상 주문시)</li>
                <li>• 일반배송: 2-3일 소요</li>
                <li>• 당일배송 가능지역: 서울, 경기 일부</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Product Details Tabs */}
        <Card className="bg-white">
          <CardContent className="p-0">
            {/* Tab Navigation */}
            <div className="border-b border-gray-200">
              <div className="flex">
                {[
                  { id: "description", label: "상품 설명" },
                  { id: "reviews", label: "상품 리뷰" },
                  { id: "qna", label: "상품 문의" },
                  { id: "shipping", label: "배송/교환/반품" }
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setSelectedTab(tab.id)}
                    className={`px-6 py-4 font-medium transition-colors ${
                      selectedTab === tab.id
                        ? "text-blue-600 border-b-2 border-blue-600"
                        : "text-gray-600 hover:text-gray-900"
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {selectedTab === "description" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">상품 상세 정보</h3>
                    <div className="prose max-w-none">
                      <p className="text-gray-600 leading-relaxed mb-4">
                        고급스러운 원단과 정교한 재단으로 완성된 프리미엄 티셔츠입니다. 
                        편안한 착용감과 우수한 내구성을 자랑하며, 다양한 스타일링이 가능합니다.
                      </p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">소재 정보</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• 면 100%</li>
                            <li>• 친환경 염색</li>
                            <li>• 형태 안정성 우수</li>
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">관리 방법</h4>
                          <ul className="text-sm text-gray-600 space-y-1">
                            <li>• 찬물 세탁 권장</li>
                            <li>• 표백제 사용 금지</li>
                            <li>• 그늘에서 건조</li>
                          </ul>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {selectedTab === "reviews" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">상품 리뷰 ({mockReviews.length}개)</h3>
                    <Button variant="outline">리뷰 작성</Button>
                  </div>
                  
                  <div className="space-y-4">
                    {mockReviews.map((review) => (
                      <div key={review.id} className="border border-gray-200 rounded-lg p-4">
                        <div className="flex items-center justify-between mb-2">
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-gray-900">{review.author}</span>
                            <div className="flex items-center gap-1">
                              {renderStars(review.rating)}
                            </div>
                            <span className="text-sm text-gray-500">{review.date}</span>
                          </div>
                          <button className="text-sm text-gray-500 hover:text-gray-700">
                            도움됨 ({review.helpful})
                          </button>
                        </div>
                        <p className="text-gray-700">{review.content}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedTab === "qna" && (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-medium text-gray-900">상품 문의</h3>
                    <Button variant="outline">문의하기</Button>
                  </div>
                  
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-yellow-800">
                      이 상품과 관련된 문의를 남겨주세요. 빠른 시간 내에 답변드리겠습니다.
                    </p>
                  </div>

                  <div className="text-center py-8 text-gray-500">
                    아직 등록된 문의가 없습니다.
                  </div>
                </div>
              )}

              {selectedTab === "shipping" && (
                <div className="space-y-6">
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">배송 정보</h3>
                    <div className="space-y-3 text-sm text-gray-600">
                      <p>• 배송비: 3,000원 (50,000원 이상 구매시 무료배송)</p>
                      <p>• 배송기간: 주문 후 2-3일 소요</p>
                      <p>• 당일배송: 서울, 경기 일부 지역 (오후 2시 이전 주문시)</p>
                    </div>
                  </div>
                  
                  <Separator />
                  
                  <div>
                    <h3 className="text-lg font-medium text-gray-900 mb-4">교환/반품 정보</h3>
                    <div className="space-y-3 text-sm text-gray-600">
                      <p>• 교환/반품 기간: 상품 수령 후 7일 이내</p>
                      <p>• 교환/반품 배송비: 고객 부담 (단, 상품 하자시 무료)</p>
                      <p>• 교환/반품 불가 상품: 착용 흔적이 있는 상품, 세탁한 상품</p>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}