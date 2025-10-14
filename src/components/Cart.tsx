import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Trash2, Plus, Minus, ShoppingBag, ShoppingCart } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner";
import type { CartItem } from "../types";

export type { CartItem };

interface CartProps {
  items: CartItem[];
  onUpdateQuantity: (id: string, quantity: number) => void;
  onRemoveItem: (id: string) => void;
  onCheckout?: () => void;
  onContinueShopping?: () => void;
  isLoggedIn?: boolean;
}

export function Cart({ items, onUpdateQuantity, onRemoveItem, onCheckout, onContinueShopping, isLoggedIn = true }: CartProps) {
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal >= 50000 ? 0 : 3000;
  const total = subtotal + shippingFee;

  const handleQuantityChange = (item: CartItem, delta: number) => {
    const newQuantity = Math.max(1, item.quantity + delta);
    onUpdateQuantity(item.id, newQuantity);
  };

  const handleRemove = (id: string) => {
    onRemoveItem(id);
    toast.success("장바구니에서 삭제되었습니다");
  };

  const handleCheckout = () => {
    if (items.length === 0) {
      toast.error("장바구니가 비어있습니다");
      return;
    }
    toast.success("주문 페이지로 이동합니다");
    onCheckout?.();
  };

  return (
    <div className="min-h-screen bg-blue-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="mb-8">장바구니</h1>

        {!isLoggedIn ? (
          <div className="flex items-center justify-center min-h-[400px]">
            <Card className="w-full max-w-md">
              <CardContent className="text-center py-12">
                <ShoppingCart className="h-16 w-16 mx-auto mb-4 text-gray-400" />
                <h2 className="mb-2">로그인이 필요합니다</h2>
                <p className="text-gray-600 mb-6">
                  장바구니를 이용하시려면 로그인해주세요.
                </p>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700"
                  onClick={onContinueShopping}
                >
                  쇼핑 계속하기
                </Button>
              </CardContent>
            </Card>
          </div>
        ) : items.length === 0 ? (
          <Card className="bg-white">
            <CardContent className="py-16">
              <div className="text-center">
                <ShoppingBag className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-gray-900 mb-2">장바구니가 비어있습니다</h3>
                <p className="text-gray-600 mb-6">원하는 상품을 장바구니에 담아보세요!</p>
                <Button onClick={onContinueShopping} className="bg-blue-600 hover:bg-blue-700">
                  쇼핑 계속하기
                </Button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <Card className="bg-white">
                <CardHeader>
                  <CardTitle>상품 목록 ({items.length}개)</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {items.map((item) => (
                    <div key={item.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex gap-4">
                        {/* Product Image */}
                        <div className="w-24 h-24 flex-shrink-0 bg-gray-100 rounded-lg overflow-hidden">
                          <ImageWithFallback
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Product Info */}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-medium text-gray-900 mb-1 truncate">{item.name}</h3>
                          <div className="flex gap-3 text-sm text-gray-600 mb-2">
                            <span>사이즈: {item.size}</span>
                            <span className="text-gray-300">|</span>
                            <span>색상: {item.color}</span>
                          </div>
                          <p className="font-medium text-blue-600">{item.price.toLocaleString()}원</p>
                        </div>

                        {/* Quantity Controls */}
                        <div className="flex flex-col items-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemove(item.id)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>

                          <div className="flex items-center border border-gray-300 rounded-md">
                            <button
                              onClick={() => handleQuantityChange(item, -1)}
                              className="p-1 hover:bg-gray-100 transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="px-3 py-1 text-sm border-x border-gray-300 min-w-[40px] text-center">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => handleQuantityChange(item, 1)}
                              className="p-1 hover:bg-gray-100 transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>

                          <p className="text-sm">
                            <span className="text-gray-600">소계: </span>
                            <span className="font-medium text-gray-900">
                              {(item.price * item.quantity).toLocaleString()}원
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <Card className="bg-white sticky top-20">
                <CardHeader>
                  <CardTitle>주문 요약</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-gray-600">
                      <span>상품 금액</span>
                      <span>{subtotal.toLocaleString()}원</span>
                    </div>
                    <div className="flex justify-between text-gray-600">
                      <span>배송비</span>
                      <span>{shippingFee === 0 ? "무료" : `${shippingFee.toLocaleString()}원`}</span>
                    </div>
                    {subtotal < 50000 && subtotal > 0 && (
                      <p className="text-xs text-blue-600">
                        {(50000 - subtotal).toLocaleString()}원 더 담으면 무료배송!
                      </p>
                    )}
                  </div>

                  <Separator />

                  <div className="flex justify-between items-center">
                    <span className="font-medium text-gray-900">총 결제 금액</span>
                    <span className="text-xl font-bold text-blue-600">
                      {total.toLocaleString()}원
                    </span>
                  </div>

                  <Button 
                    className="w-full bg-blue-600 hover:bg-blue-700" 
                    size="lg"
                    onClick={handleCheckout}
                  >
                    주문하기
                  </Button>

                  <Button 
                    variant="outline" 
                    className="w-full" 
                    size="lg"
                    onClick={onContinueShopping}
                  >
                    쇼핑 계속하기
                  </Button>

                  <div className="bg-gray-50 p-3 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-900 mb-2">배송 안내</h4>
                    <ul className="text-xs text-gray-600 space-y-1">
                      <li>• 50,000원 이상 무료배송</li>
                      <li>• 주문 후 2-3일 소요</li>
                      <li>• 제주/도서산간 추가 배송비 발생</li>
                    </ul>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}