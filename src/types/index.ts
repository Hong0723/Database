// 공통 Product 타입
export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount: number;
  image: string;
  category: string;
  isNew?: boolean;
  isSale?: boolean;
  salePercentage?: number;
  description?: string;
}

// WishlistItem 타입
export interface WishlistItem {
  id: string;
  name: string;
  price: number;
  image: string;
  category: string;
  rating: number;
  reviewCount: number;
}

// CartItem 타입
export interface CartItem {
  id: string;
  productId: string;
  name: string;
  price: number;
  image: string;
  size: string;
  color: string;
  quantity: number;
}

// OrderItem 타입
export interface OrderItem {
  id: string;
  orderNumber: string;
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
  date: string;
  status: "배송완료" | "배송중" | "주문접수";
  shippingAddress: {
    name: string;
    phone: string;
    address: string;
    detailAddress: string;
    zipCode: string;
  };
  paymentMethod: string;
  estimatedDelivery?: string; // 도착 예정일
  earnedPoints?: number; // 적립된 포인트
  usedPoints?: number; // 사용한 포인트
}

// Address 타입
export interface Address {
  id: string;
  name: string;
  phone: string;
  address: string;
  detailAddress: string;
  zipCode: string;
  isDefault: boolean;
}

// Coupon 타입
export interface Coupon {
  id: string;
  name: string;
  description: string;
  discountType: "fixed" | "percentage";
  discountValue: number;
  minPurchase: number;
  expiryDate: string;
  isUsed: boolean;
}