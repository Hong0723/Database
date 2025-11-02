import { useState, useMemo } from "react";
import { ProductCard } from "./ProductCard";
import { FilterPanel } from "./FilterPanel";
import { Button } from "./ui/button";
import { Filter, Grid, List } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "./ui/sheet";
import { toast } from "sonner";
import type { Product, WishlistItem } from "../types";

interface FilterState {
  categories: string[];
  priceRange: [number, number];
}

const getCategoryLabel = (categoryId: string) => {
  const labels: Record<string, string> = {
    "top-sweatshirt": "맨투맨",
    "top-hoodie": "후드티",
    "top-shirt": "셔츠",
    "top-short-tee": "반소매 티셔츠",
    "top-collar-tee": "카라 티셔츠",
    "top-knit": "니트",
    "top-sleeveless": "민소매 티셔츠",
    "outer-hood-zip": "후드 집업",
    "outer-cardigan": "카디건",
    "outer-jacket": "재킷",
    "outer-coat": "코트",
    "outer-mustang": "무스탕",
    "outer-fleece": "폴리스",
    "outer-padding": "패딩",
    "pants-denim": "데님팬츠",
    "pants-training": "트레이닝 팬츠",
    "pants-cotton": "코튼팬츠",
    "pants-shorts": "숏팬츠",
    "pants-slacks": "슬랙스",
  };
  return labels[categoryId] || categoryId;
};

// Mock product data - Korean clothing products
const mockProducts: Product[] = [
  {
    id: "1",
    name: "베이직 코튼 반소매 티셔츠",
    price: 29000,
    originalPrice: 39000,
    rating: 4.5,
    reviewCount: 128,
    image: "https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=500&fit=crop",
    category: "top-short-tee",
    isSale: true,
    salePercentage: 25,
  },
  {
    id: "3",
    name: "오버사이즈 후드티",
    price: 89000,
    rating: 4.8,
    reviewCount: 234,
    image: "https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=400&h=500&fit=crop",
    category: "top-hoodie",
  },
  {
    id: "4",
    name: "오버사이즈 트렌치 코트",
    price: 189000,
    originalPrice: 250000,
    rating: 4.3,
    reviewCount: 67,
    image: "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?w=400&h=500&fit=crop",
    category: "outer-coat",
    isSale: true,
    salePercentage: 24,
  },
  {
    id: "5",
    name: "베이직 맨투맨",
    price: 45000,
    rating: 4.6,
    reviewCount: 92,
    image: "https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=400&h=500&fit=crop",
    category: "top-sweatshirt",
    isNew: true,
  },
  {
    id: "6",
    name: "린넨 블렌드 셔츠",
    price: 59000,
    rating: 4.4,
    reviewCount: 156,
    image: "https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=400&h=500&fit=crop",
    category: "top-shirt",
  },
  {
    id: "7",
    name: "캐시미어 니트 카디건",
    price: 129000,
    originalPrice: 169000,
    rating: 4.7,
    reviewCount: 143,
    image: "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?w=400&h=500&fit=crop",
    category: "outer-cardigan",
    isSale: true,
    salePercentage: 24,
  },
  {
    id: "8",
    name: "와이드 코튼 팬츠",
    price: 69000,
    rating: 4.1,
    reviewCount: 78,
    image: "https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=400&h=500&fit=crop",
    category: "pants-cotton",
  },
  {
    id: "9",
    name: "후드 집업",
    price: 159000,
    originalPrice: 199000,
    rating: 4.9,
    reviewCount: 201,
    image: "https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=400&h=500&fit=crop",
    category: "outer-hood-zip",
    isSale: true,
    salePercentage: 20,
  },
  {
    id: "10",
    name: "오버핏 카라 티셔츠",
    price: 79000,
    rating: 4.5,
    reviewCount: 112,
    image: "https://images.unsplash.com/photo-1586790170083-2f9ceadc732d?w=400&h=500&fit=crop",
    category: "top-collar-tee",
    isNew: true,
  },
  {
    id: "11",
    name: "슬림 슬랙스",
    price: 55000,
    rating: 4.3,
    reviewCount: 89,
    image: "https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=400&h=500&fit=crop",
    category: "pants-slacks",
  },
  {
    id: "12",
    name: "오버핏 패딩",
    price: 239000,
    originalPrice: 299000,
    rating: 4.6,
    reviewCount: 167,
    image: "https://images.unsplash.com/photo-1544022613-e87ca75a784a?w=400&h=500&fit=crop",
    category: "outer-padding",
    isSale: true,
    salePercentage: 20,
  },
  {
    id: "15",
    name: "레더 재킷",
    price: 219000,
    rating: 4.8,
    reviewCount: 189,
    image: "https://images.unsplash.com/photo-1521223890158-f9f7c3d5d504?w=400&h=500&fit=crop",
    category: "outer-jacket",
    isNew: true,
  },
  {
    id: "24",
    name: "로고 프린팅 맨투맨",
    price: 55000,
    rating: 4.6,
    reviewCount: 101,
    image: "https://images.unsplash.com/photo-1576566588028-4147f3842f27?w=400&h=500&fit=crop",
    category: "top-sweatshirt",
  },
  {
    id: "25",
    name: "카고 코튼 팬츠",
    price: 89000,
    originalPrice: 109000,
    rating: 4.3,
    reviewCount: 124,
    image: "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400&h=500&fit=crop",
    category: "pants-cotton",
    isSale: true,
    salePercentage: 18,
  },
  {
    id: "27",
    name: "터틀넥 니트",
    price: 79000,
    rating: 4.6,
    reviewCount: 115,
    image: "https://images.unsplash.com/photo-1485230895905-ec40ba36b9bc?w=400&h=500&fit=crop",
    category: "top-knit",
    isNew: true,
  },
  {
    id: "29",
    name: "블루종 재킷",
    price: 139000,
    originalPrice: 169000,
    rating: 4.5,
    reviewCount: 148,
    image: "https://images.unsplash.com/photo-1509319117193-57bab727e09d?w=400&h=500&fit=crop",
    category: "outer-jacket",
    isSale: true,
    salePercentage: 18,
  },
  {
    id: "30",
    name: "핀턱 와이드 슬랙스",
    price: 89000,
    rating: 4.6,
    reviewCount: 136,
    image: "https://images.unsplash.com/photo-1554412933-514a83d2f3c8?w=400&h=500&fit=crop",
    category: "pants-slacks",
    isNew: true,
  },
];

interface ProductCatalogueProps {
  onProductClick?: (product: Product) => void;
  onAddToWishlist?: (item: WishlistItem) => void;
  isInWishlist?: (id: string) => boolean;
  searchQuery?: string;
}

export function ProductCatalogue({ onProductClick, onAddToWishlist, isInWishlist, searchQuery = "" }: ProductCatalogueProps) {
  const [filters, setFilters] = useState<FilterState>({
    categories: [],
    priceRange: [0, 1000000],
  });
  
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Filter and sort products
  const filteredAndSortedProducts = useMemo(() => {
    let result = [...mockProducts];

    // Apply search filter
    if (searchQuery && searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      result = result.filter(product => 
        product.name.toLowerCase().includes(query) ||
        getCategoryLabel(product.category).toLowerCase().includes(query)
      );
    }

    // Apply filters
    if (filters.categories.length > 0) {
      result = result.filter(product => filters.categories.includes(product.category));
    }

    result = result.filter(product => 
      product.price >= filters.priceRange[0] && product.price <= filters.priceRange[1]
    );

    // Default sorting by price (low to high)
    result.sort((a, b) => a.price - b.price);

    return result;
  }, [filters, searchQuery]);

  const handleAddToCart = (productId: string) => {
    toast.success("장바구니에 상품이 추가되었습니다!");
  };

  const handleWishlistToggle = (productId: string) => {
    const product = mockProducts.find(p => p.id === productId);
    if (product && onAddToWishlist) {
      onAddToWishlist({
        id: product.id,
        name: product.name,
        price: product.price,
        image: product.image,
        category: getCategoryLabel(product.category),
        rating: product.rating,
        reviewCount: product.reviewCount,
      });
    }
  };

  const handleProductClick = (product: Product) => {
    if (onProductClick) {
      onProductClick(product);
    }
  };

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex gap-6">
        {/* Desktop Filter Panel */}
        <div className="hidden lg:block flex-shrink-0">
          <FilterPanel
            filters={filters}
            onFiltersChange={setFilters}
          />
        </div>

        {/* Main Content */}
        <div className="flex-1">
          {/* Controls Bar */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
            <div className="flex items-center gap-4">
              <h1>상품 ({filteredAndSortedProducts.length})</h1>
              
              {/* Mobile Filter Button */}
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="outline" size="sm" className="lg:hidden">
                    <Filter className="h-4 w-4 mr-2" />
                    필터
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="w-80 p-0">
                  <div className="p-4">
                    <FilterPanel
                      filters={filters}
                      onFiltersChange={setFilters}
                      isMobile={true}
                    />
                  </div>
                </SheetContent>
              </Sheet>
            </div>

            {/* View Mode Toggle */}
            <div className="flex items-center border rounded-md">
              <Button
                variant={viewMode === "grid" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("grid")}
                className="rounded-r-none"
              >
                <Grid className="h-4 w-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "ghost"}
                size="sm"
                onClick={() => setViewMode("list")}
                className="rounded-l-none"
              >
                <List className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* Products Grid */}
          {filteredAndSortedProducts.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">필터 조건에 맞는 상품이 없습니다.</p>
              <Button variant="outline" onClick={() => setFilters({
                categories: [],
                priceRange: [0, 1000000],
              })} className="mt-4">
                필터 초기화
              </Button>
            </div>
          ) : (
            <div className={
              viewMode === "grid" 
                ? "grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-6"
                : "space-y-4"
            }>
              {filteredAndSortedProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onAddToCart={handleAddToCart}
                  onWishlistToggle={handleWishlistToggle}
                  onClick={() => handleProductClick(product)}
                  isWishlisted={isInWishlist ? isInWishlist(product.id) : false}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}