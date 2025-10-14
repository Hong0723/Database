import { useState } from "react";
import { Header } from "./components/Header";
import { ProductCatalogue } from "./components/ProductCatalogue";
import { MyPage } from "./components/MyPage";
import type { TabType } from "./components/MyPage";
import { ProductDetail } from "./components/ProductDetail";
import { Footer } from "./components/Footer";
import { Login } from "./components/Login";
import { Signup } from "./components/Signup";
import { Wishlist } from "./components/Wishlist";
import { Cart } from "./components/Cart";
import { Checkout } from "./components/Checkout";
import { ProductDetailDialog } from "./components/ProductDetailDialog";
import { CustomerService } from "./components/CustomerService";
import { Toaster } from "./components/ui/sonner";
import { toast } from "sonner";
import type { Product, WishlistItem, CartItem, OrderItem } from "./types";

type PageType = "products" | "mypage" | "product-detail" | "login" | "signup" | "wishlist" | "cart" | "checkout" | "customer-service";

export default function App() {
  const [currentPage, setCurrentPage] = useState<PageType>("products");
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userEmail, setUserEmail] = useState("");
  const [userName, setUserName] = useState("");
  const [userPhone, setUserPhone] = useState("");
  const [userBirthDate, setUserBirthDate] = useState("");
  const [userPassword, setUserPassword] = useState("");
  const [userPoints, setUserPoints] = useState(0); // 적립금
  const [wishlistItems, setWishlistItems] = useState<WishlistItem[]>([]);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [orderHistory, setOrderHistory] = useState<OrderItem[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [myPageActiveTab, setMyPageActiveTab] = useState<TabType>("orders");
  const [searchQuery, setSearchQuery] = useState("");
  const [userAddresses, setUserAddresses] = useState<any[]>([
    {
      id: "1",
      name: "김단국",
      phone: "010-1234-5678",
      address: "서울특별시 강남구 테헤란로 123",
      detailAddress: "DK빌딩 5층",
      zipCode: "06234",
      isDefault: true,
    },
  ]);

  // 쿠폰 20개 생성
  const allCoupons = [
    {
      id: "1",
      name: "10,000원 할인 쿠폰",
      description: "50,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 10000,
      minPurchase: 50000,
      expiryDate: "2025.12.31",
      isUsed: false,
    },
    {
      id: "2",
      name: "20% 할인 쿠폰",
      description: "전 상품 적용",
      discountType: "percentage" as const,
      discountValue: 20,
      minPurchase: 0,
      expiryDate: "2025.11.30",
      isUsed: false,
    },
    {
      id: "3",
      name: "5,000원 할인 쿠폰",
      description: "30,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 5000,
      minPurchase: 30000,
      expiryDate: "2025.10.20",
      isUsed: false,
    },
    {
      id: "4",
      name: "15% 할인 쿠폰",
      description: "전 상품 적용",
      discountType: "percentage" as const,
      discountValue: 15,
      minPurchase: 0,
      expiryDate: "2025.12.15",
      isUsed: false,
    },
    {
      id: "5",
      name: "3,000원 할인 쿠폰",
      description: "20,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 3000,
      minPurchase: 20000,
      expiryDate: "2025.11.20",
      isUsed: false,
    },
    {
      id: "6",
      name: "25% 할인 쿠폰",
      description: "100,000원 이상 구매시",
      discountType: "percentage" as const,
      discountValue: 25,
      minPurchase: 100000,
      expiryDate: "2025.12.25",
      isUsed: false,
    },
    {
      id: "7",
      name: "7,000원 할인 쿠폰",
      description: "40,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 7000,
      minPurchase: 40000,
      expiryDate: "2025.11.10",
      isUsed: false,
    },
    {
      id: "8",
      name: "10% 할인 쿠폰",
      description: "전 상품 적용",
      discountType: "percentage" as const,
      discountValue: 10,
      minPurchase: 0,
      expiryDate: "2025.12.31",
      isUsed: false,
    },
    {
      id: "9",
      name: "20,000원 할인 쿠폰",
      description: "100,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 20000,
      minPurchase: 100000,
      expiryDate: "2025.12.20",
      isUsed: false,
    },
    {
      id: "10",
      name: "30% 할인 쿠폰",
      description: "150,000원 이상 구매시",
      discountType: "percentage" as const,
      discountValue: 30,
      minPurchase: 150000,
      expiryDate: "2025.12.31",
      isUsed: false,
    },
    {
      id: "11",
      name: "2,000원 할인 쿠폰",
      description: "15,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 2000,
      minPurchase: 15000,
      expiryDate: "2025.10.31",
      isUsed: false,
    },
    {
      id: "12",
      name: "5% 할인 쿠폰",
      description: "전 상품 적용",
      discountType: "percentage" as const,
      discountValue: 5,
      minPurchase: 0,
      expiryDate: "2025.11.30",
      isUsed: false,
    },
    {
      id: "13",
      name: "12,000원 할인 쿠폰",
      description: "60,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 12000,
      minPurchase: 60000,
      expiryDate: "2025.12.10",
      isUsed: false,
    },
    {
      id: "14",
      name: "18% 할인 쿠폰",
      description: "80,000원 이상 구매시",
      discountType: "percentage" as const,
      discountValue: 18,
      minPurchase: 80000,
      expiryDate: "2025.12.31",
      isUsed: false,
    },
    {
      id: "15",
      name: "8,000원 할인 쿠폰",
      description: "45,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 8000,
      minPurchase: 45000,
      expiryDate: "2025.11.25",
      isUsed: false,
    },
    {
      id: "16",
      name: "35% 할인 쿠폰",
      description: "200,000원 이상 구매시",
      discountType: "percentage" as const,
      discountValue: 35,
      minPurchase: 200000,
      expiryDate: "2025.12.31",
      isUsed: false,
    },
    {
      id: "17",
      name: "4,000원 할인 쿠폰",
      description: "25,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 4000,
      minPurchase: 25000,
      expiryDate: "2025.10.25",
      isUsed: false,
    },
    {
      id: "18",
      name: "12% 할인 쿠폰",
      description: "전 상품 적용",
      discountType: "percentage" as const,
      discountValue: 12,
      minPurchase: 0,
      expiryDate: "2025.12.15",
      isUsed: false,
    },
    {
      id: "19",
      name: "15,000원 할인 쿠폰",
      description: "70,000원 이상 구매시",
      discountType: "fixed" as const,
      discountValue: 15000,
      minPurchase: 70000,
      expiryDate: "2025.12.20",
      isUsed: false,
    },
    {
      id: "20",
      name: "40% 할인 쿠폰",
      description: "250,000원 이상 구매시",
      discountType: "percentage" as const,
      discountValue: 40,
      minPurchase: 250000,
      expiryDate: "2025.12.31",
      isUsed: false,
    },
  ];

  // 랜덤으로 3개의 쿠폰 선택
  const [userCoupons, setUserCoupons] = useState<any[]>(() => {
    const shuffled = [...allCoupons].sort(() => Math.random() - 0.5);
    return shuffled.slice(0, 3);
  });

  const handleLogin = (email: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    setCurrentPage("products");
    toast.success("로그인되었습니다");
  };

  const handleSignup = (email: string, name: string, phone: string, birthDate: string) => {
    setIsLoggedIn(true);
    setUserEmail(email);
    setUserName(name);
    setUserPhone(phone);
    setUserBirthDate(birthDate);
    setUserPassword(""); // In real app, this would be hashed
    setCurrentPage("products");
    toast.success("회원가입이 완료되었습니다");
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserEmail("");
    setUserName("");
    setUserPhone("");
    setUserBirthDate("");
    setUserPassword("");
    setCurrentPage("products");
    toast.success("로그아웃되었습니다");
  };

  const handleAddToWishlist = (item: WishlistItem) => {
    if (!isLoggedIn) {
      toast.error("로그인이 필요합니다");
      setCurrentPage("login");
      return;
    }
    setWishlistItems(prev => {
      const exists = prev.find(i => i.id === item.id);
      if (exists) {
        toast.success("찜 목록에서 제거되었습니다");
        return prev.filter(i => i.id !== item.id);
      }
      toast.success("찜 목록에 추가되었습니다");
      return [...prev, item];
    });
  };

  const handleRemoveFromWishlist = (id: string) => {
    setWishlistItems(prev => prev.filter(item => item.id !== id));
    toast.success("찜 목록에서 삭제되었습니다");
  };

  const isInWishlist = (id: string) => {
    return wishlistItems.some(item => item.id === id);
  };

  const handleAddToCart = (item: {
    productId: string;
    name: string;
    price: number;
    image: string;
    size: string;
    color: string;
    quantity: number;
  }) => {
    // Generate unique cart item id based on product, size, and color
    const cartItemId = `${item.productId}-${item.size}-${item.color}`;
    
    setCartItems(prev => {
      const existingItem = prev.find(i => i.id === cartItemId);
      if (existingItem) {
        // Update quantity if same product with same size and color exists
        return prev.map(i =>
          i.id === cartItemId
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        );
      }
      // Add new item
      return [...prev, {
        id: cartItemId,
        productId: item.productId,
        name: item.name,
        price: item.price,
        image: item.image,
        size: item.size,
        color: item.color,
        quantity: item.quantity,
      }];
    });
  };

  const handleUpdateCartQuantity = (id: string, quantity: number) => {
    setCartItems(prev =>
      prev.map(item => (item.id === id ? { ...item, quantity } : item))
    );
  };

  const handleRemoveFromCart = (id: string) => {
    setCartItems(prev => prev.filter(item => item.id !== id));
  };

  const handleProductClick = (product: Product) => {
    setSelectedProduct(product);
    setIsProductDialogOpen(true);
  };

  const handleAddWishlistToCart = (id: string) => {
    // This would open product detail to select size/color
    const wishlistItem = wishlistItems.find(item => item.id === id);
    if (wishlistItem) {
      const product: Product = {
        id: wishlistItem.id,
        name: wishlistItem.name,
        price: wishlistItem.price,
        image: wishlistItem.image,
        category: wishlistItem.category,
        rating: wishlistItem.rating,
        reviewCount: wishlistItem.reviewCount,
      };
      handleProductClick(product);
    }
  };

  const renderPage = () => {
    switch (currentPage) {
      case "login":
        return <Login onLogin={handleLogin} onNavigateToSignup={() => setCurrentPage("signup")} />;
      case "signup":
        return <Signup onSignup={handleSignup} onNavigateToLogin={() => setCurrentPage("login")} />;
      case "customer-service":
        return <CustomerService />;
      case "wishlist":
        return (
          <Wishlist
            items={wishlistItems}
            onRemoveItem={handleRemoveFromWishlist}
            onAddToCart={handleAddWishlistToCart}
          />
        );
      case "cart":
        return (
          <Cart
            items={cartItems}
            onUpdateQuantity={handleUpdateCartQuantity}
            onRemoveItem={handleRemoveFromCart}
            onCheckout={() => {
              if (!isLoggedIn) {
                toast.error("로그인이 필요합니다");
                setCurrentPage("login");
                return;
              }
              if (cartItems.length === 0) {
                toast.error("장바구니에 상품이 없습니다");
                return;
              }
              setCurrentPage("checkout");
            }}
            onContinueShopping={() => setCurrentPage("products")}
            isLoggedIn={isLoggedIn}
          />
        );
      case "checkout":
        return (
          <Checkout
            cartItems={cartItems}
            userAddresses={userAddresses}
            userCoupons={userCoupons}
            userPoints={userPoints}
            onOrderComplete={(orderData, usedCouponId, usedPoints) => {
              if (usedCouponId) {
                setUserCoupons(prev => prev.map(coupon => 
                  coupon.id === usedCouponId ? { ...coupon, isUsed: true } : coupon
                ));
              }
              
              // 적립금 사용 차감
              if (usedPoints && usedPoints > 0) {
                setUserPoints(prev => prev - usedPoints);
              }
              
              // 적립금 적립 (3%)
              const earnedPoints = Math.floor(orderData.total * 0.03);
              setUserPoints(prev => prev + earnedPoints);
              
              // 도착 예정일 계산 (주문일로부터 3일 후)
              const deliveryDate = new Date();
              deliveryDate.setDate(deliveryDate.getDate() + 3);
              const estimatedDelivery = deliveryDate.toISOString().split('T')[0].replace(/-/g, '.');
              
              // Add order to history
              const newOrder: OrderItem = {
                id: `ORD-${Date.now()}`,
                orderNumber: `ORD-${String(orderHistory.length + 1).padStart(3, '0')}`,
                items: orderData.items,
                total: orderData.total,
                date: new Date().toISOString().split('T')[0].replace(/-/g, '.'),
                status: "주문접수",
                shippingAddress: orderData.shippingAddress,
                paymentMethod: orderData.paymentMethod,
                estimatedDelivery,
                earnedPoints,
                usedPoints: usedPoints || 0,
              };
              
              setOrderHistory(prev => [newOrder, ...prev]);
              setCartItems([]);
              setCurrentPage("products");
              toast.success(`주문이 완료되었습니다! ${earnedPoints.toLocaleString()}P 적립되었습니다.`);
            }}
          />
        );
      case "mypage":
        return (
          <MyPage 
            activeTab={myPageActiveTab} 
            onTabChange={setMyPageActiveTab} 
            onLogout={handleLogout}
            userEmail={userEmail}
            userName={userName}
            userPhone={userPhone}
            userBirthDate={userBirthDate}
            userPoints={userPoints}
            onUpdateProfile={(name, phone, birthDate) => {
              setUserName(name);
              setUserPhone(phone);
              setUserBirthDate(birthDate);
            }}
            onUpdatePassword={(newPassword) => {
              setUserPassword(newPassword);
            }}
            userAddresses={userAddresses}
            onUpdateAddresses={setUserAddresses}
            userCoupons={userCoupons}
            orderHistory={orderHistory}
            onNavigateToProducts={() => setCurrentPage("products")}
            onUpdateOrderHistory={setOrderHistory}
          />
        );
      case "product-detail":
        return <ProductDetail />;
      case "products":
      default:
        return (
          <div className="bg-blue-50 min-h-screen">
            <ProductCatalogue
              onProductClick={handleProductClick}
              onAddToWishlist={handleAddToWishlist}
              isInWishlist={isInWishlist}
              searchQuery={searchQuery}
            />
          </div>
        );
    }
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <Header
        currentPage={currentPage}
        onPageChange={(page) => setCurrentPage(page as PageType)}
        isLoggedIn={isLoggedIn}
        userEmail={userEmail}
        onLogout={handleLogout}
        wishlistCount={wishlistItems.length}
        cartItemsCount={cartItems.length}
        onMyPageTabChange={(tab: TabType) => {
          setMyPageActiveTab(tab);
          setCurrentPage("mypage");
        }}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />
      <main>
        {renderPage()}
      </main>
      <Footer />
      <Toaster />
      
      {/* Product Detail Dialog */}
      <ProductDetailDialog
        product={selectedProduct}
        open={isProductDialogOpen}
        onClose={() => {
          setIsProductDialogOpen(false);
          setSelectedProduct(null);
        }}
        onAddToCart={handleAddToCart}
        onBuyNow={(item) => {
          if (!isLoggedIn) {
            toast.error("로그인이 필요합니다");
            setIsProductDialogOpen(false);
            setCurrentPage("login");
            return;
          }
          // 바로구매: 장바구니에 추가하고 바로 결제 페이지로 이동
          handleAddToCart(item);
          setIsProductDialogOpen(false);
          setCurrentPage("checkout");
          toast.success("결제 페이지로 이동합니다");
        }}
        onWishlistToggle={(productId) => {
          if (selectedProduct) {
            handleAddToWishlist({
              id: selectedProduct.id,
              name: selectedProduct.name,
              price: selectedProduct.price,
              image: selectedProduct.image,
              category: selectedProduct.category,
              rating: selectedProduct.rating,
              reviewCount: selectedProduct.reviewCount,
            });
          }
        }}
        isInWishlist={selectedProduct ? isInWishlist(selectedProduct.id) : false}
        isLoggedIn={isLoggedIn}
      />
    </div>
  );
}