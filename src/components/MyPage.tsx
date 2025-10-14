import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import Badge from "./ui/badge";
import { Button } from "./ui/button";
import { Separator } from "./ui/separator";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "./ui/dialog";
import { ChevronDown, ChevronUp, MapPin, Plus, Edit2, Trash2, LogOut } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";
import { toast } from "sonner";
import type { OrderItem, Address, Coupon } from "../types";

const mockAddresses: Address[] = [
  {
    id: "1",
    name: "김단국",
    phone: "010-1234-5678",
    address: "서울특별시 강남구 테헤란로 123",
    detailAddress: "DK빌딩 5층",
    zipCode: "06234",
    isDefault: true,
  },
  {
    id: "2",
    name: "회사",
    phone: "010-1234-5678",
    address: "서울특별시 종로구 세종대로 110",
    detailAddress: "광화문빌딩 10층",
    zipCode: "03181",
    isDefault: false,
  },
];

export type TabType = "orders" | "addresses" | "coupons" | "points" | "profile";

interface MyPageProps {
  activeTab?: TabType;
  onTabChange?: (tab: TabType) => void;
  onLogout?: () => void;
  userEmail?: string;
  userName?: string;
  userPhone?: string;
  userBirthDate?: string;
  userPoints?: number;
  onUpdateProfile?: (name: string, phone: string, birthDate: string) => void;
  onUpdatePassword?: (newPassword: string) => void;
  userAddresses?: Address[];
  onUpdateAddresses?: (addresses: Address[]) => void;
  userCoupons?: Coupon[];
  orderHistory?: OrderItem[];
  onNavigateToProducts?: () => void;
  onUpdateOrderHistory?: (orders: OrderItem[]) => void;
}

export function MyPage({ 
  activeTab: initialTab = "orders", 
  onTabChange, 
  onLogout,
  userEmail = "",
  userName = "",
  userPhone = "",
  userBirthDate = "",
  userPoints = 0,
  onUpdateProfile,
  onUpdatePassword,
  userAddresses = mockAddresses,
  onUpdateAddresses,
  userCoupons = [],
  orderHistory = [],
  onNavigateToProducts,
  onUpdateOrderHistory,
}: MyPageProps) {
  const [activeTab, setActiveTab] = useState<TabType>(initialTab);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [addresses, setAddresses] = useState<Address[]>(userAddresses);
  
  // Review dialog state
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  const [reviewOrderId, setReviewOrderId] = useState<string>("");
  const [reviewProductId, setReviewProductId] = useState<string>("");
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");
  
  // Return/Exchange dialog state
  const [isReturnDialogOpen, setIsReturnDialogOpen] = useState(false);
  const [returnType, setReturnType] = useState<"return" | "exchange">("return");
  const [returnReason, setReturnReason] = useState("");
  const [returnOrderId, setReturnOrderId] = useState<string>("");
  
  // Address dialog state
  const [isAddressDialogOpen, setIsAddressDialogOpen] = useState(false);
  const [newAddress, setNewAddress] = useState({
    name: "",
    phone: "",
    address: "",
    detailAddress: "",
    zipCode: "",
  });
  
  // Profile edit state
  const [profileName, setProfileName] = useState(userName);
  const [profilePhone, setProfilePhone] = useState(userPhone);
  const [profileBirthDate, setProfileBirthDate] = useState(userBirthDate);
  
  // Password change state
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmNewPassword, setConfirmNewPassword] = useState("");

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    if (onTabChange) {
      onTabChange(tab);
    }
  };

  const toggleOrderExpansion = (orderId: string) => {
    setExpandedOrder(expandedOrder === orderId ? null : orderId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "배송완료":
        return "bg-green-100 text-green-800 border-green-200";
      case "배송중":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "주문접수":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const handleSetDefaultAddress = (id: string) => {
    const updatedAddresses = addresses.map(addr => ({
      ...addr,
      isDefault: addr.id === id,
    }));
    setAddresses(updatedAddresses);
    if (onUpdateAddresses) {
      onUpdateAddresses(updatedAddresses);
    }
    toast.success("기본 배송지로 설정되었습니다");
  };

  const handleDeleteAddress = (id: string) => {
    const updatedAddresses = addresses.filter(addr => addr.id !== id);
    setAddresses(updatedAddresses);
    if (onUpdateAddresses) {
      onUpdateAddresses(updatedAddresses);
    }
    toast.success("배송지가 삭제되었습니다");
  };

  const handleAddAddress = () => {
    if (!newAddress.name || !newAddress.phone || !newAddress.address || !newAddress.zipCode) {
      toast.error("모든 필수 항목을 입력해주세요");
      return;
    }
    
    const address: Address = {
      id: String(addresses.length + 1),
      ...newAddress,
      isDefault: addresses.length === 0,
    };
    
    const updatedAddresses = [...addresses, address];
    setAddresses(updatedAddresses);
    if (onUpdateAddresses) {
      onUpdateAddresses(updatedAddresses);
    }
    setIsAddressDialogOpen(false);
    setNewAddress({
      name: "",
      phone: "",
      address: "",
      detailAddress: "",
      zipCode: "",
    });
    toast.success("새 배송지가 추가되었습니다");
  };

  const handleSaveProfile = () => {
    if (!profileName || !profilePhone || !profileBirthDate) {
      toast.error("모든 필드를 입력해주세요");
      return;
    }
    
    if (onUpdateProfile) {
      onUpdateProfile(profileName, profilePhone, profileBirthDate);
      toast.success("회원정보가 수정되었습니다");
    }
  };

  const handleChangePassword = () => {
    if (!currentPassword || !newPassword || !confirmNewPassword) {
      toast.error("모든 비밀번호 필드를 입력해주세요");
      return;
    }
    
    if (newPassword !== confirmNewPassword) {
      toast.error("새 비밀번호가 일치하지 않습니다");
      return;
    }
    
    if (newPassword.length < 6) {
      toast.error("비밀번호는 6자 이상이어야 합니다");
      return;
    }
    
    if (onUpdatePassword) {
      onUpdatePassword(newPassword);
      setCurrentPassword("");
      setNewPassword("");
      setConfirmNewPassword("");
      toast.success("비밀번호가 변경되었습니다");
    }
  };

  const handleSubmitReview = () => {
    if (!reviewText.trim()) {
      toast.error("리뷰 내용을 입력해주세요");
      return;
    }
    
    // In a real app, this would save to backend
    toast.success("리뷰가 등록되었습니다");
    setIsReviewDialogOpen(false);
    setReviewText("");
    setReviewRating(5);
  };

  const handleReturnExchange = () => {
    if (!returnReason.trim()) {
      toast.error("사유를 입력해주세요");
      return;
    }
    
    // Update order status
    if (onUpdateOrderHistory && orderHistory) {
      const updatedOrders = orderHistory.map(order => 
        order.id === returnOrderId 
          ? { ...order, status: returnType === "return" ? "환불요청" : "교환요청" as any }
          : order
      );
      onUpdateOrderHistory(updatedOrders);
    }
    
    toast.success(returnType === "return" ? "환불 요청이 접수되었습니다" : "교환 요청이 접수되었습니다");
    setIsReturnDialogOpen(false);
    setReturnReason("");
  };

  const openReviewDialog = (orderId: string, productId: string) => {
    setReviewOrderId(orderId);
    setReviewProductId(productId);
    setIsReviewDialogOpen(true);
  };

  const openReturnDialog = (orderId: string, type: "return" | "exchange") => {
    setReturnOrderId(orderId);
    setReturnType(type);
    setIsReturnDialogOpen(true);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case "orders":
        return (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900">나의 주문 내역</CardTitle>
              <p className="text-sm text-gray-600">총 {orderHistory.length}건의 주문</p>
            </CardHeader>
            <CardContent>
              {orderHistory.length > 0 ? (
                <>
                  {/* Order Summary Stats */}
                  <div className="grid grid-cols-4 gap-4 mb-6 p-4 bg-blue-50 rounded-lg">
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">{orderHistory.length}</div>
                      <div className="text-sm text-gray-600">총 주문</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-yellow-600">
                        {orderHistory.filter(o => o.status === "주문접수").length}
                      </div>
                      <div className="text-sm text-gray-600">주문접수</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-blue-600">
                        {orderHistory.filter(o => o.status === "배송중").length}
                      </div>
                      <div className="text-sm text-gray-600">배송중</div>
                    </div>
                    <div className="text-center">
                      <div className="text-lg font-bold text-green-600">
                        {orderHistory.filter(o => o.status === "배송완료").length}
                      </div>
                      <div className="text-sm text-gray-600">배송완료</div>
                    </div>
                  </div>

                  {/* Order List */}
                  <div className="space-y-4">
                    {orderHistory.map((order) => (
                      <div key={order.id} className="border border-gray-200 rounded-lg overflow-hidden">
                        {/* Order Header */}
                        <div 
                          className="p-4 bg-gray-50 border-b border-gray-200 cursor-pointer flex items-center justify-between"
                          onClick={() => toggleOrderExpansion(order.id)}
                        >
                          <div className="flex items-center gap-4">
                            <span className="font-medium text-gray-900">주문번호: {order.orderNumber}</span>
                            <span className="text-sm text-gray-600">{order.date}</span>
                            <Badge className={getStatusColor(order.status)}>
                              {order.status}
                            </Badge>
                          </div>
                          {expandedOrder === order.id ? (
                            <ChevronUp className="h-5 w-5 text-gray-400" />
                          ) : (
                            <ChevronDown className="h-5 w-5 text-gray-400" />
                          )}
                        </div>

                        {/* Order Details */}
                        {expandedOrder === order.id && (
                          <div className="p-4">
                            {/* Order Items */}
                            <div className="space-y-4 mb-4">
                              {order.items.map((item, idx) => (
                                <div key={idx} className="flex gap-4">
                                  <div className="w-20 h-20 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                                    <ImageWithFallback
                                      src={item.image}
                                      alt={item.name}
                                      className="w-full h-full object-cover"
                                    />
                                  </div>
                                  <div className="flex-1">
                                    <h4 className="font-medium text-gray-900 mb-1">{item.name}</h4>
                                    <p className="text-sm text-gray-600">옵션: {item.size} / {item.color}</p>
                                    <p className="text-sm text-gray-600">수량: {item.quantity}개</p>
                                    <p className="font-medium text-blue-600 mt-1">
                                      {(item.price * item.quantity).toLocaleString()}원
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                            
                            <Separator className="my-4" />
                            
                            {/* Order Summary */}
                            <div className="space-y-2 mb-4">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">배송지:</span>
                                <span className="text-gray-900">
                                  {order.shippingAddress.name} ({order.shippingAddress.phone})
                                </span>
                              </div>
                              <div className="text-sm text-gray-600 text-right">
                                {order.shippingAddress.address} {order.shippingAddress.detailAddress}
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">결제 방법:</span>
                                <span className="text-gray-900">{order.paymentMethod}</span>
                              </div>
                              {order.estimatedDelivery && order.status !== "배송완료" && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">도착 예정일:</span>
                                  <span className="text-green-600 font-medium">{order.estimatedDelivery}</span>
                                </div>
                              )}
                              {order.earnedPoints && order.earnedPoints > 0 && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">적립 예정:</span>
                                  <span className="text-blue-600 font-medium">+{order.earnedPoints.toLocaleString()}P</span>
                                </div>
                              )}
                              {order.usedPoints && order.usedPoints > 0 && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">사용 포인트:</span>
                                  <span className="text-red-600">-{order.usedPoints.toLocaleString()}P</span>
                                </div>
                              )}
                              <div className="flex justify-between font-medium mt-2 pt-2 border-t">
                                <span className="text-gray-900">총 결제 금액:</span>
                                <span className="text-blue-600">{order.total.toLocaleString()}원</span>
                              </div>
                            </div>
                            
                            <div className="flex justify-end gap-2">
                              {order.status === "배송완료" && (
                                <>
                                  <Button variant="outline" size="sm" onClick={() => openReviewDialog(order.id, order.items[0].productId)}>
                                    후기 작성
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => openReturnDialog(order.id, "return")}>
                                    환불 신청
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => openReturnDialog(order.id, "exchange")}>
                                    교환 신청
                                  </Button>
                                </>
                              )}
                              {order.status === "배송중" && (
                                <>
                                  <Button variant="outline" size="sm" onClick={() => openReturnDialog(order.id, "return")}>
                                    반품 신청
                                  </Button>
                                  <Button variant="outline" size="sm" onClick={() => openReturnDialog(order.id, "exchange")}>
                                    교환 신청
                                  </Button>
                                </>
                              )}
                              {order.items.map((item, idx) => (
                                <Button 
                                  key={idx}
                                  variant="outline" 
                                  size="sm" 
                                  onClick={onNavigateToProducts}
                                >
                                  상품 보러가기
                                </Button>
                              )).slice(0, 1)}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <div className="text-center py-12">
                  <p className="text-gray-500 mb-4">주문 내역이 없습니다.</p>
                  <Button onClick={onNavigateToProducts}>상품 보러가기</Button>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case "addresses":
        return (
          <>
            <Card className="bg-white">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-xl text-gray-900">배송지 관리</CardTitle>
                  <Button 
                    className="bg-blue-600 hover:bg-blue-700"
                    onClick={() => setIsAddressDialogOpen(true)}
                  >
                    <Plus className="h-4 w-4 mr-2" />
                    새 배송지 추가
                  </Button>
                </div>
              </CardHeader>
            <CardContent className="space-y-4">
              {addresses.map((address) => (
                <div key={address.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex justify-between items-start mb-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-900">{address.name}</h4>
                      {address.isDefault && (
                        <Badge className="bg-blue-100 text-blue-800 border-blue-200">
                          기본 배송지
                        </Badge>
                      )}
                    </div>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="sm">
                        <Edit2 className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => handleDeleteAddress(address.id)}
                      >
                        <Trash2 className="h-4 w-4 text-red-600" />
                      </Button>
                    </div>
                  </div>
                  <div className="space-y-1 text-sm text-gray-600 mb-3">
                    <p className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" />
                      {address.address}
                    </p>
                    <p className="pl-6">{address.detailAddress}</p>
                    <p className="pl-6">우편번호: {address.zipCode}</p>
                    <p className="pl-6">연락처: {address.phone}</p>
                  </div>
                  {!address.isDefault && (
                    <Button 
                      variant="outline" 
                      size="sm"
                      onClick={() => handleSetDefaultAddress(address.id)}
                    >
                      기본 배송지로 설정
                    </Button>
                  )}
                </div>
              ))}
            </CardContent>
          </Card>
          
          <Dialog open={isAddressDialogOpen} onOpenChange={setIsAddressDialogOpen}>
            <DialogContent aria-describedby={undefined}>
              <DialogHeader>
                <DialogTitle>새 배송지 추가</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="addr-name">받는 분</Label>
                  <Input
                    id="addr-name"
                    value={newAddress.name}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, name: e.target.value }))}
                    placeholder="이름을 입력하세요"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr-phone">연락처</Label>
                  <Input
                    id="addr-phone"
                    value={newAddress.phone}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, phone: e.target.value }))}
                    placeholder="010-1234-5678"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr-zipcode">우편번호</Label>
                  <Input
                    id="addr-zipcode"
                    value={newAddress.zipCode}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, zipCode: e.target.value }))}
                    placeholder="06234"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr-address">주소</Label>
                  <Input
                    id="addr-address"
                    value={newAddress.address}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, address: e.target.value }))}
                    placeholder="서울특별시 강남구 테헤란로 123"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="addr-detail">상세주소</Label>
                  <Input
                    id="addr-detail"
                    value={newAddress.detailAddress}
                    onChange={(e) => setNewAddress(prev => ({ ...prev, detailAddress: e.target.value }))}
                    placeholder="DK빌딩 5층"
                  />
                </div>
              </div>
              <DialogFooter>
                <Button variant="outline" onClick={() => setIsAddressDialogOpen(false)}>
                  취소
                </Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleAddAddress}>
                  추가하기
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          </>
        );

      case "profile":
        return (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900">회원정보 수정</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">이름</Label>
                  <Input 
                    id="name" 
                    value={profileName}
                    onChange={(e) => setProfileName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">이메일</Label>
                  <Input id="email" type="email" value={userEmail} disabled />
                  <p className="text-xs text-gray-500">이메일은 변경할 수 없습니다</p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone">휴대폰 번호</Label>
                  <Input 
                    id="phone" 
                    value={profilePhone}
                    onChange={(e) => setProfilePhone(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="birth">생년월일</Label>
                  <Input 
                    id="birth" 
                    type="date" 
                    value={profileBirthDate}
                    onChange={(e) => setProfileBirthDate(e.target.value)}
                  />
                </div>
              </div>
              <Separator />
              <div className="space-y-4">
                <h4 className="font-medium text-gray-900">비밀번호 변경</h4>
                <div className="space-y-2">
                  <Label htmlFor="current-password">현재 비밀번호</Label>
                  <Input 
                    id="current-password" 
                    type="password"
                    value={currentPassword}
                    onChange={(e) => setCurrentPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="new-password">새 비밀번호</Label>
                  <Input 
                    id="new-password" 
                    type="password"
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirm-password">새 비밀번호 확인</Label>
                  <Input 
                    id="confirm-password" 
                    type="password"
                    value={confirmNewPassword}
                    onChange={(e) => setConfirmNewPassword(e.target.value)}
                  />
                </div>
                <Button 
                  className="bg-blue-600 hover:bg-blue-700" 
                  onClick={handleChangePassword}
                >
                  비밀번호 변경
                </Button>
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => {
                  setProfileName(userName);
                  setProfilePhone(userPhone);
                  setProfileBirthDate(userBirthDate);
                }}>취소</Button>
                <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSaveProfile}>
                  저장하기
                </Button>
              </div>
            </CardContent>
          </Card>
        );

      case "coupons":
        const availableCouponsCount = userCoupons.filter(c => !c.isUsed).length;
        const usedCouponsCount = userCoupons.filter(c => c.isUsed).length;
        
        return (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900">쿠폰함</CardTitle>
              <p className="text-sm text-gray-600">
                사용 가능한 쿠폰: {availableCouponsCount}장 | 사용한 쿠폰: {usedCouponsCount}장
              </p>
            </CardHeader>
            <CardContent>
              {userCoupons.length > 0 ? (
                <div className="space-y-3">
                  {userCoupons.filter(c => !c.isUsed).map((coupon) => (
                    <div 
                      key={coupon.id} 
                      className="border border-dashed border-blue-400 bg-blue-50 rounded-lg p-4"
                    >
                      <div className="flex justify-between items-start">
                        <div>
                          <h4 className="font-medium text-gray-900">{coupon.name}</h4>
                          <p className="text-sm text-gray-600">{coupon.description}</p>
                          <p className="text-xs text-gray-500 mt-1">유효기간: {coupon.expiryDate}까지</p>
                        </div>
                      </div>
                    </div>
                  ))}
                  
                  {userCoupons.filter(c => c.isUsed).length > 0 && (
                    <>
                      <div className="pt-4">
                        <p className="text-sm font-medium text-gray-500 mb-3">사용한 쿠폰</p>
                      </div>
                      {userCoupons.filter(c => c.isUsed).map((coupon) => (
                        <div 
                          key={coupon.id} 
                          className="border border-dashed border-gray-300 bg-gray-50 rounded-lg p-4 opacity-60"
                        >
                          <div className="flex justify-between items-start">
                            <div>
                              <h4 className="font-medium text-gray-700">{coupon.name}</h4>
                              <p className="text-sm text-gray-600">{coupon.description}</p>
                              <p className="text-xs text-gray-500 mt-1">
                                유효기간: {coupon.expiryDate}까지 (사용 완료)
                              </p>
                            </div>
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              ) : (
                <div className="text-center py-12 text-gray-500">
                  <p>보유한 쿠폰이 없습니다.</p>
                </div>
              )}
            </CardContent>
          </Card>
        );

      case "points":
        // 주문 내역에서 적립금 내역 생성
        const pointsHistory = orderHistory
          .filter(order => order.earnedPoints && order.earnedPoints > 0)
          .map(order => ({
            id: order.id,
            type: "구매 적립",
            date: order.date,
            amount: order.earnedPoints || 0,
            orderNumber: order.orderNumber,
          }));
        
        // 사용한 적립금도 추가
        const usedPointsHistory = orderHistory
          .filter(order => order.usedPoints && order.usedPoints > 0)
          .map(order => ({
            id: `used-${order.id}`,
            type: "포인트 사용",
            date: order.date,
            amount: -(order.usedPoints || 0),
            orderNumber: order.orderNumber,
          }));
        
        const allPointsHistory = [...pointsHistory, ...usedPointsHistory].sort((a, b) => {
          // 날짜순으로 정렬 (최신순)
          return b.date.localeCompare(a.date);
        });

        return (
          <Card className="bg-white">
            <CardHeader>
              <CardTitle className="text-xl text-gray-900">적립금</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="bg-blue-50 p-6 rounded-lg mb-6">
                <p className="text-sm text-gray-600 mb-2">보유 적립금</p>
                <p className="text-3xl font-bold text-blue-600">{userPoints.toLocaleString()}P</p>
                <p className="text-xs text-gray-500 mt-2">1P = 1원으로 사용 가능</p>
              </div>
              
              <div>
                <h4 className="font-medium text-gray-900 mb-4">적립금 내역</h4>
                {allPointsHistory.length > 0 ? (
                  <div className="space-y-3">
                    {allPointsHistory.map((history) => (
                      <div key={history.id} className="flex justify-between items-center py-3 border-b last:border-b-0">
                        <div>
                          <p className="font-medium text-gray-900">{history.type}</p>
                          <p className="text-sm text-gray-600">{history.date}</p>
                          <p className="text-xs text-gray-500">주문번호: {history.orderNumber}</p>
                        </div>
                        <p className={`font-medium ${history.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
                          {history.amount > 0 ? '+' : ''}{history.amount.toLocaleString()}P
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500">
                    <p>적립금 내역이 없습니다.</p>
                    <p className="text-sm mt-2">상품 구매 시 결제 금액의 3%가 적립됩니다.</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="container mx-auto px-4 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="mb-2">마이페이지</h1>
          <p className="text-gray-600">주문 내역과 계정 정보를 확인하세요</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Sidebar Navigation */}
          <div className="lg:col-span-1">
            <Card className="bg-white">
              <CardContent className="p-4">
                <nav className="space-y-2">
                  <button 
                    onClick={() => handleTabChange("orders")}
                    className={`w-full text-left px-3 py-2 rounded-md font-medium ${
                      activeTab === "orders" ? "bg-blue-100 text-blue-800" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    나의 주문 내역
                  </button>
                  <button 
                    onClick={() => handleTabChange("addresses")}
                    className={`w-full text-left px-3 py-2 rounded-md ${
                      activeTab === "addresses" ? "bg-blue-100 text-blue-800" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    배송지 관리
                  </button>
                  <button 
                    onClick={() => handleTabChange("coupons")}
                    className={`w-full text-left px-3 py-2 rounded-md ${
                      activeTab === "coupons" ? "bg-blue-100 text-blue-800" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    쿠폰함
                  </button>
                  <button 
                    onClick={() => handleTabChange("points")}
                    className={`w-full text-left px-3 py-2 rounded-md ${
                      activeTab === "points" ? "bg-blue-100 text-blue-800" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    적립금
                  </button>
                  <button 
                    onClick={() => handleTabChange("profile")}
                    className={`w-full text-left px-3 py-2 rounded-md ${
                      activeTab === "profile" ? "bg-blue-100 text-blue-800" : "text-gray-700 hover:bg-gray-100"
                    }`}
                  >
                    회원정보 수정
                  </button>
                  
                  <Separator className="my-3" />
                  
                  <Button
                    variant="outline"
                    className="w-full text-red-600 border-red-200 hover:bg-red-50 hover:text-red-700"
                    onClick={onLogout}
                  >
                    <LogOut className="h-4 w-4 mr-2" />
                    로그아웃
                  </Button>
                </nav>
              </CardContent>
            </Card>
          </div>

          {/* Main Content */}
          <div className="lg:col-span-3">
            {renderTabContent()}
          </div>
        </div>
      </div>
      
      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>리뷰 작성</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label className="mb-2 block">별점</Label>
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    onClick={() => setReviewRating(star)}
                    className="text-2xl"
                  >
                    {star <= reviewRating ? "⭐" : "☆"}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <Label htmlFor="review-text">리뷰 내용</Label>
              <Textarea
                id="review-text"
                value={reviewText}
                onChange={(e) => setReviewText(e.target.value)}
                placeholder="상품에 대한 솔직한 리뷰를 작성해주세요"
                className="w-full min-h-[120px] p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
              취소
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleSubmitReview}>
              리뷰 등록
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Return/Exchange Dialog */}
      <Dialog open={isReturnDialogOpen} onOpenChange={setIsReturnDialogOpen}>
        <DialogContent aria-describedby={undefined}>
          <DialogHeader>
            <DialogTitle>{returnType === "return" ? "환불 신청" : "교환 신청"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="return-reason">사유</Label>
              <Textarea
                id="return-reason"
                value={returnReason}
                onChange={(e) => setReturnReason(e.target.value)}
                placeholder={returnType === "return" ? "환불 사유를 입력해주세요" : "교환 사유를 입력해주세요"}
                className="w-full min-h-[120px] p-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3">
              <p className="text-sm text-yellow-800">
                {returnType === "return" 
                  ? "환불 신청 후 고객센터에서 확인 후 처리됩니다." 
                  : "교환 신청 후 고객센터에서 확인 후 처리됩니다."}
              </p>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsReturnDialogOpen(false)}>
              취소
            </Button>
            <Button className="bg-blue-600 hover:bg-blue-700" onClick={handleReturnExchange}>
              {returnType === "return" ? "환불 신청" : "교환 신청"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}