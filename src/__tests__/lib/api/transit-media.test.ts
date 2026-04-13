/* eslint-disable @typescript-eslint/ban-ts-comment */
// @ts-nocheck
// __tests__/lib/api/transit-media.test.ts

import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import {
  getTransitMediaListing,
  getTransitMediaDetails,
  convertApiVehicleToFrontend,
  type TransitMediaCategory,
  type TransitMediaDetailsResponse,
  type TransitMediaVehicleListItem,
} from '@/lib/api/transit-media';
import * as config from '@/lib/api/config';

// Mock the config module
vi.mock('@/lib/api/config', () => ({
  API_BASE_URL: 'https://test-api.example.com',
  getAuthToken: vi.fn(),
  apiRequest: vi.fn(),
}));

describe('Transit Media API', () => {
  const mockToken = 'mock-jwt-token-12345';
  
  beforeEach(() => {
    // Reset all mocks before each test
    vi.clearAllMocks();
    global.fetch = vi.fn();
    
    // Mock getAuthToken to return a valid token
    vi.mocked(config.getAuthToken).mockReturnValue(mockToken);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  // ============================================
  // getTransitMediaListing Tests
  // ============================================

  describe('getTransitMediaListing', () => {
    const mockListingData: TransitMediaCategory[] = [
      {
        transit_mode: 'Auto Rickshaw',
        transit_mode_id: 'f9e4d311-3a24-46d1-8f42-4c4d13e748f4',
        results_count: 2,
        results: [
          {
            id: '8daa0381-2f0f-4747-8a43-59a131d001a6',
            name: 'Test Auto',
            transit_mode: 'Auto Rickshaw',
            area: 'Bandra',
            city: 'Bengaluru',
            state: 'Karnataka',
            media: {
              id: '35daf73a-8e90-4349-8925-216207149366',
              name: 'Test Agency',
              tagline: 'This is Testing',
              description: 'The Agency details are pending',
              city: [
                {
                  id: '45587a7c-5440-4034-9639-cf3c0b873fa7',
                  name: 'Bengaluru',
                },
              ],
            },
            images: [
              {
                id: 'd32efb2a-665e-41ec-8ed3-48a06f309490',
                image: 'https://example.com/image.png',
              },
            ],
          },
        ],
      },
    ];

    it('should fetch transit media listing successfully', async () => {
      // Mock successful API response
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockListingData,
      } as unknown as Response);

      const result = await getTransitMediaListing();

      expect(result).toEqual(mockListingData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/transit-mode/producer/transit-listing/'),
        expect.objectContaining({
          method: 'GET',
          headers: expect.objectContaining({
            Authorization: `Bearer ${mockToken}`,
          }),
        })
      );
    });

    it('should handle response with data wrapper', async () => {
      // Mock API response wrapped in data object
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => ({ data: mockListingData }),
      } as unknown as Response);

      const result = await getTransitMediaListing();

      expect(result).toEqual(mockListingData);
    });

    it('should handle empty results', async () => {
      // Mock empty API response
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => [],
      } as unknown as Response);

      const result = await getTransitMediaListing();

      expect(result).toEqual([]);
      expect(result).toHaveLength(0);
    });

    it('should throw error when not authenticated', async () => {
      // Mock no token
      vi.mocked(config.getAuthToken).mockReturnValueOnce(null);

      await expect(getTransitMediaListing()).rejects.toThrow(
        'Authentication required. Please login.'
      );
    });

    it('should throw error on 401 Unauthorized', async () => {
      // Mock 401 response
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: false,
        status: 401,
        statusText: 'Unauthorized',
        text: async () => 'Unauthorized',
      } as unknown as Response);

      await expect(getTransitMediaListing()).rejects.toThrow(
        'Session expired. Please login again.'
      );
    });

    it('should throw error on network failure', async () => {
      // Mock network error
      vi.mocked(global.fetch).mockRejectedValueOnce(
        new Error('Network request failed')
      );

      await expect(getTransitMediaListing()).rejects.toThrow(
        'Network request failed'
      );
    });

    it('should handle malformed JSON response', async () => {
      // Mock malformed JSON
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => {
          throw new Error('Invalid JSON');
        },
      } as unknown as Response);

      await expect(getTransitMediaListing()).rejects.toThrow('Invalid JSON');
    });
  });

  // ============================================
  // getTransitMediaDetails Tests
  // ============================================

  describe('getTransitMediaDetails', () => {
    const mockDetailsData: TransitMediaDetailsResponse = {
      status_code: 200,
      status: true,
      message: 'Success',
      data: {
        ad_details: {
          id: '8daa0381-2f0f-4747-8a43-59a131d001a6',
          name: 'Test Auto',
          area: 'Bandra',
          city: '45587a7c-5440-4034-9639-cf3c0b873fa7',
          state: '46a521c7-1a51-4ac0-b34c-59debd8564f4',
          ad_format: [],
          ad_format_selected: {
            id: '558589c2-b4ef-4aaa-99a3-7d623a0853ee',
            vehicle_detail: '8daa0381-2f0f-4747-8a43-59a131d001a6',
            name: 'Auto Hood Back panel',
            description: 'Test description',
            material_specification: 'Test material',
            cost_per_day: '1500.00',
            installation: '1000.00',
            maintenance: '1000.00',
            tax: '18.00',
            images: [],
            discount: {
              vehicle: [],
              days: [],
            },
          },
        },
        sub_total: 3500.0,
        installation: 1000.0,
        taxable_amount: 3150.0,
        gst: 18.0,
        total: 3717.0,
      },
    };

    const validParams = {
      duration: 30,
      no_of_vehicles: 50,
      ad_format: '558589c2-b4ef-4aaa-99a3-7d623a0853ee',
    };

    it('should fetch transit media details successfully', async () => {
      // Mock successful API response
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockDetailsData,
      } as unknown as Response);

      const result = await getTransitMediaDetails(
        '8daa0381-2f0f-4747-8a43-59a131d001a6',
        validParams
      );

      expect(result).toEqual(mockDetailsData);
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('duration=30'),
        expect.any(Object)
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('no_of_vehicles=50'),
        expect.any(Object)
      );
      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('ad_format=558589c2'),
        expect.any(Object)
      );
    });

    it('should throw error when vehicle ID is missing', async () => {
      await expect(
        getTransitMediaDetails('', validParams)
      ).rejects.toThrow('Vehicle ID is required');
    });

    it('should throw error when ad_format is missing', async () => {
      const invalidParams = { ...validParams, ad_format: '' };

      await expect(
        getTransitMediaDetails('8daa0381', invalidParams)
      ).rejects.toThrow('Ad format is required');
    });

    it('should throw error when duration is invalid', async () => {
      const invalidParams = { ...validParams, duration: 0 };

      await expect(
        getTransitMediaDetails('8daa0381', invalidParams)
      ).rejects.toThrow('Duration must be at least 1 day');
    });

    it('should throw error when no_of_vehicles is invalid', async () => {
      const invalidParams = { ...validParams, no_of_vehicles: 0 };

      await expect(
        getTransitMediaDetails('8daa0381', invalidParams)
      ).rejects.toThrow('Number of vehicles must be at least 1');
    });

    it('should throw error on 404 Not Found', async () => {
      // Mock 404 response
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: false,
        status: 404,
        statusText: 'Not Found',
        text: async () => 'Vehicle not found',
      } as unknown as Response);

      await expect(
        getTransitMediaDetails('invalid-id', validParams)
      ).rejects.toThrow('Vehicle not found');
    });

    it('should handle different query parameter formats', async () => {
      // Mock successful response
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockDetailsData,
      } as unknown as Response);

      await getTransitMediaDetails('8daa0381', {
        duration: 1,
        no_of_vehicles: 1,
        ad_format: 'test-format-id',
      });

      expect(global.fetch).toHaveBeenCalledWith(
        expect.stringContaining('duration=1'),
        expect.any(Object)
      );
    });
  });

  // ============================================
  // convertApiVehicleToFrontend Tests
  // ============================================

  describe('convertApiVehicleToFrontend', () => {
    const mockApiVehicle: TransitMediaVehicleListItem = {
      id: '8daa0381-2f0f-4747-8a43-59a131d001a6',
      name: 'Test Auto',
      transit_mode: 'Auto Rickshaw',
      area: 'Bandra',
      city: 'Bengaluru',
      state: 'Karnataka',
      media: {
        id: '35daf73a-8e90-4349-8925-216207149366',
        name: 'Test Agency',
        tagline: 'This is Testing',
        description: 'Test description',
        city: [
          {
            id: '45587a7c-5440-4034-9639-cf3c0b873fa7',
            name: 'Bengaluru',
          },
        ],
      },
      images: [
        {
          id: 'd32efb2a-665e-41ec-8ed3-48a06f309490',
          image: 'https://example.com/image.png',
        },
      ],
    };

    it('should convert API vehicle to frontend format', () => {
      const result = convertApiVehicleToFrontend(
        mockApiVehicle,
        'Auto Rickshaw'
      );

      expect(result).toMatchObject({
        id: '8daa0381-2f0f-4747-8a43-59a131d001a6',
        name: 'Test Auto',
        type: 'autorickshaw',
        city: 'Bengaluru',
        state: 'Karnataka',
        provider: 'Test Agency',
        verified: true,
      });
      expect(result.location).toContain('Bandra');
      expect(result.location).toContain('Bengaluru');
      expect(result.location).toContain('Karnataka');
    });

    it('should handle missing images with placeholder', () => {
      const vehicleWithoutImages = {
        ...mockApiVehicle,
        images: [],
      };

      const result = convertApiVehicleToFrontend(
        vehicleWithoutImages,
        'Auto Rickshaw'
      );

      expect(result.image).toBe('/placeholder-vehicle.png');
    });

    it('should convert transit mode with multiple words', () => {
      const result = convertApiVehicleToFrontend(
        mockApiVehicle,
        'Mobile Van'
      );

      expect(result.type).toBe('mobile-van');
    });

    it('should set default values for missing fields', () => {
      const result = convertApiVehicleToFrontend(
        mockApiVehicle,
        'Auto Rickshaw'
      );

      expect(result.min_units).toBe(50);
      expect(result.price_per_unit).toBe(2.5);
      expect(result.rating).toBeGreaterThan(0);
      expect(result.total_reviews).toBeGreaterThan(0);
      expect(result.availability).toBeGreaterThan(0);
    });
  });

  // ============================================
  // Integration Tests
  // ============================================

  describe('Integration Tests', () => {
    it('should handle complete workflow: listing -> details', async () => {
      const mockListingData: TransitMediaCategory[] = [
        {
          transit_mode: 'Auto Rickshaw',
          transit_mode_id: 'mode-123',
          results_count: 1,
          results: [
            {
              id: 'vehicle-123',
              name: 'Test Vehicle',
              transit_mode: 'Auto Rickshaw',
              area: 'Test Area',
              city: 'Test City',
              state: 'Test State',
              media: {
                id: 'agency-123',
                name: 'Test Agency',
                city: [],
              },
              images: [],
            },
          ],
        },
      ];

      const mockDetailsData: TransitMediaDetailsResponse = {
        status_code: 200,
        status: true,
        message: 'Success',
        data: {
          ad_details: {
            id: 'vehicle-123',
            name: 'Test Vehicle',
            area: 'Test Area',
            city: 'city-id',
            state: 'state-id',
            ad_format: [],
            ad_format_selected: {
              id: 'format-123',
              vehicle_detail: 'vehicle-123',
              name: 'Test Format',
              description: 'Test Description',
              cost_per_day: '1000.00',
              installation: '500.00',
              tax: '18.00',
              images: [],
              discount: { vehicle: [], days: [] },
            },
          },
          sub_total: 1500,
          installation: 500,
          taxable_amount: 1350,
          gst: 18,
          total: 1593,
        },
      };

      // Mock listing call
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockListingData,
      } as unknown as Response);

      // Mock details call
      vi.mocked(global.fetch).mockResolvedValueOnce({
        ok: true,
        status: 200,
        json: async () => mockDetailsData,
      } as unknown as Response);

      // Get listing
      const listing = await getTransitMediaListing();
      expect(listing).toHaveLength(1);
      expect(listing[0].results).toHaveLength(1);

      // Get details for first vehicle
      const vehicleId = listing[0].results[0].id;
      const details = await getTransitMediaDetails(vehicleId, {
        duration: 30,
        no_of_vehicles: 10,
        ad_format: 'format-123',
      });

      expect(details.data.ad_details.id).toBe(vehicleId);
      expect(details.data.total).toBeGreaterThan(0);
    });
  });
});
