import { Button } from "./ui/button";
import { Card, CardContent } from "./ui/card";
import { X, ShoppingCart, Heart } from "lucide-react";
import { toast } from "sonner";
import type { WishlistItem } from "../types";

interface WishlistProps {
  items: WishlistItem[];
  onRemoveItem: (id: string) => void;
  onAddToCart: (id: string) => void;
}

export function Wishlist({ items, onRemoveItem, onAddToCart }: WishlistProps) {
  const handleRemove = (id: string, name: string) => {
    onRemoveItem(id);
    toast.success(`"${name}"이(가) 찜 목록에서 삭제되었습니다.`);
  };

  const handleAddToCart = (id: string, name: string) => {
    onAddToCart(id);
    toast.success(`"${name}"이(가) 장바구니에 추가되었습니다.`);
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="container mx-auto px-4 py-8">
        <div className="mb-6 flex items-center gap-2">
          <Heart className="h-6 w-6 text-blue-600 fill-blue-600" />
          <h1>찜 목록</h1>
          <span className="text-muted-foreground">({items.length}개)</span>
        </div>

        {items.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-16">
              <Heart className="h-16 w-16 text-gray-300 mb-4" />
              <p className="text-muted-foreground mb-2">찜한 상품이 없습니다</p>
              <p className="text-sm text-muted-foreground mb-6">
                마음에 드는 상품을 찜해보세요
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-4">
            {items.map((item) => (
              <Card key={item.id} className="overflow-hidden">
                <CardContent className="p-4">
                  <div className="flex gap-4">
                    {/* Product Image */}
                    <div className="relative w-24 h-24 sm:w-32 sm:h-32 flex-shrink-0 rounded-lg overflow-hidden bg-gray-100">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    {/* Product Details */}
                    <div className="flex-1 flex flex-col justify-between">
                      <div>
                        <div className="flex justify-between items-start gap-2">
                          <div>
                            <h3 className="font-medium text-gray-900 mb-1">
                              {item.name}
                            </h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {item.category}
                            </p>
                          </div>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleRemove(item.id, item.name)}
                            className="text-gray-400 hover:text-red-600"
                          >
                            <X className="h-4 w-4" />
                          </Button>
                        </div>
                        <p className="font-medium text-blue-600 mb-3">
                          ₩{item.price.toLocaleString()}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleAddToCart(item.id, item.name)}
                          className="flex-1 sm:flex-initial"
                        >
                          <ShoppingCart className="h-4 w-4 mr-2" />
                          장바구니 담기
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}