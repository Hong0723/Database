import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Separator } from "./ui/separator";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner";
import { MapPin, CreditCard, Smartphone, Tag, ChevronDown, ChevronUp } from "lucide-react";
import type { CartItem, Address, Coupon } from "../types";

interface CheckoutProps {
  cartItems: CartItem[];
  onOrderComplete: (orderData: {
    items: Array<{
      productId: string;
      name: string;
      price: number;
      quantity: number;
      size: string;
      color: string;
      image: string;
    }>;
    total: number;
    shippingAddress: {
      name: string;
      phone: string;
      address: string;
      detailAddress: string;
      zipCode: string;
    };
    paymentMethod: string;
  }, usedCouponId?: string, usedPoints?: number) => void;
  userAddresses?: Address[];
  userCoupons?: Coupon[];
  userPoints?: number;
}

export function Checkout({ cartItems, onOrderComplete, userAddresses = [], userCoupons = [], userPoints = 0 }: CheckoutProps) {
  const [selectedAddress, setSelectedAddress] = useState<string>(
    userAddresses.find(addr => addr.isDefault)?.id || userAddresses[0]?.id || ""
  );
  const [paymentMethod, setPaymentMethod] = useState<string>("card");
  const [agreedToTerms, setAgreedToTerms] = useState(false);
  const [selectedCoupon, setSelectedCoupon] = useState<string>("");
  const [showCouponList, setShowCouponList] = useState(false);
  const [usePoints, setUsePoints] = useState(false);
  const [pointsToUse, setPointsToUse] = useState(0);

  // Calculate totals
  const subtotal = cartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const shippingFee = subtotal >= 50000 ? 0 : 3000;
  
  // Calculate coupon discount
  const selectedCouponData = userCoupons.find(c => c.id === selectedCoupon);
  let couponDiscount = 0;
  
  if (selectedCouponData && !selectedCouponData.isUsed) {
    if (subtotal >= selectedCouponData.minPurchase) {
      if (selectedCouponData.discountType === "fixed") {
        couponDiscount = selectedCouponData.discountValue;
      } else {
        couponDiscount = Math.floor(subtotal * (selectedCouponData.discountValue / 100));
      }
    }
  }
  
  // Points discount (최대 사용 가능 포인트는 현재 적립금과 결제 금액 중 작은 값)
  const maxPointsToUse = Math.min(userPoints, subtotal + shippingFee - couponDiscount);
  const pointsDiscount = usePoints ? Math.min(pointsToUse, maxPointsToUse) : 0;
  
  const total = Math.max(0, subtotal + shippingFee - couponDiscount - pointsDiscount);

  const selectedAddressData = userAddresses.find(addr => addr.id === selectedAddress);
  
  // Filter coupons into available and unavailable
  const availableCoupons = userCoupons.filter(c => !c.isUsed && subtotal >= c.minPurchase);
  const unavailableCoupons = userCoupons.filter(c => c.isUsed || subtotal < c.minPurchase);

  const handlePointsChange = (value: string) => {
    const points = parseInt(value) || 0;
    setPointsToUse(Math.min(points, maxPointsToUse));
  };

  const handleUseAllPoints = () => {
    setPointsToUse(maxPointsToUse);
  };

  const handlePlaceOrder = () => {
    if (!selectedAddress && userAddresses.length > 0) {
      toast.error("배송지를 선택해주세요");
      return;
    }

    if (!paymentMethod) {
      toast.error("결제 방법을 선택해주세요");
      return;
    }

    if (!agreedToTerms) {
      toast.error("구매 조건 및 결제 대행 서비스 약관에 동의해주세요");
      return;
    }

    // Prepare order data
    const orderData = {
      items: cartItems.map(item => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        size: item.size,
        color: item.color,
        image: item.image,
      })),
      total: total,
      shippingAddress: selectedAddressData ? {
        name: selectedAddressData.name,
        phone: selectedAddressData.phone,
        address: selectedAddressData.address,
        detailAddress: selectedAddressData.detailAddress,
        zipCode: selectedAddressData.zipCode,
      } : {
        name: "",
        phone: "",
        address: "",
        detailAddress: "",
        zipCode: "",
      },
      paymentMethod: getPaymentMethodName(paymentMethod),
    };

    // Process payment (mock)
    onOrderComplete(orderData, selectedCoupon || undefined, usePoints ? pointsToUse : undefined);
  };

  const getPaymentMethodName = (method: string) => {
    switch (method) {
      case "card": return "신용카드";
      case "transfer": return "무통장 입금";
      case "phone": return "휴대폰 결제";
      case "kakao": return "카카오페이";
      case "toss": return "토스페이";
      default: return "신용카드";
    }
  };

  return (
    <div className="min-h-screen bg-blue-50 py-8">
      <div className="container mx-auto px-4">
        <h1 className="mb-8">주문/결제</h1>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - Order Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Shipping Address */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5" />
                  배송지 정보
                </CardTitle>
              </CardHeader>
              <CardContent>
                {userAddresses.length > 0 ? (
                  <RadioGroup value={selectedAddress} onValueChange={setSelectedAddress}>
                    <div className="space-y-4">
                      {userAddresses.map((address) => (
                        <div
                          key={address.id}
                          className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                            selectedAddress === address.id
                              ? "border-blue-500 bg-blue-50"
                              : "border-gray-200 hover:border-gray-300"
                          }`}
                        >
                          <div className="flex items-start gap-3">
                            <RadioGroupItem value={address.id} id={address.id} className="mt-1" />
                            <label htmlFor={address.id} className="flex-1 cursor-pointer">
                              <div className="flex items-center gap-2 mb-2">
                                <span className="font-medium text-gray-900">{address.name}</span>
                                {address.isDefault && (
                                  <span className="text-xs bg-blue-100 text-blue-800 px-2 py-0.5 rounded">
                                    기본 배송지
                                  </span>
                                )}
                              </div>
                              <p className="text-sm text-gray-600 mb-1">{address.phone}</p>
                              <p className="text-sm text-gray-600">
                                ({address.zipCode}) {address.address}
                              </p>
                              <p className="text-sm text-gray-600">{address.detailAddress}</p>
                            </label>
                          </div>
                        </div>
                      ))}
                    </div>
                  </RadioGroup>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    <p>등록된 배송지가 없습니다.</p>
                    <p className="text-sm mt-1">마이페이지에서 배송지를 추가해주세요.</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Order Items */}
            <Card>
              <CardHeader>
                <CardTitle>주문 상품 ({cartItems.length}개)</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {cartItems.map((item) => (
                    <div key={item.id} className="flex gap-4 pb-4 border-b last:border-b-0">
                      <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                        <ImageWithFallback
                          src={item.image}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">{item.name}</h4>
                        <p className="text-sm text-gray-600 mb-1">
                          옵션: {item.size} / {item.color}
                        </p>
                        <p className="text-sm text-gray-600">수량: {item.quantity}개</p>
                      </div>
                      <div className="text-right">
                        <p className="font-medium text-blue-600">
                          {(item.price * item.quantity).toLocaleString()}원
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Coupon Selection */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  쿠폰 선택
                </CardTitle>
              </CardHeader>
              <CardContent>
                <Button
                  variant="outline"
                  className="w-full justify-between"
                  onClick={() => setShowCouponList(!showCouponList)}
                >
                  <span>
                    {selectedCoupon
                      ? userCoupons.find(c => c.id === selectedCoupon)?.name
                      : "쿠폰을 선택하세요"}
                  </span>
                  {showCouponList ? (
                    <ChevronUp className="h-4 w-4" />
                  ) : (
                    <ChevronDown className="h-4 w-4" />
                  )}
                </Button>

                {showCouponList && (
                  <div className="mt-4 space-y-3 max-h-80 overflow-y-auto">
                    {/* No coupon option */}
                    <div
                      onClick={() => {
                        setSelectedCoupon("");
                        setShowCouponList(false);
                      }}
                      className={`border rounded-lg p-3 cursor-pointer transition-colors ${
                        selectedCoupon === ""
                          ? "border-blue-500 bg-blue-50"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <p className="font-medium text-gray-900">쿠폰 사용 안 함</p>
                    </div>

                    {/* Available coupons */}
                    {availableCoupons.length > 0 && (
                      <>
                        <p className="text-sm font-medium text-gray-700 mt-4">사용 가능한 쿠폰</p>
                        {availableCoupons.map((coupon) => (
                          <div
                            key={coupon.id}
                            onClick={() => {
                              setSelectedCoupon(coupon.id);
                              setShowCouponList(false);
                            }}
                            className={`border border-dashed rounded-lg p-3 cursor-pointer transition-colors ${
                              selectedCoupon === coupon.id
                                ? "border-blue-500 bg-blue-50"
                                : "border-blue-400 bg-blue-50/50 hover:bg-blue-50"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-gray-900">{coupon.name}</h4>
                                <p className="text-sm text-gray-600">{coupon.description}</p>
                                <p className="text-xs text-gray-500 mt-1">
                                  유효기간: {coupon.expiryDate}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {/* Unavailable coupons */}
                    {unavailableCoupons.length > 0 && (
                      <>
                        <p className="text-sm font-medium text-gray-400 mt-4">사용 불가능한 쿠폰</p>
                        {unavailableCoupons.map((coupon) => (
                          <div
                            key={coupon.id}
                            className="border border-dashed rounded-lg p-3 bg-gray-100 opacity-60"
                          >
                            <div className="flex items-center justify-between">
                              <div>
                                <h4 className="font-medium text-gray-700">{coupon.name}</h4>
                                <p className="text-sm text-gray-600">{coupon.description}</p>
                                <p className="text-xs text-red-500 mt-1">
                                  {coupon.isUsed
                                    ? "이미 사용된 쿠폰"
                                    : `${coupon.minPurchase.toLocaleString()}원 이상 구매 시 사용 가능`}
                                </p>
                              </div>
                            </div>
                          </div>
                        ))}
                      </>
                    )}

                    {availableCoupons.length === 0 && unavailableCoupons.length === 0 && (
                      <div className="text-center py-8 text-gray-500">
                        <p>보유한 쿠폰이 없습니다.</p>
                      </div>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Points Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Tag className="h-5 w-5" />
                  적립금 사용
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                  <span className="text-sm text-gray-700">보유 적립금</span>
                  <span className="font-medium text-blue-600">{userPoints.toLocaleString()}P</span>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="points">사용할 적립금</Label>
                  <div className="flex gap-2">
                    <Input
                      id="points"
                      type="number"
                      placeholder="0"
                      value={pointsToUse || ""}
                      onChange={(e) => handlePointsChange(e.target.value)}
                      disabled={!usePoints || userPoints === 0}
                      min="0"
                      max={maxPointsToUse}
                    />
                    <Button
                      variant="outline"
                      onClick={handleUseAllPoints}
                      disabled={!usePoints || userPoints === 0}
                    >
                      전액 사용
                    </Button>
                  </div>
                  <div className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      id="usePoints"
                      checked={usePoints}
                      onChange={(e) => {
                        setUsePoints(e.target.checked);
                        if (!e.target.checked) setPointsToUse(0);
                      }}
                      disabled={userPoints === 0}
                      className="w-4 h-4"
                    />
                    <label htmlFor="usePoints" className="text-sm text-gray-700 cursor-pointer">
                      적립금 사용하기
                    </label>
                  </div>
                  {usePoints && pointsToUse > 0 && (
                    <p className="text-sm text-green-600">
                      {pointsToUse.toLocaleString()}P 사용 (최대 사용 가능: {maxPointsToUse.toLocaleString()}P)
                    </p>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Payment Method */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5" />
                  결제 수단
                </CardTitle>
              </CardHeader>
              <CardContent>
                <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:border-blue-400 cursor-pointer">
                      <RadioGroupItem value="card" id="card" />
                      <label htmlFor="card" className="flex items-center gap-2 cursor-pointer flex-1">
                        <CreditCard className="h-4 w-4" />
                        <span>신용카드</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:border-blue-400 cursor-pointer">
                      <RadioGroupItem value="transfer" id="transfer" />
                      <label htmlFor="transfer" className="cursor-pointer flex-1">
                        무통장 입금
                      </label>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:border-blue-400 cursor-pointer">
                      <RadioGroupItem value="phone" id="phone" />
                      <label htmlFor="phone" className="flex items-center gap-2 cursor-pointer flex-1">
                        <Smartphone className="h-4 w-4" />
                        <span>휴대폰 결제</span>
                      </label>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:border-blue-400 cursor-pointer">
                      <RadioGroupItem value="kakao" id="kakao" />
                      <label htmlFor="kakao" className="cursor-pointer flex-1">
                        카카오페이
                      </label>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg hover:border-blue-400 cursor-pointer">
                      <RadioGroupItem value="toss" id="toss" />
                      <label htmlFor="toss" className="cursor-pointer flex-1">
                        토스페이
                      </label>
                    </div>
                  </div>
                </RadioGroup>
              </CardContent>
            </Card>
          </div>

          {/* Right Column - Order Summary */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader>
                <CardTitle>결제 금액</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">상품 금액</span>
                    <span>{subtotal.toLocaleString()}원</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">배송비</span>
                    <span>{shippingFee === 0 ? "무료" : `${shippingFee.toLocaleString()}원`}</span>
                  </div>
                  {shippingFee > 0 && (
                    <p className="text-xs text-gray-500">
                      {(50000 - subtotal).toLocaleString()}원 추가 시 무료배송
                    </p>
                  )}
                  {couponDiscount > 0 && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>쿠폰 할인</span>
                      <span>-{couponDiscount.toLocaleString()}원</span>
                    </div>
                  )}
                  {pointsDiscount > 0 && (
                    <div className="flex justify-between text-sm text-red-600">
                      <span>포인트 사용</span>
                      <span>-{pointsDiscount.toLocaleString()}원</span>
                    </div>
                  )}
                </div>

                <Separator />

                <div className="flex justify-between items-center">
                  <span className="font-medium">총 결제 금액</span>
                  <span className="text-2xl font-bold text-blue-600">
                    {total.toLocaleString()}원
                  </span>
                </div>

                <div className="bg-blue-50 p-3 rounded-lg">
                  <p className="text-xs text-gray-600 mb-2">적립 혜택</p>
                  <p className="text-sm font-medium text-blue-600">
                    {Math.floor(total * 0.03).toLocaleString()}원 적립 예정 (결제 금액의 3%)
                  </p>
                </div>

                <div className="space-y-2">
                  <div className="flex items-start gap-2">
                    <input
                      type="checkbox"
                      id="agree-terms"
                      checked={agreedToTerms}
                      onChange={(e) => setAgreedToTerms(e.target.checked)}
                      className="mt-1"
                    />
                    <label htmlFor="agree-terms" className="text-sm text-gray-600 cursor-pointer">
                      구매 조건 및 결제 대행 서비스 약관에 동의합니다.
                    </label>
                  </div>
                </div>

                <Button
                  className="w-full bg-blue-600 hover:bg-blue-700 h-12"
                  size="lg"
                  onClick={handlePlaceOrder}
                >
                  {total.toLocaleString()}원 결제하기
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}