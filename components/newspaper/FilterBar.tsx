'use client';

import { SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

export function FilterBar() {
  const [location, setLocation] = useState('all');
  const [language, setLanguage] = useState('all');
  const [format, setFormat] = useState('all');
  const [sortBy, setSortBy] = useState('popular');

  return (
    <div className="flex gap-3 flex-wrap sm:flex-nowrap">
      <select
        value={location}
        onChange={(e) => setLocation(e.target.value)}
        className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
      >
        <option value="all">All Location</option>
        <option value="mumbai">Mumbai</option>
        <option value="delhi">Delhi</option>
        <option value="bangalore">Bangalore</option>
        <option value="kolkata">Kolkata</option>
        <option value="chennai">Chennai</option>
      </select>

      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
      >
        <option value="all">All Language</option>
        <option value="english">English</option>
        <option value="hindi">Hindi</option>
        <option value="tamil">Tamil</option>
        <option value="telugu">Telugu</option>
        <option value="bengali">Bengali</option>
      </select>

      <select
        value={format}
        onChange={(e) => setFormat(e.target.value)}
        className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
      >
        <option value="all">All Format</option>
        <option value="half">Half Page</option>
        <option value="full">Full Page</option>
        <option value="quarter">Quarter Page</option>
        <option value="jacket">Jacket Ads</option>
      </select>

      <select
        value={sortBy}
        onChange={(e) => setSortBy(e.target.value)}
        className="px-4 py-2.5 border border-gray-300 rounded-lg bg-white text-sm font-medium text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent cursor-pointer"
      >
        <option value="popular">Popular</option>
        <option value="price-low">Price: Low to High</option>
        <option value="price-high">Price: High to Low</option>
        <option value="readership">Readership</option>
      </select>
    </div>
  );
}
