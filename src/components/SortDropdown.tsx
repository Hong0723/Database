import { ChevronDown, ArrowUpDown, TrendingUp, TrendingDown, Star } from "lucide-react";
import { Button } from "./ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export type SortOption = 
  | "relevance"
  | "price-low-high"
  | "price-high-low"
  | "rating"
  | "newest"
  | "name";

interface SortDropdownProps {
  value: SortOption;
  onChange: (value: SortOption) => void;
}

const sortOptions = [
  {
    value: "price-low-high" as SortOption,
    label: "가격: 낮은순",
    icon: TrendingUp,
  },
  {
    value: "price-high-low" as SortOption,
    label: "가격: 높은순",
    icon: TrendingDown,
  },
  {
    value: "rating" as SortOption,
    label: "평점순",
    icon: Star,
  },
  {
    value: "newest" as SortOption,
    label: "신상품순",
    icon: ArrowUpDown,
  },
  {
    value: "name" as SortOption,
    label: "이름순",
    icon: ArrowUpDown,
  },
];

export function SortDropdown({ value, onChange }: SortDropdownProps) {
  const selectedOption = sortOptions.find(option => option.value === value);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="outline" className="justify-between min-w-[180px]">
          <div className="flex items-center gap-2">
            {selectedOption?.icon && (
              <selectedOption.icon className="h-4 w-4" />
            )}
            <span>정렬: {selectedOption?.label}</span>
          </div>
          <ChevronDown className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        {sortOptions.map((option) => (
          <DropdownMenuItem
            key={option.value}
            onClick={() => onChange(option.value)}
            className="flex items-center gap-2 cursor-pointer"
          >
            <option.icon className="h-4 w-4" />
            <span>{option.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}