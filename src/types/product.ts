export interface Product {
  id: string;
  name: string;
  category: 'POSTER' | 'FLEX' | 'STANDEE' | 'MERCHANDISE' | 'ID CARD';
  location: string;
  vendor: {
    name: string;
    rating: number;
    verified: boolean;
    reviews?: number;
    responseTime?: string;
    onTimeDelivery?: number;
    ordersCompleted?: number;
  };
  minQuantity: number;
  minUnit: string;
  deliveryTime: number;
  deliveryUnit: string;
  startingPrice: number;
  priceUnit: string;
  images: string[];
  specifications: {
    printFormat: string;
    dimensions: string;
    mediaType: string;
    finishLamination?: string;
    printing?: string;
    productionTime?: string;
    baseColor?: string;
  };
  productOverview?: string;
  keyFeatures?: string[];
  sizeOptions?: {
    id: string;
    label: string;
    dimensions: string;
    sqft: string;
    selected?: boolean;
  }[];
  materialOptions?: {
    label: string;
    price: string;
  }[];
  addOnOptions?: {
    label: string;
    price: string;
  }[];
  quantityDiscounts?: {
    range: string;
    discount: string;
  }[];
  // T-Shirt / Merchandise specific
  garmentStyles?: {
    id: string;
    label: string;
    fit: string;
  }[];
  garmentColors?: {
    id: string;
    color: string;
    name: string;
  }[];
  printingPositions?: {
    id: string;
    label: string;
    price: number;
  }[];
}

export interface ProductCardProps {
  product: Product;
  onViewDetails: (product: Product) => void;
}
