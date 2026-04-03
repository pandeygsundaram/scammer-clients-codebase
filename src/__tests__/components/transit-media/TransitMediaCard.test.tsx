// __tests__/components/transit-media/TransitMediaCard.test.tsx

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { TransitMediaCard } from '@/components/transit-media/TransitMediaCard';
import type { TransitMediaVehicle } from '@/components/transit-media/TransitMediaCard';

describe('TransitMediaCard Component', () => {
  // Mock vehicle data
  const mockVehicle: TransitMediaVehicle = {
    id: '1',
    type: 'autorickshaw',
    name: 'Premium Auto Rickshaw Branding',
    branding_type: 'Backlit 4-Side',
    location: 'Mumbai, Maharashtra',
    city: 'Mumbai',
    state: 'Maharashtra',
    min_units: 50,
    price_per_unit: 2.5,
    original_price: 5625,
    discount_percentage: 15,
    rating: 4.8,
    total_reviews: 124,
    verified: true,
    provider: 'Transit Media',
    provider_type: 'Transit Media',
    image: 'https://example.com/image.jpg',
    availability: 150,
  };

  // Mock event handlers
  const mockHandlers = {
    onViewDetails: vi.fn(),
    onBookNow: vi.fn(),
  };

  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('Rendering', () => {
    it('should render vehicle name correctly', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText('Premium Auto Rickshaw Branding')).toBeInTheDocument();
    });

    it('should render vehicle location', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText(/Mumbai, Maharashtra/i)).toBeInTheDocument();
    });

    it('should render vehicle type badge', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText(/autorickshaw/i)).toBeInTheDocument();
    });

    it('should render provider name', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText('Transit Media')).toBeInTheDocument();
    });

    it('should render rating', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText('4.8')).toBeInTheDocument();
    });

    it('should render review count', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText('(124)')).toBeInTheDocument();
    });
  });

  describe('Pricing Display', () => {
    it('should display discounted price', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      const discountedPrice = mockVehicle.original_price! * (1 - mockVehicle.discount_percentage! / 100);
      expect(screen.getByText(`₹${Math.round(discountedPrice).toLocaleString('en-IN')}`)).toBeInTheDocument();
    });

    it('should display original price with strikethrough', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText(`₹${mockVehicle.original_price!.toLocaleString('en-IN')}`)).toBeInTheDocument();
    });

    it('should display discount badge', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getAllByText('15% off')).toHaveLength(2); // Badge and text
    });

    it('should display minimum units', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText(/Min: 50 units/i)).toBeInTheDocument();
    });

    it('should not display discount badge when no discount', () => {
      const vehicleWithoutDiscount = { ...mockVehicle, discount_percentage: 0 };
      render(<TransitMediaCard vehicle={vehicleWithoutDiscount} {...mockHandlers} />);
      
      expect(screen.queryByText('0% off')).not.toBeInTheDocument();
    });
  });

  describe('Verified Badge', () => {
    it('should show verified badge when vehicle is verified', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(screen.getByText('Verified')).toBeInTheDocument();
    });

    it('should not show verified badge when vehicle is not verified', () => {
      const unverifiedVehicle = { ...mockVehicle, verified: false };
      render(<TransitMediaCard vehicle={unverifiedVehicle} {...mockHandlers} />);
      
      expect(screen.queryByText('Verified')).not.toBeInTheDocument();
    });
  });

  describe('Button Interactions', () => {
    it('should call onViewDetails when View Details button is clicked', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      const viewDetailsButton = screen.getByText('View Details');
      fireEvent.click(viewDetailsButton);
      
      expect(mockHandlers.onViewDetails).toHaveBeenCalledWith(mockVehicle);
      expect(mockHandlers.onViewDetails).toHaveBeenCalledTimes(1);
    });

    it('should call onBookNow when Book Now button is clicked', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      const bookNowButton = screen.getByText('Book Now');
      fireEvent.click(bookNowButton);
      
      expect(mockHandlers.onBookNow).toHaveBeenCalledWith(mockVehicle);
      expect(mockHandlers.onBookNow).toHaveBeenCalledTimes(1);
    });

    it('should not call handlers when buttons are not clicked', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      expect(mockHandlers.onViewDetails).not.toHaveBeenCalled();
      expect(mockHandlers.onBookNow).not.toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle missing optional fields gracefully', () => {
      const minimalVehicle: TransitMediaVehicle = {
        ...mockVehicle,
        original_price: undefined,
        discount_percentage: undefined,
      };

      render(<TransitMediaCard vehicle={minimalVehicle} {...mockHandlers} />);
      
      expect(screen.getByText(minimalVehicle.name)).toBeInTheDocument();
    });

    it('should display placeholder image when image URL is missing', () => {
      const vehicleWithoutImage = { ...mockVehicle, image: '' };
      render(<TransitMediaCard vehicle={vehicleWithoutImage} {...mockHandlers} />);
      
      // Image component should still render (Next.js Image handles this)
      expect(screen.getByAltText(vehicleWithoutImage.name)).toBeInTheDocument();
    });

    it('should handle long vehicle names', () => {
      const longNameVehicle = {
        ...mockVehicle,
        name: 'Very Long Premium Auto Rickshaw Branding with Extended Features and Special Options',
      };

      render(<TransitMediaCard vehicle={longNameVehicle} {...mockHandlers} />);
      
      expect(screen.getByText(longNameVehicle.name)).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have clickable buttons', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      const viewDetailsButton = screen.getByRole('button', { name: /view details/i });
      const bookNowButton = screen.getByRole('button', { name: /book now/i });
      
      expect(viewDetailsButton).toBeInTheDocument();
      expect(bookNowButton).toBeInTheDocument();
    });

    it('should have alt text for image', () => {
      render(<TransitMediaCard vehicle={mockVehicle} {...mockHandlers} />);
      
      const image = screen.getByAltText(mockVehicle.name);
      expect(image).toBeInTheDocument();
    });
  });
});
