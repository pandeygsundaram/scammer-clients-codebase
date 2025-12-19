'use client';

import { Play, Heart, Share2, Badge } from 'lucide-react';


interface HeroSectionProps {
  onEventSelect: (event: any) => void;
}

export default function HeroSection() {
  const featuredEvent = {
    title: 'Championship Finals 2024',
    venue: 'Madison Square Arena',
    price: 2850,
    date: 'Dec 25, 2024',
    category: 'Gaming Event'
  };

  return (
    <div className="relative bg-linear-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden h-96">
      <img
        src="https://images.pexels.com/photos/2263436/pexels-photo-2263436.jpeg"
        alt="Featured Event"
        className="absolute inset-0 w-full h-full object-cover opacity-60"
      />

      <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent"></div>

      <div className="relative h-full flex flex-col justify-between p-8">
        <div className="flex items-start justify-between">
          <div className="space-y-2">
            {/* <Badge className="bg-red-500 hover:bg-red-600">Live Now</Badge>
            <div className="flex gap-2">
              <Badge  className="bg-white/10 text-white border-white/20">
                Gaming
              </Badge>
              <Badge  className="bg-white/10 text-white border-white/20">
                Tournament
              </Badge>
            </div> */}
          </div>

          <div className="flex gap-2">
            <button className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
              <Heart className="w-5 h-5 text-white" />
            </button>
            <button className="w-10 h-10 bg-white/10 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white/20 transition-colors">
              <Share2 className="w-5 h-5 text-white" />
            </button>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <h1 className="text-4xl font-bold text-white mb-2">
              Championship Finals 2024
            </h1>
            <p className="text-gray-300 text-lg">
              Experience the ultimate gaming championship at Madison Square Arena
            </p>
          </div>

          <div className="flex items-center gap-4">
            <button
            
              className="bg-blue-600 hover:bg-blue-700"
            //   onClick={() => onEventSelect(featuredEvent)}
            >
              <Play className="w-5 h-5 mr-2" />
              View Details
            </button>
            <button className="bg-white/10 text-white border-white/20 hover:bg-white/20">
              Watch Trailer
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
