"use client";

import React, { useState } from "react";
import { Search, Filter, SlidersHorizontal, MapPin, Star } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { ImageWithFallback } from "./ImageWithFallback";
import { Card, CardContent, CardFooter } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface MarketplaceProps {
  onProductClick: (id: string) => void;
}

const CATEGORIES = [
  { id: "all", label: "All" },
  { id: "studio", label: "Studio" },
  { id: "equipment", label: "Equipment" },
  { id: "production-vehicle", label: "Production Vehicle" },
  { id: "location", label: "Location" },
  { id: "costume", label: "Costume" },
  { id: "props", label: "Props" },
];

// Mock Data based on user requirements
const LISTINGS = [
  {
    id: "studio-1",
    title: "Skyline VFX Studio",
    category: "studio",
    subType: "VFX",
    description:
      "Specializing in CGI, 3D Animation, and Virtual Production with LED Volume.",
    image:
      "https://images.unsplash.com/photo-1535016120720-40c6874c3b13?auto=format&fit=crop&q=80&w=2000",
    rating: 4.9,
    reviews: 128,
    location: "Los Angeles, CA",
    priceStart: "$150/hr",
  },
  {
    id: "studio-2",
    title: "Sonic Sphere Recording",
    category: "studio",
    subType: "Recording",
    description: "Dolby Atmos certified 7.1.4 mixing room with Neve console.",
    image:
      "https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?auto=format&fit=crop&q=80&w=2000",
    rating: 5.0,
    reviews: 84,
    location: "New York, NY",
    priceStart: "$200/hr",
  },
  {
    id: "equip-1",
    title: "ARRI Alexa 35 Production Kit",
    category: "equipment",
    subType: "Camera",
    description: "Full production kit with Master Primes and wireless video.",
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&q=80&w=2000",
    rating: 4.8,
    reviews: 42,
    location: "Rental House A",
    priceStart: "$1200/day",
  },
  {
    id: "studio-3",
    title: "Pixel Perfect Color DI",
    category: "studio",
    subType: "DI / Colorist",
    description: "HDR Mastering suite with DaVinci Resolve Advanced Panel.",
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?auto=format&fit=crop&q=80&w=2000",
    rating: 4.7,
    reviews: 56,
    location: "Burbank, CA",
    priceStart: "$175/hr",
  },
];

export function Marketplace({ onProductClick }: MarketplaceProps) {
  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const filteredListings = LISTINGS.filter((item) => {
    const matchCategory =
      activeCategory === "all" || item.category === activeCategory;
    const matchSearch =
      item.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchSearch;
  });

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            Production Rentals
          </h1>
          <p className="text-muted-foreground mt-1">
            Find and book premium studios, equipment, and crew for your next
            production.
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 md:w-80">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search for studios, cameras..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon">
            <Filter className="h-4 w-4" />
          </Button>
        </div>
      </div>

      <Tabs
        value={activeCategory}
        onValueChange={setActiveCategory}
        className="space-y-6"
      >
        <TabsList className="flex flex-wrap h-auto justify-start gap-2 bg-transparent p-0">
          {CATEGORIES.map((cat) => (
            <TabsTrigger
              key={cat.id}
              value={cat.id}
              className="data-[state=active]:bg-primary data-[state=active]:text-primary-foreground border bg-card px-4 py-2 rounded-full"
            >
              {cat.label}
            </TabsTrigger>
          ))}
        </TabsList>

        <TabsContent value={activeCategory} className="mt-0">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredListings.map((listing) => (
              <Card
                key={listing.id}
                className="group cursor-pointer overflow-hidden hover:shadow-lg transition-shadow border-muted/60"
                onClick={() => onProductClick(listing.id)}
              >
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <ImageWithFallback
                    src={listing.image}
                    alt={listing.title}
                    className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-500"
                  />
                  <Badge className="absolute top-3 right-3 bg-background/80 text-foreground backdrop-blur-sm hover:bg-background/90">
                    {listing.subType}
                  </Badge>
                </div>

                <CardContent className="p-4 space-y-3">
                  <div className="flex justify-between items-start">
                    <h3 className="font-semibold text-lg leading-tight group-hover:text-primary transition-colors">
                      {listing.title}
                    </h3>
                  </div>

                  <p className="text-sm text-muted-foreground line-clamp-2">
                    {listing.description}
                  </p>

                  <div className="flex items-center text-xs text-muted-foreground gap-1">
                    <MapPin className="h-3 w-3" />
                    {listing.location}
                  </div>
                </CardContent>

                <CardFooter className="p-4 pt-0 flex items-center justify-between border-t bg-muted/5 mt-auto">
                  <div className="flex items-center gap-1">
                    <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                    <span className="text-sm font-medium">
                      {listing.rating}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      ({listing.reviews})
                    </span>
                  </div>
                  <div className="font-bold text-primary">
                    {listing.priceStart}
                  </div>
                </CardFooter>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}
