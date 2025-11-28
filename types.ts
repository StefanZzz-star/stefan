export enum TransportMethod {
  AIR = 'AIR',
  SEA = 'SEA',
}

export enum CategoryGroup {
  LOW = 'LOW',     // 42 RMB
  MEDIUM = 'MEDIUM', // 45 RMB
  HIGH = 'HIGH',    // 54 RMB
}

export interface CategoryDef {
  name: string;
  rate: number; // RMB per KG
}

export interface QuoteRequest {
  goodsName: string;
  categoryName: string;
  image: File | null;
  count: number; // pieces
  volume: number; // CBM
  weight: number; // KG
  destination: string;
  method: TransportMethod;
}

export interface QuoteResult {
  totalPrice: number;
  currency: string;
  timeframe: string;
  breakdown: {
    baseFreight: number;
    deliveryFee: number;
    rateUsed: number;
    chargeableVolume?: number; // Calculated volume for Sea freight
  };
}