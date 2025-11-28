import { CategoryDef, TransportMethod } from './types';

// Price configuration
export const DELIVERY_FEE_PER_PIECE = 35; // RMB for Air

// Sea Freight Configuration
export const SEA_FREIGHT_RATE = 1050; // RMB per CBM
export const SEA_DELIVERY_RATE = 180; // RMB per CBM
export const SEA_MIN_VOLUME = 0.5; // Minimum CBM
export const SEA_WEIGHT_RATIO = 400; // 1 CBM = 400 KG

// Category Mapping based on standard logic for the requested rates (42, 45, 54)
// 42: Common goods
// 45: Bulky/Complex goods
// 54: High value/Sensitive goods
export const CATEGORIES: CategoryDef[] = [
  { name: '纺织类', rate: 42 },
  { name: '盒子类', rate: 42 },
  { name: '杯子', rate: 42 },
  { name: '玩具', rate: 42 },
  { name: '家具', rate: 42 },
  { name: '五金饰品', rate: 42 },
  { name: '灯具', rate: 45 },
  { name: '汽配', rate: 45 },
  { name: '家电', rate: 45 },
  { name: '健身器材', rate: 45 },
  { name: '机器', rate: 45 },
  { name: '电子产品', rate: 54 },
  { name: '化妆品', rate: 54 },
];

export const TRANSPORT_OPTIONS = [
  { label: '海运 (Sea Freight)', value: TransportMethod.SEA },
  { label: '空运 (Air Freight)', value: TransportMethod.AIR },
];

export const TIMEFRAMES = {
  [TransportMethod.AIR]: '7-15 天',
  [TransportMethod.SEA]: '35-45 天',
};