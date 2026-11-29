import { GarmentTemplate } from '../types/models';

export const BUNDLED_IMAGES = {
  brandSymbol: '/brand-symbol.png',
  setupFabric: '/src/assets/images/tailor_setup_fabric_1795886392652.jpg',
  heroSuit: '/src/assets/images/tailor_hero_suit_1795886392689.jpg',
  suit: '/src/assets/images/garment_suit.jpg',
  shalwarKameez: '/src/assets/images/garment_shalwar_kameez_1795886392748.jpg',
  shirt: '/src/assets/images/garment_dress_shirt_1795886394317.jpg',
  trousers: '/src/assets/images/garment_trousers_1795886393263.jpg',
  waistcoat: '/src/assets/images/garment_waistcoat_1795886394001.jpg',
} as const;

export function getGarmentImage(key: GarmentTemplate['imageKey']): string | null {
  switch (key) {
    case 'suit':
      return BUNDLED_IMAGES.suit;
    case 'shalwar_kameez':
    case 'women_shalwar':
      return BUNDLED_IMAGES.shalwarKameez;
    case 'shirt':
    case 'women_shirt':
      return BUNDLED_IMAGES.shirt;
    case 'trousers':
    case 'women_trousers':
      return BUNDLED_IMAGES.trousers;
    case 'waistcoat':
      return BUNDLED_IMAGES.waistcoat;
    default:
      return null;
  }
}
