import { ChevronDown, Filter, X } from "lucide-react";
import { Button } from "./ui/button";
import { Checkbox } from "./ui/checkbox";
import { Slider } from "./ui/slider";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "./ui/collapsible";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { useState } from "react";

interface FilterState {
  categories: string[];
  priceRange: [number, number];
}

interface FilterPanelProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onClose?: () => void;
  isMobile?: boolean;
}

const categories = [
  { 
    id: "top", 
    label: "상의", 
    subcategories: [
      { id: "top-sweatshirt", label: "맨투맨" },
      { id: "top-hoodie", label: "후드티" },
      { id: "top-shirt", label: "셔츠" },
      { id: "top-short-tee", label: "반소매 티셔츠" },
      { id: "top-collar-tee", label: "카라 티셔츠" },
      { id: "top-knit", label: "니트" },
      { id: "top-sleeveless", label: "민소매 티셔츠" },
    ]
  },
  { 
    id: "outer", 
    label: "아우터", 
    subcategories: [
      { id: "outer-hood-zip", label: "후드 집업" },
      { id: "outer-cardigan", label: "카디건" },
      { id: "outer-jacket", label: "재킷" },
      { id: "outer-coat", label: "코트" },
      { id: "outer-mustang", label: "무스탕" },
      { id: "outer-fleece", label: "폴리스" },
      { id: "outer-padding", label: "패딩" },
    ]
  },
  { 
    id: "pants", 
    label: "바지", 
    subcategories: [
      { id: "pants-denim", label: "데님팬츠" },
      { id: "pants-training", label: "트레이닝 팬츠" },
      { id: "pants-cotton", label: "코튼팬츠" },
      { id: "pants-shorts", label: "숏팬츠" },
      { id: "pants-slacks", label: "슬랙스" },
    ]
  },
];

export function FilterPanel({ filters, onFiltersChange, onClose, isMobile = false }: FilterPanelProps) {
  const [openSections, setOpenSections] = useState({
    categories: true,
    price: true,
  });

  const toggleSection = (section: keyof typeof openSections) => {
    setOpenSections(prev => ({
      ...prev,
      [section]: !prev[section]
    }));
  };

  const handleCategoryChange = (categoryId: string, checked: boolean) => {
    const newCategories = checked
      ? [...filters.categories, categoryId]
      : filters.categories.filter(id => id !== categoryId);
    
    onFiltersChange({
      ...filters,
      categories: newCategories,
    });
  };

  const handlePriceChange = (value: number[]) => {
    onFiltersChange({
      ...filters,
      priceRange: [value[0], value[1]],
    });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      categories: [],
      priceRange: [0, 1000000],
    });
  };

  const filterCount = filters.categories.length + 
    (filters.priceRange[0] > 0 || filters.priceRange[1] < 1000000 ? 1 : 0);

  return (
    <Card className={`h-fit sticky top-20 ${isMobile ? 'w-full' : 'w-80'}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-4 w-4" />
            필터
            {filterCount > 0 && (
              <span className="bg-blue-600 text-white text-xs px-2 py-1 rounded-full">
                {filterCount}
              </span>
            )}
          </CardTitle>
          <div className="flex gap-1">
            {filterCount > 0 && (
              <Button variant="ghost" size="sm" onClick={clearAllFilters}>
                모두 지우기
              </Button>
            )}
            {isMobile && (
              <Button variant="ghost" size="sm" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Categories */}
        <Collapsible 
          open={openSections.categories}
          onOpenChange={() => toggleSection('categories')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0 h-auto">
              <span>카테고리</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.categories ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-4">
            {categories.map((category) => (
              <div key={category.id} className="space-y-2">
                <h4 className="font-medium text-gray-900 text-sm">{category.label}</h4>
                <div className="ml-2 space-y-2">
                  {category.subcategories.map((subcategory) => (
                    <div key={subcategory.id} className="flex items-center space-x-2">
                      <Checkbox
                        id={subcategory.id}
                        checked={filters.categories.includes(subcategory.id)}
                        onCheckedChange={(checked) => 
                          handleCategoryChange(subcategory.id, checked as boolean)
                        }
                      />
                      <label htmlFor={subcategory.id} className="text-sm cursor-pointer text-gray-700">
                        {subcategory.label}
                      </label>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </CollapsibleContent>
        </Collapsible>

        {/* Price Range */}
        <Collapsible 
          open={openSections.price}
          onOpenChange={() => toggleSection('price')}
        >
          <CollapsibleTrigger asChild>
            <Button variant="ghost" className="w-full justify-between p-0 h-auto">
              <span>가격 범위</span>
              <ChevronDown className={`h-4 w-4 transition-transform ${openSections.price ? 'rotate-180' : ''}`} />
            </Button>
          </CollapsibleTrigger>
          <CollapsibleContent className="mt-3 space-y-3">
            <Slider
              value={filters.priceRange}
              onValueChange={handlePriceChange}
              max={1000000}
              min={0}
              step={10000}
              className="w-full"
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{filters.priceRange[0].toLocaleString()}원</span>
              <span>{filters.priceRange[1].toLocaleString()}원</span>
            </div>
          </CollapsibleContent>
        </Collapsible>
      </CardContent>
    </Card>
  );
}
