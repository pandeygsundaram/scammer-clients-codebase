// lib/data/mockRadioData.ts

export interface RadioStation {
  id: string;
  name: string;
  type: string;
  city: string;
  reach: string;
  frequency: string;
  language: string;
  slot: string;
  price: number;
  priceLabel: string;
  isNegotiable?: boolean;
  imageUrl?: string;
  tags?: string[];
  description?: string;
  listeners?: string;
  rating?: string;
  demographics?: string;
  peakTime?: string;
}

export const MOCK_RADIO_STATIONS: RadioStation[] = [
  {
    id: '1',
    name: 'Radio City 91.1 FM',
    type: 'FM Radio',
    city: 'Mumbai',
    reach: '7.5M+',
    frequency: '91.1 FM',
    language: 'Hindi',
    slot: 'Morning Drive',
    price: 15000,
    priceLabel: 'per 10s spot',
    isNegotiable: false,
    imageUrl: 'https://images.unsplash.com/photo-1478737270239-2f02b77fc618?w=800&q=80',
    tags: ['Popular', 'High Reach'],
    description: 'Leading FM station in Mumbai with peak morning reach',
    listeners: '2.5',
    rating: '4.5',
    demographics: 'Age 22-40',
    peakTime: '7:30-9:30 AM',
  },
  {
    id: '2',
    name: 'Red FM 93.5',
    type: 'FM Radio',
    city: 'Delhi',
    reach: '6.2M+',
    frequency: '93.5 FM',
    language: 'Hindi',
    slot: 'Evening Prime',
    price: 18000,
    priceLabel: 'per 10s spot',
    imageUrl: 'https://images.unsplash.com/photo-1487180144351-b8472da7d491?w=800&q=80',
    tags: ['Prime Time', 'Youth'],
    description: 'Popular among youth audience in NCR region',
    listeners: '2.1',
    rating: '4.3',
    demographics: 'Age 18-35',
    peakTime: '6:00-9:00 PM',
  },
  {
    id: '3',
    name: 'Fever 104 FM',
    type: 'FM Radio',
    city: 'Bangalore',
    reach: '5.8M+',
    frequency: '104 FM',
    language: 'English',
    slot: 'Afternoon Show',
    price: 12000,
    priceLabel: 'per 10s spot',
    isNegotiable: true,
    imageUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=800&q=80',
    tags: ['English', 'Tech Audience'],
    description: 'Premier English FM station targeting tech professionals',
    listeners: '1.8',
    rating: '4.6',
    demographics: 'Age 25-45',
    peakTime: '2:00-4:00 PM',
  },
  {
    id: '4',
    name: 'Mirchi 98.3 FM',
    type: 'FM Radio',
    city: 'Mumbai',
    reach: '8.1M+',
    frequency: '98.3 FM',
    language: 'Hindi',
    slot: 'Morning Drive',
    price: 20000,
    priceLabel: 'per 10s spot',
    imageUrl: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?w=800&q=80',
    tags: ['Popular', 'High Reach'],
    description: 'Most listened FM station in Mumbai metro',
    listeners: '3.2',
    rating: '4.7',
    demographics: 'Age 20-45',
    peakTime: '7:00-10:00 AM',
  },
  {
    id: '5',
    name: 'Big FM 92.7',
    type: 'FM Radio',
    city: 'Pune',
    reach: '4.5M+',
    frequency: '92.7 FM',
    language: 'Marathi/Hindi',
    slot: 'Evening Rush',
    price: 14000,
    priceLabel: 'per 10s spot',
    imageUrl: 'https://images.unsplash.com/photo-1611532736579-6b16e2b50449?w=800&q=80',
    tags: ['Bilingual', 'Local Connect'],
    description: 'Strong local connect with Marathi and Hindi programming',
    listeners: '1.5',
    rating: '4.4',
    demographics: 'Age 25-50',
    peakTime: '5:00-8:00 PM',
  },
  {
    id: '6',
    name: 'Club FM 91.9',
    type: 'FM Radio',
    city: 'Chennai',
    reach: '5.2M+',
    frequency: '91.9 FM',
    language: 'Tamil',
    slot: 'Morning Special',
    price: 13000,
    priceLabel: 'per 10s spot',
    imageUrl: 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?w=800&q=80',
    tags: ['Regional', 'Popular'],
    description: 'Leading Tamil FM station in Chennai',
    listeners: '1.9',
    rating: '4.5',
    demographics: 'Age 22-45',
    peakTime: '6:30-9:30 AM',
  },
  {
    id: '7',
    name: 'Radio One 94.3',
    type: 'FM Radio',
    city: 'Bangalore',
    reach: '6.8M+',
    frequency: '94.3 FM',
    language: 'English/Kannada',
    slot: 'Drive Time',
    price: 16000,
    priceLabel: 'per 10s spot',
    imageUrl: 'https://images.unsplash.com/photo-1589903308904-1010c2294adc?w=800&q=80',
    tags: ['Popular', 'Bilingual'],
    description: 'Mix of English and Kannada content for diverse audience',
    listeners: '2.3',
    rating: '4.4',
    demographics: 'Age 20-40',
    peakTime: '8:00-10:00 AM',
  },
  {
    id: '8',
    name: 'Ishq FM 104.8',
    type: 'FM Radio',
    city: 'Delhi',
    reach: '5.5M+',
    frequency: '104.8 FM',
    language: 'Hindi',
    slot: 'Romantic Evening',
    price: 11000,
    priceLabel: 'per 10s spot',
    isNegotiable: true,
    imageUrl: 'https://images.unsplash.com/photo-1555421689-d68471e189f2?w=800&q=80',
    tags: ['Romantic', 'Evening'],
    description: 'Romantic songs and shows targeting couples',
    listeners: '1.7',
    rating: '4.2',
    demographics: 'Age 25-40',
    peakTime: '7:00-10:00 PM',
  },
];

// Helper function to filter stations
export function filterRadioStations(
  stations: RadioStation[],
  filters: {
    search?: string;
    city?: string;
    language?: string;
    slot?: string;
    sortBy?: string;
  }
): RadioStation[] {
  let filtered = [...stations];

  // Search filter
  if (filters.search) {
    const query = filters.search.toLowerCase();
    filtered = filtered.filter(
      (station) =>
        station.name.toLowerCase().includes(query) ||
        station.description?.toLowerCase().includes(query) ||
        station.city.toLowerCase().includes(query) ||
        station.language.toLowerCase().includes(query)
    );
  }

  // City filter
  if (filters.city && filters.city !== 'All City') {
    filtered = filtered.filter((station) =>
      station.city.toLowerCase().includes(filters.city!.toLowerCase())
    );
  }

  // Language filter
  if (filters.language && filters.language !== 'All Language') {
    filtered = filtered.filter((station) =>
      station.language.toLowerCase().includes(filters.language!.toLowerCase())
    );
  }

  // Slot filter
  if (filters.slot && filters.slot !== 'All Slot Type') {
    filtered = filtered.filter((station) =>
      station.slot.toLowerCase().includes(filters.slot!.toLowerCase())
    );
  }

  // Sort
  switch (filters.sortBy) {
    case 'Price: High to Low':
      filtered.sort((a, b) => b.price - a.price);
      break;
    case 'Price: Low to High':
      filtered.sort((a, b) => a.price - b.price);
      break;
    case 'Highest Reach':
      filtered.sort((a, b) => {
        const reachA = parseFloat(a.reach.replace(/[^\d.]/g, ''));
        const reachB = parseFloat(b.reach.replace(/[^\d.]/g, ''));
        return reachB - reachA;
      });
      break;
    default:
      // Popular - keep original order
      break;
  }

  return filtered;
}