import type { MenuItem, Bean } from '../App';

export const FALLBACK_MENU: MenuItem[] = [
  { id: 1, name: 'Signature Espresso', description: 'Ethiopia Guji, washed — apricot, jasmine, bergamot. Pulled to a 20% extraction.', price: '¥580', category: 'Espresso', image_url: 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?q=80&w=900&auto=format&fit=crop', badge: 'Signature' },
  { id: 2, name: 'V60 Pour Over', description: 'Colombia Huila — hand-poured, 4 pours, 3:30 total. Bright and tea-like.', price: '¥680', category: 'Filter', image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop' },
  { id: 3, name: 'Oat Milk Cortado', description: 'Double ristretto with steamed oat milk in a 4oz glass. Balanced, velvety.', price: '¥620', category: 'Espresso', image_url: 'https://images.unsplash.com/photo-1541167760496-1628856ab772?q=80&w=900&auto=format&fit=crop' },
  { id: 4, name: 'Cold Brew Reserve', description: '18-hour steeped Guatemala Huehuetenango, served over hand-cut ice.', price: '¥650', category: 'Cold', image_url: 'https://images.unsplash.com/photo-1517701604599-bb29b565090c?q=80&w=900&auto=format&fit=crop', badge: 'Seasonal' },
  { id: 5, name: 'Hojicha Latte', description: 'Roasted green tea, steamed milk, a whisper of kinako. Warm and nutty.', price: '¥640', category: 'Tea', image_url: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?q=80&w=900&auto=format&fit=crop' },
  { id: 6, name: 'Affogato', description: 'A shot of our house espresso poured over vanilla bean gelato.', price: '¥590', category: 'Dessert', image_url: 'https://images.unsplash.com/photo-1551024506-0bccd828d307?q=80&w=900&auto=format&fit=crop' },
];

export const FALLBACK_BEANS: Bean[] = [
  { id: 1, name: 'Guji Highlands', origin: 'Ethiopia', tasting_notes: 'apricot, jasmine, bergamot', roast_level: 'Light', roast_value: 22, price: '¥2,400', process: 'Washed', altitude: '2,100m', image_url: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?q=80&w=900&auto=format&fit=crop', featured: true },
  { id: 2, name: 'Huila Reserve', origin: 'Colombia', tasting_notes: 'red apple, caramel, citrus', roast_level: 'Medium', roast_value: 45, price: '¥2,200', process: 'Washed', altitude: '1,850m', image_url: 'https://images.unsplash.com/photo-1447933601403-0c6688de566e?q=80&w=900&auto=format&fit=crop' },
  { id: 3, name: 'Huehuetenango', origin: 'Guatemala', tasting_notes: 'chocolate, plum, walnut', roast_level: 'Medium-Dark', roast_value: 62, price: '¥2,300', process: 'Natural', altitude: '1,950m', image_url: 'https://images.unsplash.com/photo-1494314671902-399b18174975?q=80&w=900&auto=format&fit=crop', featured: true },
];
