import { useState } from "react";
import { Dialog, DialogContent, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";
import Badge from "./ui/badge";
import { Separator } from "./ui/separator";
import { Star, Heart, ShoppingCart, Minus, Plus, X } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner";
import type { Product } from "../types";

interface ProductDetailDialogProps {
  product: Product | null;
  open: boolean;
  onClose: () => void;
  onAddToCart: (item: {
    productId: string;
    name: string;
    price: number;
    image: string;
    size: string;
    color: string;
    quantity: number;
  }) => void;
  onBuyNow?: (item: {
    productId: string;
    name: string;
    price: number;
    image: string;
    size: string;
    color: string;
    quantity: number;
  }) => void;
  onWishlistToggle?: (productId: string) => void;
  isInWishlist?: boolean;
  isLoggedIn?: boolean;
}

const sizes = ["S", "M", "L", "XL"];
const colors = [
  { name: "블랙", value: "#000000" },
  { name: "화이트", value: "#FFFFFF" },
  { name: "네이비", value: "#000080" },
  { name: "베이지", value: "#F5F5DC" },
];

export function ProductDetailDialog({
  product,
  open,
  onClose,
  onAddToCart,
  onBuyNow,
  onWishlistToggle,
  isInWishlist = false,
  isLoggedIn = true,
}: ProductDetailDialogProps) {
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);
  const [selectedTab, setSelectedTab] = useState("description");

  if (!product) return null;

  const handleQuantityChange = (delta: number) => {
    setQuantity(Math.max(1, quantity + delta));
  };

  const handleAddToCart = () => {
    if (!isLoggedIn) {
      toast.error("로그인이 필요합니다");
      return;
    }
    
    if (!selectedSize) {
      toast.error("사이즈를 선택해주세요");
      return;
    }
    if (!selectedColor) {
      toast.error("색상을 선택해주세요");
      return;
    }

    onAddToCart({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });

    toast.success("장바구니에 추가되었습니다");
    // Reset selections
    setSelectedSize("");
    setSelectedColor("");
    setQuantity(1);
  };

  const handleBuyNow = () => {
    if (!isLoggedIn) {
      toast.error("로그인이 필요합니다");
      onClose();
      return;
    }
    
    if (!selectedSize) {
      toast.error("사이즈를 선택해주세요");
      return;
    }
    if (!selectedColor) {
      toast.error("색상을 선택해주세요");
      return;
    }

    onBuyNow?.({
      productId: product.id,
      name: product.name,
      price: product.price,
      image: product.image,
      size: selectedSize,
      color: selectedColor,
      quantity,
    });

    // Reset selections
    setSelectedSize("");
    setSelectedColor("");
    setQuantity(1);
  };

  const handleWishlist = () => {
    onWishlistToggle?.(product.id);
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`h-4 w-4 ${
          i < Math.floor(rating) ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto p-0" aria-describedby={undefined}>
        <DialogTitle className="sr-only">{product.name}</DialogTitle>
        <div className="relative">
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute right-4 top-4 z-10 p-2 bg-white/90 rounded-full hover:bg-white transition-colors"
          >
            <X className="h-4 w-4" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6">
            {/* Product Images */}
            <div className="space-y-4">
              <div className="aspect-square bg-gray-100 rounded-lg overflow-hidden border border-gray-200 relative">
                <ImageWithFallback
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
                {/* Badges */}
                <div className="absolute top-2 left-2 flex flex-col gap-1">
                  {product.isNew && (
                    <Badge variant="secondary" className="bg-green-500 text-white">
                      신상품
                    </Badge>
                  )}
                  {product.isSale && (
                    <Badge variant="destructive">-{product.salePercentage}%</Badge>
                  )}
                </div>
              </div>
            </div>

            {/* Product Info */}
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">{product.name}</h2>
                <div className="flex items-center gap-2 mb-3">
                  <div className="flex items-center gap-1">
                    {renderStars(product.rating)}
                    <span className="text-sm text-gray-600 ml-1">({product.rating})</span>
                  </div>
                  <span className="text-sm text-gray-400">|</span>
                  <span className="text-sm text-gray-600">리뷰 {product.reviewCount}개</span>
                </div>
                <div className="flex items-center gap-3 mb-3">
                  <span className="text-2xl font-bold text-blue-600">
                    {product.price.toLocaleString()}원
                  </span>
                  {product.originalPrice && (
                    <>
                      <span className="text-lg text-gray-400 line-through">
                        {product.originalPrice.toLocaleString()}원
                      </span>
                      <Badge className="bg-red-100 text-red-800 border-red-200">
                        {product.salePercentage}% 할인
                      </Badge>
                    </>
                  )}
                </div>
              </div>

              <Separator />

              {/* Product Options */}
              <div className="space-y-4">
                {/* Size Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    사이즈 <span className="text-red-500">*</span>
                  </label>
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
                  <label className="block text-sm font-medium text-gray-900 mb-2">
                    색상 <span className="text-red-500">*</span>
                  </label>
                  <div className="flex gap-2">
                    {colors.map((color) => (
                      <button
                        key={color.name}
                        onClick={() => setSelectedColor(color.name)}
                        className={`px-4 py-2 border rounded-md transition-colors flex items-center gap-2 ${
                          selectedColor === color.name
                            ? "border-blue-500 bg-blue-50 text-blue-600"
                            : "border-gray-300 hover:border-gray-400"
                        }`}
                      >
                        <div
                          className="w-4 h-4 rounded-full border border-gray-300"
                          style={{ backgroundColor: color.value }}
                        />
                        {color.name}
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

              <Separator />

              {/* Total Price */}
              <div className="bg-gray-50 p-4 rounded-lg">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">총 상품 금액</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {(product.price * quantity).toLocaleString()}원
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <Button
                    size="lg"
                    className="flex-1 bg-blue-600 hover:bg-blue-700"
                    onClick={handleAddToCart}
                  >
                    <ShoppingCart className="h-5 w-5 mr-2" />
                    장바구니 담기
                  </Button>
                  <Button
                    variant="outline"
                    size="lg"
                    onClick={handleWishlist}
                    className={isInWishlist ? "border-red-300 text-red-600" : ""}
                  >
                    <Heart
                      className={`h-5 w-5 ${isInWishlist ? "fill-red-500 text-red-500" : ""}`}
                    />
                  </Button>
                </div>
                <Button size="lg" className="w-full bg-green-600 hover:bg-green-700" onClick={handleBuyNow}>
                  바로 구매하기
                </Button>
              </div>

              {/* Shipping Info */}
              <div className="bg-gray-50 p-3 rounded-lg">
                <h4 className="text-sm font-medium text-gray-900 mb-2">배송 정보</h4>
                <ul className="text-xs text-gray-600 space-y-1">
                  <li>• 무료배송 (50,000원 이상 주문시)</li>
                  <li>• 일반배송: 2-3일 소요</li>
                  <li>• 당일배송 가능지역: 서울, 경기 일부</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Product Details Tabs */}
          <div className="border-t border-gray-200">
            {/* Tab Navigation */}
            <div className="flex border-b border-gray-200 px-6">
              {[
                { id: "description", label: "상품 설명" },
                { id: "reviews", label: "리뷰" },
                { id: "shipping", label: "배송/반품" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setSelectedTab(tab.id)}
                  className={`px-4 py-3 text-sm font-medium transition-colors ${
                    selectedTab === tab.id
                      ? "text-blue-600 border-b-2 border-blue-600"
                      : "text-gray-600 hover:text-gray-900"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <div className="p-6">
              {selectedTab === "description" && (
                <div className="text-sm text-gray-600 space-y-3">
                  <p>고급스러운 원단과 정교한 재단으로 완성된 프리미엄 의류입니다.</p>
                  <p>편안한 착용감과 우수한 내구성을 자랑하며, 다양한 스타일링이 가능합니다.</p>
                  <ul className="list-disc list-inside space-y-1 mt-3">
                    <li>소재: 면 100%</li>
                    <li>원산지: 대한민국</li>
                    <li>세탁 방법: 찬물 세탁, 그늘에서 건조</li>
                  </ul>
                </div>
              )}

              {selectedTab === "reviews" && (
                <div className="text-center text-gray-500">
                  <p>아직 작성된 리뷰가 없습니다.</p>
                  <p className="text-sm mt-1">첫 번째 리뷰를 작성해보세요!</p>
                </div>
              )}

              {selectedTab === "shipping" && (
                <div className="text-sm text-gray-600 space-y-3">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">배송 정보</h4>
                    <ul className="space-y-1">
                      <li>• 배송비: 3,000원 (50,000원 이상 무료)</li>
                      <li>• 배송기간: 주문 후 2-3일</li>
                      <li>• 제주/도서산간: 추가 배송비 발생</li>
                    </ul>
                  </div>
                  <div>
                    <h4 className="font-medium text-gray-900 mb-2">교환/반품 안내</h4>
                    <ul className="space-y-1">
                      <li>• 교환/반품 기간: 상품 수령 후 7일 이내</li>
                      <li>• 교환/반품 배송비: 고객 부담 (상품 하자시 무료)</li>
                      <li>• 착용 또는 세탁한 상품은 교환/반품 불가</li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}