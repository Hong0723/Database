export interface Product {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  rating: number;
  reviewCount?: number;
  image: string;
  category: string;
  isNew?: boolean;
  isSale?: boolean;
  salePercentage?: number;
  description?: string;
  imagets?: string[];
}