import { ConnectionsPuzzle } from '../../types/puzzles';

export const day20Puzzle: ConnectionsPuzzle = {
  id: 'day-20-connections',
  title: 'Pearls of the Philippines',
  groups: [
    {
      category: 'CLASSIC FILIPINO DISHES',
      difficulty: 1, // Yellow (Easiest)
      items: ['ADOBO', 'SINIGANG', 'LUMPIA', 'PANCIT'],
      explanation: 'Savory staples of Filipino family dinners and fiesta spreads.',
    },
    {
      category: 'TAGALOG EXPRESSIONS & WORDS',
      difficulty: 2, // Green
      items: ['MABUHAY', 'SALAMAT', 'KAMUSTA', 'KILIG'],
      explanation: 'Welcome/cheers (Mabuhay), thank you (Salamat), how are you (Kamusta), and romantic butterflies (Kilig).',
    },
    {
      category: 'HALO-HALO INGREDIENTS',
      difficulty: 3, // Blue
      items: ['UBE', 'LECHE FLAN', 'MACAPUNO', 'SAGO'],
      explanation: 'Signature sweet toppings layered into the iconic Filipino shaved-ice dessert halo-halo.',
    },
    {
      category: 'PHILIPPINE CULTURAL ICONS',
      difficulty: 4, // Purple (Tricky)
      items: ['JEEPNEY', 'BARONG', 'JOLLIBEE', 'TINIKLING'],
      explanation: 'Cultural emblems: vibrant street transport, embroidered formal shirt, beloved fast-food bee, and bamboo pole folk dance.',
    },
  ],
};
