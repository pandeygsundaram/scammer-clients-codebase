// components/workspace/hoardings/CreateBillboardDrawer.tsx
// Full API integration + dynamic Step 2 per media type

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Check, ChevronRight, Save, ChevronDown, Loader2, Upload, Trash2, Plus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { hoardingAPI, HoardingFieldOption } from '@/lib/api/hoarding';
import { toast } from 'react-hot-toast';
// FONT_DISABLED import {Poppins} from 'next/font/google';

interface CreateBillboardDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  editBillboardId?: string | null;
}
const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300','400','500','600','700'],
});

const STEPS = [
  { id: 1, title: 'Basic', subtitle: 'Information' },
  { id: 2, title: 'Specifications', subtitle: '& Media' },
  { id: 3, title: 'Location', subtitle: 'Details' },
  { id: 4, title: 'Pricing &', subtitle: 'Availability' },
  { id: 5, title: 'Photos &', subtitle: 'AR View' },
  { id: 6, title: 'Review &', subtitle: 'Publish' },
];

// Media type code to API payload key
const MEDIA_PAYLOAD_KEY: Record<string, string> = {
  hoarding: 'hoarding_details', gantry: 'hoarding_details', unipole: 'hoarding_details',
  skysign: 'hoarding_details', pylon: 'hoarding_details', wall_mounted: 'hoarding_details',
  bus_shelter: 'hoarding_bus_shelter', digital_bus_shelter: 'hoarding_digital_bus_shelter',
  digital_ooh: 'hoarding_digital_ooh', skywalk: 'skywalk_ad_details',
  pole_kiosk: 'pole_kisk_details', metro_pillar: 'metro_pillar_details',
  metro_station: 'metro_station_details', railway_station: 'railway_station_details',
};

function getMediaTypeCode(mediaTypes: HoardingFieldOption[], selectedId: string): string {
  const mt = mediaTypes.find(m => m.id === selectedId);
  if (!mt) return 'hoarding';
  const n = (mt.code || mt.name || '').toLowerCase().replace(/[\s\-]+/g, '_');
  if (n.includes('metro_station') || n.includes('metro station')) return 'metro_station';
  if (n.includes('railway_station') || n.includes('railway station')) return 'railway_station';
  if (n.includes('digital_bus') || n.includes('digital bus')) return 'digital_bus_shelter';
  if (n.includes('bus_shelter') || n.includes('bus shelter')) return 'bus_shelter';
  if (n.includes('digital_ooh') || n.includes('digital ooh') || n.includes('dooh')) return 'digital_ooh';
  if (n.includes('skywalk') || n.includes('sky_walk')) return 'skywalk';
  if (n.includes('pole') || n.includes('kiosk')) return 'pole_kiosk';
  if (n.includes('metro_pillar') || n.includes('metro pillar')) return 'metro_pillar';
  if (n.includes('gantry')) return 'gantry';
  if (n.includes('unipole')) return 'unipole';
  if (n.includes('skysign') || n.includes('sky_sign')) return 'skysign';
  if (n.includes('pylon')) return 'pylon';
  if (n.includes('wall')) return 'wall_mounted';
  return 'hoarding';
}

export function CreateBillboardDrawer({ isOpen, onClose, editBillboardId }: CreateBillboardDrawerProps) {
  const [currentStep, setCurrentStep] = useState(1);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [billboardId, setBillboardId] = useState<string | null>(editBillboardId || null);
  const [completedSteps, setCompletedSteps] = useState<number[]>([]);

  // Field options
  const [categories, setCategories] = useState<HoardingFieldOption[]>([]);
  const [specialFeaturesList, setSpecialFeaturesList] = useState<HoardingFieldOption[]>([]);
  const [mediaTypes, setMediaTypes] = useState<HoardingFieldOption[]>([]);
  const [materials, setMaterials] = useState<HoardingFieldOption[]>([]);
  const [frameTypes, setFrameTypes] = useState<HoardingFieldOption[]>([]);
  const [areaTypes, setAreaTypes] = useState<HoardingFieldOption[]>([]);
  const [cities, setCities] = useState<HoardingFieldOption[]>([]);
  const [states, setStates] = useState<HoardingFieldOption[]>([]);
  const [shelterTypes, setShelterTypes] = useState<HoardingFieldOption[]>([]);
  const [metroAdFormats, setMetroAdFormats] = useState<HoardingFieldOption[]>([]);
  const [railwayAdFormats, setRailwayAdFormats] = useState<HoardingFieldOption[]>([]);

  // Form state
  const [formData, setFormData] = useState({
    // Step 1
    billboardId: 'BB-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
    name: '', description: '',
    ownershipType: 'company_owned' as string,
    primaryUse: [] as string[], specialFeatures: [] as string[],
    status: 'available' as string, availableFrom: '',
    // Step 2 common
    width: 40, height: 20, mediaType: '', mediaTypeName: '', mediaTypeCode: 'hoarding',
    materialType: '', frameType: '',
    // hoarding_details
    litType: 'non_lit', numberOfLights: 0, lightType: '', lightSource: '', colorTemperature: '',
    resolution: '', pixelPitch: 0,
    heightFromGround: '25', viewingDistance: '200', viewingAngle: '90_one_side',
    // bus_shelter
    seatingCapacity: 0, numBusRoutes: 0, shelterType: '',
    numPanels: 'single_panel', panelOrientation: 'vertical', illuminationType: 'backlit_panel',
    // digital_bus_shelter extras
    dbsScreenType: 'led_screen', dbsResolution: 'hd', dbsBrightness: 0, dbsRefreshRate: 0,
    dbsDisplayDuration: 0, dbsSlotsPerHour: 0, dbsPixelPitch: 0,
    // digital_ooh
    doohScreenType: 'led_screen', doohResolution: 'hd', doohBrightness: 0, doohRefreshRate: 0,
    doohDisplayDuration: 0, doohSlotsPerHour: 0,
    // skywalk
    skywalkPosition: 'above_walkway', walkwayWidth: '', walkwayLength: '', pedestrianFlow: 0,
    // pole_kiosk
    poleHeight: '', kioskSize: 'small', numberOfFace: '2_faces', rotationCapability: 'static',
    // metro_pillar
    mpPlatformArea: 'platfom_area', mpWrapType: 'full_pillar_wrap', mpNumPillars: 1, mpMetroLine: '', mpStationName: '',
    // metro_station
    msStationName: '', msStationLine: '', msPlatformArea: '', msDailyFootfall: 0, msPeakHours: '', msAdFormat: '',
    // railway_station
    rsStationName: '', rsPlatform: '', rsRailwayZone: '', rsDailyFootfall: 0, rsPeakHours: '', rsAdFormat: '',
    // Step 3
    streetAddress1: '', streetAddress2: '', areaLocality: '', landmarkReference: '',
    city: '', state: '', pinCode: '', latitude: '12.9716', longitude: '77.5946',
    areaType: '', vehicleCount: 100000, pedestrianCount: 50000, dailyImpressions: 250000,
    // Step 4
    pricePerDay: 5000,
    pricingTiers: [{ days: 7, discount: 0 }, { days: 15, discount: 3 }, { days: 30, discount: 10 }, { days: 60, discount: 15 }, { days: 90, discount: 20 }] as { days: number; discount: number }[],
    materialCostPerSqFt: 50, installationFee: 15000, installationType: 'standard',
    monthlyMaintenance: 3000, includeMaintenanceInPackage: false,
    minimumBookingDuration: '7', maximumBookingDuration: '365',
    // Step 5
    uploadedPhotos: [] as File[], enableARView: false,
    // Step 6
    visibility: 'private' as 'private' | 'public',
    notifyClients: false, postOnSocialMedia: false, makeFeatured: false,
  });

  const updateField = (field: string, value: any) => setFormData(prev => ({ ...prev, [field]: value }));
  const toggleArrayItem = (field: 'primaryUse' | 'specialFeatures', item: string) => {
    setFormData(prev => ({ ...prev, [field]: prev[field].includes(item) ? prev[field].filter((i: string) => i !== item) : [...prev[field], item] }));
  };

  // Derived calculations
  const totalArea = formData.width * formData.height;
  const printingCost = totalArea * formData.materialCostPerSqFt;
  const tier30 = formData.pricingTiers.find(t => t.days === 30);
  const discount30 = tier30?.discount || 0;
  const baseRental30 = formData.pricePerDay * (1 - discount30 / 100) * 30;
  const maint = formData.includeMaintenanceInPackage ? formData.monthlyMaintenance : 0;
  const subtotal = baseRental30 + printingCost + formData.installationFee + maint;
  const gst = subtotal * 0.18;
  const grandTotal = subtotal + gst;
  const mtCode = formData.mediaTypeCode;

  // ─── Effects ──────────────────────────────────────
  useEffect(() => {
    if (isOpen) {
      if (editBillboardId) {
        // Edit mode: load field options first, then billboard data
        setBillboardId(editBillboardId);
        setCurrentStep(1);
        loadFieldOptionsAndBillboard(editBillboardId);
      } else {
        // Create mode: reset everything, load options
        setBillboardId(null);
        setCurrentStep(1);
        setCompletedSteps([]);
        setFormData(prev => ({
          ...prev,
          billboardId: 'BB-' + Math.random().toString(36).substr(2, 9).toUpperCase(),
          name: '', description: '',
          ownershipType: 'company_owned', primaryUse: [], specialFeatures: [],
          status: 'available', availableFrom: '',
          width: 40, height: 20, mediaType: '', mediaTypeName: '', mediaTypeCode: 'hoarding',
          materialType: '', frameType: '', litType: 'non_lit',
          streetAddress1: '', city: '', state: '', pinCode: '',
          pricePerDay: 5000, uploadedPhotos: [],
        }));
        loadFieldOptions();
      }
    }
  }, [isOpen, editBillboardId]);

  const loadFieldOptionsAndBillboard = async (id: string) => {
    setIsLoading(true);
    try {
      // Load field options first so mediaType code resolution works
      const [cat, feat, media, mat, frame, area, cit, st, shel, maf, raf] = await Promise.all([
        hoardingAPI.getCategories(), hoardingAPI.getSpecialFeatures(), hoardingAPI.getMediaTypes(),
        hoardingAPI.getMaterials(), hoardingAPI.getFrameTypes(), hoardingAPI.getAreaTypes(),
        hoardingAPI.getCities(), hoardingAPI.getStates(),
        hoardingAPI.getShelterTypes().catch(() => []),
        hoardingAPI.getMetroAdFormats().catch(() => []),
        hoardingAPI.getRailwayAdFormats().catch(() => []),
      ]);
      setCategories(cat); setSpecialFeaturesList(feat); setMediaTypes(media);
      setMaterials(mat); setFrameTypes(frame); setAreaTypes(area);
      setCities(cit); setStates(st); setShelterTypes(shel);
      setMetroAdFormats(maf); setRailwayAdFormats(raf);

      // Now load the billboard data (isLoading stays true)
      await loadBillboardData(id);
    } catch {
      toast.error('Failed to load form options');
    } finally {
      setIsLoading(false);
    }
  };

  const loadFieldOptions = async () => {
    setIsLoading(true);
    try {
      const [cat, feat, media, mat, frame, area, cit, st, shel, maf, raf] = await Promise.all([
        hoardingAPI.getCategories(), hoardingAPI.getSpecialFeatures(), hoardingAPI.getMediaTypes(),
        hoardingAPI.getMaterials(), hoardingAPI.getFrameTypes(), hoardingAPI.getAreaTypes(),
        hoardingAPI.getCities(), hoardingAPI.getStates(),
        hoardingAPI.getShelterTypes().catch(() => []),
        hoardingAPI.getMetroAdFormats().catch(() => []),
        hoardingAPI.getRailwayAdFormats().catch(() => []),
      ]);
      setCategories(cat); setSpecialFeaturesList(feat); setMediaTypes(media);
      setMaterials(mat); setFrameTypes(frame); setAreaTypes(area);
      setCities(cit); setStates(st); setShelterTypes(shel);
      setMetroAdFormats(maf); setRailwayAdFormats(raf);
    } catch { toast.error('Failed to load form options'); }
    finally { setIsLoading(false); }
  };

  const loadBillboardData = async (id: string) => {
    try {
      // Load ALL step data in parallel
      const [basicRes, specsRes, locationRes, pricingRes] = await Promise.all([
        hoardingAPI.fetchBasicDetails(id).catch(() => null),
        hoardingAPI.fetchPhysicalSpecs(id).catch(() => null),
        hoardingAPI.fetchLocation(id).catch(() => null),
        hoardingAPI.fetchPricing(id).catch(() => null),
      ]);

      console.log('📦 Edit load - basic:', basicRes);
      console.log('📦 Edit load - specs:', specsRes);
      console.log('📦 Edit load - location:', locationRes);
      console.log('📦 Edit load - pricing:', pricingRes);

      setFormData(prev => {
        const updated = { ...prev };

        // Step 1: Basic details
        const basic = basicRes?.data;
        if (basic) {
          updated.name = basic.name || '';
          updated.billboardId = basic.billbord_unique || prev.billboardId;
          updated.description = basic.description || '';
          updated.ownershipType = basic.ownership_details || 'company_owned';
          updated.primaryUse = basic.category?.map((c: any) => c.id) || [];
          updated.specialFeatures = basic.special_features?.map((f: any) => f.id) || [];
          updated.status = basic.current_status || 'available';
          updated.availableFrom = basic.available_from || '';
        }

        // Step 2: Physical specs
        const specs = specsRes?.data;
        if (specs) {
          updated.width = parseFloat(specs.width) || 40;
          updated.height = parseFloat(specs.height) || 20;
          updated.mediaType = specs.media_type?.id || '';
          updated.mediaTypeName = specs.media_type?.name || '';
          updated.materialType = specs.material_type?.id || '';
          updated.frameType = specs.frame_type?.id || '';

          // Determine media type code from loaded media types or from the name
          if (specs.media_type?.id && mediaTypes.length > 0) {
            updated.mediaTypeCode = getMediaTypeCode(mediaTypes, specs.media_type.id);
          } else if (specs.media_type?.name) {
            const n = specs.media_type.name.toLowerCase().replace(/[\s\-]+/g, '_');
            if (n.includes('metro_station')) updated.mediaTypeCode = 'metro_station';
            else if (n.includes('railway_station')) updated.mediaTypeCode = 'railway_station';
            else if (n.includes('digital_bus')) updated.mediaTypeCode = 'digital_bus_shelter';
            else if (n.includes('bus_shelter')) updated.mediaTypeCode = 'bus_shelter';
            else if (n.includes('digital_ooh') || n.includes('dooh')) updated.mediaTypeCode = 'digital_ooh';
            else if (n.includes('skywalk')) updated.mediaTypeCode = 'skywalk';
            else if (n.includes('pole') || n.includes('kiosk')) updated.mediaTypeCode = 'pole_kiosk';
            else if (n.includes('metro_pillar')) updated.mediaTypeCode = 'metro_pillar';
            else updated.mediaTypeCode = 'hoarding';
          }

          // Load type-specific details from whichever key exists
          const hd = specs.hoarding_details;
          if (hd) {
            updated.litType = hd.lighting_type || 'non_lit';
            updated.heightFromGround = hd.height_from_ground || '25';
            updated.viewingDistance = hd.viewing_distance || '200';
            updated.viewingAngle = hd.viewing_angle || '90_one_side';
            updated.numberOfLights = hd.num_of_lights || 0;
            updated.lightType = hd.light_type || '';
            updated.lightSource = hd.led_source || '';
            updated.colorTemperature = hd.color_temp || '';
            updated.resolution = hd.light_display || '';
            updated.pixelPitch = hd.pixel_pitch || 0;
          }

          const bs = specs.hoarding_bus_shelter;
          if (bs) {
            updated.seatingCapacity = bs.seating_capacity || 0;
            updated.numBusRoutes = bs.num_of_bus_routes || 0;
            updated.shelterType = bs.shelter_type?.id || bs.shelter_type || '';
            updated.numPanels = bs.num_of_panels || 'single_panel';
            updated.panelOrientation = bs.panel_orientation || 'vertical';
            updated.illuminationType = bs.illumination_type || 'backlit_panel';
          }

          const dbs = specs.hoarding_digital_bus_shelter;
          if (dbs) {
            updated.seatingCapacity = dbs.seating_capacity || 0;
            updated.numBusRoutes = dbs.num_of_bus_routes || 0;
            updated.shelterType = dbs.shelter_type?.id || dbs.shelter_type || '';
            updated.dbsScreenType = dbs.screen_type || 'led_screen';
            updated.dbsResolution = dbs.resolution || 'hd';
            updated.dbsBrightness = dbs.brightness || 0;
            updated.dbsRefreshRate = dbs.refresh_rate || 0;
            updated.dbsDisplayDuration = dbs.display_duration_per_slot || 0;
            updated.dbsSlotsPerHour = dbs.num_of_slot_per_hour || 0;
            updated.dbsPixelPitch = dbs.picel_pitch || 0;
          }

          const dooh = specs.hoarding_digital_ooh;
          if (dooh) {
            updated.doohScreenType = dooh.screen_type || 'led_screen';
            updated.doohResolution = dooh.resolution || 'hd';
            updated.doohBrightness = dooh.brightness || 0;
            updated.doohRefreshRate = dooh.refresh_rate || 0;
            updated.doohDisplayDuration = dooh.display_duration_per_slot || 0;
            updated.doohSlotsPerHour = dooh.num_of_slot_per_hour || 0;
          }

          const sw = specs.skywalk_ad_details;
          if (sw) {
            updated.skywalkPosition = sw.position || 'above_walkway';
            updated.walkwayWidth = sw.walkway_width || '';
            updated.walkwayLength = sw.walkway_length || '';
            updated.pedestrianFlow = sw.pedestrian_flow || 0;
          }

          const pk = specs.pole_kisk_details;
          if (pk) {
            updated.poleHeight = pk.pole_height || '';
            updated.kioskSize = pk.kiosk_size || 'small';
            updated.numberOfFace = pk.number_of_face || '2_faces';
            updated.rotationCapability = pk.rotation_capability || 'static';
          }

          const mp = specs.metro_pillar_details;
          if (mp) {
            updated.mpPlatformArea = mp.platform_area || 'platfom_area';
            updated.mpWrapType = mp.wrap_type || 'full_pillar_wrap';
            updated.mpNumPillars = mp.num_of_pillars_in_package || 1;
            updated.mpMetroLine = mp.metro_line || '';
            updated.mpStationName = mp.station_name || '';
          }

          const ms = specs.metro_station_details;
          if (ms) {
            updated.msStationName = ms.station_name || '';
            updated.msStationLine = ms.station_line || '';
            updated.msPlatformArea = ms.platform_area || '';
            updated.msDailyFootfall = ms.daily_footfall || 0;
            updated.msPeakHours = ms.peak_hours || '';
            updated.msAdFormat = ms.ad_format?.id || ms.ad_format || '';
          }

          const rs = specs.railway_station_details;
          if (rs) {
            updated.rsStationName = rs.station_name || '';
            updated.rsPlatform = rs.platform || '';
            updated.rsRailwayZone = rs.railway_zone || '';
            updated.rsDailyFootfall = rs.daily_footfall || 0;
            updated.rsPeakHours = rs.peak_hours || '';
            updated.rsAdFormat = rs.ad_format?.id || rs.ad_format || '';
          }
        }

        // Step 3: Location
        const loc = locationRes?.data;
        if (loc) {
          updated.streetAddress1 = loc.address_1 || '';
          updated.streetAddress2 = loc.address_2 || '';
          updated.areaLocality = loc.area || '';
          updated.landmarkReference = loc.landmark || '';
          updated.city = loc.city?.id || loc.city || '';
          updated.state = loc.state?.id || loc.state || '';
          updated.pinCode = loc.pincode || '';
          updated.latitude = loc.latitude || '12.9716';
          updated.longitude = loc.longitude || '77.5946';
          updated.areaType = loc.area_type?.id || loc.area_type || '';
          updated.vehicleCount = loc.vehicle_count || 100000;
          updated.pedestrianCount = loc.pedestrian_count || 50000;
          updated.dailyImpressions = loc.daily_impression || 250000;
        }

        // Step 4: Pricing
        const pricing = pricingRes?.data;
        if (pricing) {
          updated.pricePerDay = parseFloat(pricing.base_price) || 5000;
          if (pricing.duration_pricing?.length) {
            updated.pricingTiers = pricing.duration_pricing.map((t: any) => ({
              days: t.days || 0,
              discount: parseFloat(t.discount_percentage) || 0,
            }));
          }
          const ac = pricing.additional_charge;
          if (ac) {
            updated.materialCostPerSqFt = ac.material_cost || 50;
            updated.installationFee = ac.base_installation_fee || 15000;
            updated.installationType = ac.installation_type || 'standard';
            updated.monthlyMaintenance = ac.monthly_maintenance || 3000;
            updated.includeMaintenanceInPackage = ac.include_in_package || false;
          }
          // Parse booking duration
          const minDur = pricing.min_booking_duration;
          const maxDur = pricing.max_booking_duration;
          if (minDur) updated.minimumBookingDuration = String(parseInt(minDur) || 7);
          if (maxDur) updated.maximumBookingDuration = String(parseInt(maxDur) || 365);
        }

        return updated;
      });

      // Mark steps as completed if data exists
      const completed: number[] = [];
      if (basicRes?.data?.name) completed.push(1);
      if (specsRes?.data?.media_type) completed.push(2);
      if (locationRes?.data?.address_1 || locationRes?.data?.city) completed.push(3);
      if (pricingRes?.data?.base_price) completed.push(4);
      setCompletedSteps(completed);

    } catch (error) {
      console.error('Failed to load billboard data:', error);
      toast.error('Failed to load billboard data');
    }
  };

  // ─── Step Saves ───────────────────────────────────
  const saveCurrentStep = async (): Promise<boolean> => {
    setIsSaving(true);
    try {
      switch (currentStep) {
        case 1: return await saveStep1();
        case 2: return await saveStep2();
        case 3: return await saveStep3();
        case 4: return await saveStep4();
        case 5: return await saveStep5();
        default: return true;
      }
    } catch (error: any) { toast.error(error.message || 'Failed to save'); return false; }
    finally { setIsSaving(false); }
  };

  const saveStep1 = async (): Promise<boolean> => {
    if (!formData.name.trim()) { toast.error('Billboard name is required'); return false; }
    if (!formData.description.trim()) { toast.error('Description is required'); return false; }
    if (formData.primaryUse.length === 0) { toast.error('Select at least one category'); return false; }
    const payload = {
      name: formData.name, billbord_unique: formData.billboardId, description: formData.description,
      ownership_details: formData.ownershipType as 'company_owned' | 'partner_vendor' | 'third_party_agreement',
      category: formData.primaryUse, special_features: formData.specialFeatures,
      current_status: formData.status as 'available' | 'under_construction' | 'under_maintenance' | 'temporarily_unavailable' | 'active_currently_booked',
      available_from: formData.availableFrom || new Date().toISOString().split('T')[0],
    };
    if (billboardId) { await hoardingAPI.updateBasicDetails(billboardId, payload); toast.success('Basic details updated'); }
    else { const res = await hoardingAPI.createBillboard(payload); setBillboardId(res.data.id); toast.success('Billboard created'); }
    return true;
  };

  const saveStep2 = async (): Promise<boolean> => {
    if (!billboardId) { toast.error('Complete step 1 first'); return false; }
    if (!formData.mediaType) { toast.error('Select a media type'); return false; }

    const code = mtCode;
    const payloadKey = MEDIA_PAYLOAD_KEY[code] || 'hoarding_details';
    let details: Record<string, any> = {};

    if (['hoarding', 'gantry', 'unipole', 'skysign', 'pylon', 'wall_mounted'].includes(code)) {
      details = { lighting_type: formData.litType, hoarding_type: code === 'hoarding' ? 'hoarding' : code,
        height_from_ground: formData.heightFromGround, viewing_distance: formData.viewingDistance, viewing_angle: formData.viewingAngle };
      if (formData.litType === 'front_lit') { if (formData.numberOfLights > 0) details.num_of_lights = formData.numberOfLights; if (formData.lightType) details.light_type = formData.lightType; }
      if (formData.litType === 'back_lit') { if (formData.lightSource) details.led_source = formData.lightSource; if (formData.colorTemperature) details.color_temp = formData.colorTemperature; }
      if (formData.litType === 'led') { if (formData.resolution) details.light_display = formData.resolution; if (formData.pixelPitch > 0) details.pixel_pitch = formData.pixelPitch; }
    } else if (code === 'bus_shelter') {
      if (!formData.shelterType) { toast.error('Please select a shelter type'); return false; }
      details = { seating_capacity: formData.seatingCapacity, num_of_bus_routes: formData.numBusRoutes, num_of_panels: formData.numPanels, panel_orientation: formData.panelOrientation, illumination_type: formData.illuminationType };
    } else if (code === 'digital_bus_shelter') {
      if (!formData.shelterType) { toast.error('Please select a shelter type'); return false; }
      details = { seating_capacity: formData.seatingCapacity, num_of_bus_routes: formData.numBusRoutes, num_of_panels: formData.numPanels, panel_orientation: formData.panelOrientation, illumination_type: formData.illuminationType,
        screen_type: formData.dbsScreenType, resolution: formData.dbsResolution, brightness: formData.dbsBrightness, refresh_rate: formData.dbsRefreshRate,
        display_duration_per_slot: formData.dbsDisplayDuration, num_of_slot_per_hour: formData.dbsSlotsPerHour, picel_pitch: formData.dbsPixelPitch };
    } else if (code === 'digital_ooh') {
      details = { screen_type: formData.doohScreenType, resolution: formData.doohResolution, brightness: formData.doohBrightness, refresh_rate: formData.doohRefreshRate, display_duration_per_slot: formData.doohDisplayDuration, num_of_slot_per_hour: formData.doohSlotsPerHour };
    } else if (code === 'skywalk') {
      details = { position: formData.skywalkPosition, walkway_width: formData.walkwayWidth, walkway_length: formData.walkwayLength, pedestrian_flow: formData.pedestrianFlow };
    } else if (code === 'pole_kiosk') {
      details = { pole_height: formData.poleHeight, kiosk_size: formData.kioskSize, number_of_face: formData.numberOfFace, rotation_capability: formData.rotationCapability };
    } else if (code === 'metro_pillar') {
      details = { platform_area: formData.mpPlatformArea, wrap_type: formData.mpWrapType, num_of_pillars_in_package: formData.mpNumPillars, metro_line: formData.mpMetroLine, station_name: formData.mpStationName };
    } else if (code === 'metro_station') {
      if (!formData.msAdFormat) { toast.error('Please select a metro ad format'); return false; }
      if (!formData.msStationName.trim()) { toast.error('Station name is required'); return false; }
      details = { station_name: formData.msStationName, station_line: formData.msStationLine, platform_area: formData.msPlatformArea, daily_footfall: formData.msDailyFootfall, peak_hours: formData.msPeakHours };
    } else if (code === 'railway_station') {
      if (!formData.rsAdFormat) { toast.error('Please select a railway ad format'); return false; }
      if (!formData.rsStationName.trim()) { toast.error('Station name is required'); return false; }
      details = { station_name: formData.rsStationName, platform: formData.rsPlatform, railway_zone: formData.rsRailwayZone, daily_footfall: formData.rsDailyFootfall, peak_hours: formData.rsPeakHours };
    }

    // Clean empty values — preserve numbers as numbers, strings as strings
    const clean: Record<string, any> = {};
    for (const [k, v] of Object.entries(details)) {
      if (v !== undefined && v !== null && v !== '' && v !== 0) clean[k] = typeof v === 'number' ? v : String(v);
    }

    // FK UUID fields: send BOTH field and field_id to handle different serializer styles
    // The backend serializer may use either pattern — sending both ensures one works
    if (code === 'metro_station' && formData.msAdFormat) {
      clean.ad_format = formData.msAdFormat;
      clean.ad_format_id = formData.msAdFormat;
    }
    if (code === 'railway_station' && formData.rsAdFormat) {
      clean.ad_format = formData.rsAdFormat;
      clean.ad_format_id = formData.rsAdFormat;
    }
    if ((code === 'bus_shelter' || code === 'digital_bus_shelter') && formData.shelterType) {
      clean.shelter_type = formData.shelterType;
      clean.shelter_type_id = formData.shelterType;
    }

    const payload: any = { width: String(formData.width), height: String(formData.height), media_type: formData.mediaType };
    if (formData.materialType) payload.material_type = formData.materialType;
    if (formData.frameType) payload.frame_type = formData.frameType;
    if (Object.keys(clean).length > 0) payload[payloadKey] = clean;

    console.log('📡 saveStep2:', JSON.stringify(payload, null, 2));
    await hoardingAPI.updatePhysicalSpecs(billboardId, payload);
    toast.success('Specifications saved');
    return true;
  };

  const saveStep3 = async (): Promise<boolean> => {
    if (!billboardId) { toast.error('Complete previous steps'); return false; }
    if (!formData.streetAddress1.trim()) { toast.error('Street address required'); return false; }
    if (!formData.city) { toast.error('Select a city'); return false; }
    if (!formData.state) { toast.error('Select a state'); return false; }
    if (!formData.pinCode.trim()) { toast.error('PIN code required'); return false; }
    if (!formData.areaType) { toast.error('Select area type'); return false; }
    await hoardingAPI.updateLocation(billboardId, { location_details: {
      address_1: formData.streetAddress1, address_2: formData.streetAddress2 || '', area: formData.areaLocality,
      landmark: formData.landmarkReference || '', city: formData.city, state: formData.state, pincode: formData.pinCode,
      latitude: formData.latitude, longitude: formData.longitude, area_type: formData.areaType,
      vehicle_count: formData.vehicleCount, pedestrian_count: formData.pedestrianCount,
      daily_impression: formData.dailyImpressions, monthly_impression: formData.dailyImpressions * 30, yearly_impression: formData.dailyImpressions * 365,
    }});
    toast.success('Location saved'); return true;
  };

  const saveStep4 = async (): Promise<boolean> => {
    if (!billboardId) { toast.error('Complete previous steps'); return false; }
    if (formData.pricePerDay <= 0) { toast.error('Price must be > 0'); return false; }
    await hoardingAPI.updatePricing(billboardId, {
      base_price: formData.pricePerDay.toString(),
      min_booking_duration: `${formData.minimumBookingDuration} Days`, max_booking_duration: `${formData.maximumBookingDuration} Days`,
      duration_pricing: formData.pricingTiers.map(t => ({ days: t.days, discount_percentage: t.discount.toString() })),
      additional_charge: { material_cost: formData.materialCostPerSqFt, base_installation_fee: formData.installationFee,
        installation_type: formData.installationType, monthly_maintenance: formData.monthlyMaintenance, include_in_package: formData.includeMaintenanceInPackage },
    });
    toast.success('Pricing saved'); return true;
  };

  const saveStep5 = async (): Promise<boolean> => {
    if (!billboardId) { toast.error('Complete previous steps'); return false; }
    if (formData.uploadedPhotos.length > 0) { await hoardingAPI.uploadMedia(billboardId, formData.uploadedPhotos); toast.success('Photos uploaded'); }
    return true;
  };

  // Navigation
  const handleNext = async () => {
    if (!(await saveCurrentStep())) return;
    setCompletedSteps(prev => prev.includes(currentStep) ? prev : [...prev, currentStep]);
    if (currentStep < 6) setCurrentStep(currentStep + 1); else await handlePublish();
  };
  const handlePrevious = () => { if (currentStep > 1) setCurrentStep(currentStep - 1); };
  const handleSaveDraft = async () => { await saveCurrentStep(); toast.success('Draft saved'); };
  const handlePublish = async () => {
    if (!billboardId) return;
    setIsSaving(true);
    try {
      await hoardingAPI.updateBasicDetails(billboardId, { visibility: formData.visibility, is_notify_all_client: formData.notifyClients, post_on_social_media: formData.postOnSocialMedia, make_it_featured: formData.makeFeatured } as any);
      toast.success('Billboard published! 🎉'); setTimeout(onClose, 1500);
    } catch (e: any) { toast.error(e.message || 'Failed to publish'); }
    finally { setIsSaving(false); }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const valid = Array.from(e.target.files || []).filter(f => {
      if (!f.type.startsWith('image/')) { toast.error(`${f.name} not an image`); return false; }
      if (f.size > 5 * 1024 * 1024) { toast.error(`${f.name} > 5MB`); return false; }
      return true;
    });
    if (valid.length) setFormData(p => ({ ...p, uploadedPhotos: [...p.uploadedPhotos, ...valid] }));
  };
  const removePhoto = (i: number) => setFormData(p => ({ ...p, uploadedPhotos: p.uploadedPhotos.filter((_, idx) => idx !== i) }));

  // Reusable CSS
 const inputCls =
"w-full px-3 py-2 bg-[#f3f3f5] border border-slate-200 rounded-lg text-sm leading-[1.2] focus:outline-none focus:ring-2 focus:ring-[#4880FF]/30";

  const selectCls = inputCls + " appearance-none pr-10";
  const SelectIcon = () => <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400 pointer-events-none" />;
const FormLabel = ({ children, req }: { children: React.ReactNode; req?: boolean }) => (
  <label className="block text-sm font-semibold text-[#0F172A]">
    {children}{req && ' *'}
  </label>
);


  // ─── STEP 2 DYNAMIC FORMS PER MEDIA TYPE ───────────

  const renderStep2TypeSpecific = () => {
    const code = mtCode;

    // ── Hoarding / Gantry / Unipole / Skysign / Pylon / Wall ──
    if (['hoarding', 'gantry', 'unipole', 'skysign', 'pylon', 'wall_mounted'].includes(code)) {
      return (<>
        <div>
          <h3 className="text-lg font-semibold text-[#0F172A] mb-4">LIT Type *</h3>
          <div className="space-y-3">
  {([
    ['company_owned', 'Company Owned'],
    ['partner_vendor', 'Partner/Vendor'],
    ['third_party_agreement', 'Third Party Agreement'],
  ] as const).map(([val, label]) => (
    <label
      key={val}
      className="flex items-center gap-3 p-3 rounded-lg border border-slate-200 cursor-pointer hover:border-blue-300"
      onClick={() => updateField('ownershipType', val)}
    >
      <div
        className={cn(
          "w-4 h-4 rounded-full border-2 flex items-center justify-center",
          formData.ownershipType === val
            ? "border-[#4880FF] bg-[#4880FF]"
            : "border-slate-300"
        )}
      >
        {formData.ownershipType === val && (
          <div className="w-2 h-2 rounded-full bg-white" />
        )}
      </div>
      <span className="text-sm text-[#0F172A] font-normal">
        {label}
      </span>
    </label>
  ))}
</div>

        </div>

        {formData.litType === 'front_lit' && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-[#0F172A] mb-3">Front LIT Specifications</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel>Number of Lights</FormLabel><input type="number" value={formData.numberOfLights || ''} onChange={e => updateField('numberOfLights', Number(e.target.value))} className={inputCls} /></div>
              <div><FormLabel>Light Type</FormLabel><div className="relative"><select value={formData.lightType} onChange={e => updateField('lightType', e.target.value)} className={selectCls}><option value="">Select</option><option value="led">LED</option><option value="halogen">Halogen</option><option value="fluorescent">Fluorescent</option></select><SelectIcon /></div></div>
            </div>
          </div>
        )}
        {formData.litType === 'back_lit' && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-[#0F172A] mb-3">Back LIT Specifications</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel>Light Source</FormLabel><div className="relative"><select value={formData.lightSource} onChange={e => updateField('lightSource', e.target.value)} className={selectCls}><option value="">Select</option><option value="led_panel">LED Panel</option><option value="fluorescent">Fluorescent</option><option value="led_strips">LED Strips</option></select><SelectIcon /></div></div>
              <div><FormLabel>Color Temperature</FormLabel><div className="relative"><select value={formData.colorTemperature} onChange={e => updateField('colorTemperature', e.target.value)} className={selectCls}><option value="">Select</option><option value="warm">Warm (3000K)</option><option value="neutral">Neutral (4000K)</option><option value="daylight">Daylight (6500K)</option></select><SelectIcon /></div></div>
            </div>
          </div>
        )}
        {formData.litType === 'led' && (
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-medium text-[#0F172A] mb-3">LED Display Specifications</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel>Resolution</FormLabel><div className="relative"><select value={formData.resolution} onChange={e => updateField('resolution', e.target.value)} className={selectCls}><option value="">Select</option><option value="hd">HD (1280×720)</option><option value="full_hd">Full HD (1920×1080)</option><option value="4k">4K (3840×2160)</option></select><SelectIcon /></div></div>
              <div><FormLabel>Pixel Pitch (mm)</FormLabel><input type="number" value={formData.pixelPitch || ''} onChange={e => updateField('pixelPitch', Number(e.target.value))} className={inputCls} /></div>
            </div>
          </div>
        )}

        <div>
          <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Visibility Specifications</h3>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div><FormLabel>Height from Ground (ft)</FormLabel><input type="number" value={formData.heightFromGround} onChange={e => updateField('heightFromGround', e.target.value)} className={inputCls} /></div>
            <div><FormLabel>Viewing Distance (m)</FormLabel><input type="number" value={formData.viewingDistance} onChange={e => updateField('viewingDistance', e.target.value)} className={inputCls} /></div>
            <div><FormLabel>Viewing Angle</FormLabel><div className="relative"><select value={formData.viewingAngle} onChange={e => updateField('viewingAngle', e.target.value)} className={selectCls}>
              <option value="90_one_side">90° (One side)</option>
              <option value="180_two_side">180° (Two sides)</option>
              <option value="360_all_side">360° (All sides)</option>
            </select><SelectIcon /></div></div>
          </div>
        </div>
      </>);
    }

    // ── Bus Shelter ──
    if (code === 'bus_shelter') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🚏 Bus Shelter Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Seating Capacity</FormLabel><input type="number" value={formData.seatingCapacity || ''} onChange={e => updateField('seatingCapacity', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Number of Bus Routes</FormLabel><input type="number" value={formData.numBusRoutes || ''} onChange={e => updateField('numBusRoutes', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Shelter Type</FormLabel><div className="relative"><select value={formData.shelterType} onChange={e => updateField('shelterType', e.target.value)} className={selectCls}><option value="">Select</option>{shelterTypes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select><SelectIcon /></div></div>
            <div><FormLabel>Number of Panels</FormLabel><div className="relative"><select value={formData.numPanels} onChange={e => updateField('numPanels', e.target.value)} className={selectCls}><option value="single_panel">Single</option><option value="double_panel">Double</option><option value="triple_panel">Triple</option></select><SelectIcon /></div></div>
            <div><FormLabel>Panel Orientation</FormLabel><div className="relative"><select value={formData.panelOrientation} onChange={e => updateField('panelOrientation', e.target.value)} className={selectCls}><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select><SelectIcon /></div></div>
            <div><FormLabel>Illumination</FormLabel><div className="relative"><select value={formData.illuminationType} onChange={e => updateField('illuminationType', e.target.value)} className={selectCls}><option value="backlit_panel">Backlit</option><option value="frontlit_panel">Frontlit</option><option value="non_lit">Non-Lit</option></select><SelectIcon /></div></div>
          </div>
        </div>
      );
    }

    // ── Digital Bus Shelter ──
    if (code === 'digital_bus_shelter') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🚏 Digital Bus Shelter Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Seating Capacity</FormLabel><input type="number" value={formData.seatingCapacity || ''} onChange={e => updateField('seatingCapacity', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Bus Routes</FormLabel><input type="number" value={formData.numBusRoutes || ''} onChange={e => updateField('numBusRoutes', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Shelter Type</FormLabel><div className="relative"><select value={formData.shelterType} onChange={e => updateField('shelterType', e.target.value)} className={selectCls}><option value="">Select</option>{shelterTypes.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select><SelectIcon /></div></div>
            <div><FormLabel>Panels</FormLabel><div className="relative"><select value={formData.numPanels} onChange={e => updateField('numPanels', e.target.value)} className={selectCls}><option value="single_panel">Single</option><option value="double_panel">Double</option><option value="triple_panel">Triple</option></select><SelectIcon /></div></div>
            <div><FormLabel>Orientation</FormLabel><div className="relative"><select value={formData.panelOrientation} onChange={e => updateField('panelOrientation', e.target.value)} className={selectCls}><option value="vertical">Vertical</option><option value="horizontal">Horizontal</option></select><SelectIcon /></div></div>
            <div><FormLabel>Illumination</FormLabel><div className="relative"><select value={formData.illuminationType} onChange={e => updateField('illuminationType', e.target.value)} className={selectCls}><option value="blacklit_panel">Backlit</option><option value="frontlit_panel">Frontlit</option></select><SelectIcon /></div></div>
          </div>
          <h4 className="font-medium text-[#0F172A] mt-4">Digital Screen Specs</h4>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Screen Type</FormLabel><div className="relative"><select value={formData.dbsScreenType} onChange={e => updateField('dbsScreenType', e.target.value)} className={selectCls}><option value="led_screen">LED Screen</option><option value="lcd_screen">LCD Screen</option></select><SelectIcon /></div></div>
            <div><FormLabel>Resolution</FormLabel><div className="relative"><select value={formData.dbsResolution} onChange={e => updateField('dbsResolution', e.target.value)} className={selectCls}><option value="hd">HD</option><option value="full_hd">Full HD</option><option value="4k">4K</option></select><SelectIcon /></div></div>
            <div><FormLabel>Brightness (nits)</FormLabel><input type="number" value={formData.dbsBrightness || ''} onChange={e => updateField('dbsBrightness', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Refresh Rate (Hz)</FormLabel><input type="number" value={formData.dbsRefreshRate || ''} onChange={e => updateField('dbsRefreshRate', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Slot Duration (sec)</FormLabel><input type="number" value={formData.dbsDisplayDuration || ''} onChange={e => updateField('dbsDisplayDuration', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Slots/Hour</FormLabel><input type="number" value={formData.dbsSlotsPerHour || ''} onChange={e => updateField('dbsSlotsPerHour', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Pixel Pitch (mm)</FormLabel><input type="number" value={formData.dbsPixelPitch || ''} onChange={e => updateField('dbsPixelPitch', Number(e.target.value))} className={inputCls} /></div>
          </div>
        </div>
      );
    }

    // ── Digital OOH ──
    if (code === 'digital_ooh') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">📺 Digital OOH Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Screen Type</FormLabel><div className="relative"><select value={formData.doohScreenType} onChange={e => updateField('doohScreenType', e.target.value)} className={selectCls}><option value="led_screen">LED</option><option value="lcd_screen">LCD</option></select><SelectIcon /></div></div>
            <div><FormLabel>Resolution</FormLabel><div className="relative"><select value={formData.doohResolution} onChange={e => updateField('doohResolution', e.target.value)} className={selectCls}><option value="hd">HD</option><option value="full_hd">Full HD</option><option value="4k">4K</option></select><SelectIcon /></div></div>
            <div><FormLabel>Brightness (nits)</FormLabel><input type="number" value={formData.doohBrightness || ''} onChange={e => updateField('doohBrightness', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Refresh Rate (Hz)</FormLabel><input type="number" value={formData.doohRefreshRate || ''} onChange={e => updateField('doohRefreshRate', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Slot Duration (sec)</FormLabel><input type="number" value={formData.doohDisplayDuration || ''} onChange={e => updateField('doohDisplayDuration', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Slots/Hour</FormLabel><input type="number" value={formData.doohSlotsPerHour || ''} onChange={e => updateField('doohSlotsPerHour', Number(e.target.value))} className={inputCls} /></div>
          </div>
        </div>
      );
    }

    // ── Skywalk ──
    if (code === 'skywalk') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🌉 Skywalk Ad Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Position</FormLabel><div className="relative"><select value={formData.skywalkPosition} onChange={e => updateField('skywalkPosition', e.target.value)} className={selectCls}><option value="above_walkway">Above Walkway</option><option value="side_panel">Side Panel</option><option value="floor_graphic">Floor Graphic</option></select><SelectIcon /></div></div>
            <div><FormLabel>Walkway Width</FormLabel><input type="text" value={formData.walkwayWidth} onChange={e => updateField('walkwayWidth', e.target.value)} placeholder="e.g., 3m" className={inputCls} /></div>
            <div><FormLabel>Walkway Length</FormLabel><input type="text" value={formData.walkwayLength} onChange={e => updateField('walkwayLength', e.target.value)} placeholder="e.g., 50m" className={inputCls} /></div>
            <div><FormLabel>Pedestrian Flow/Day</FormLabel><input type="number" value={formData.pedestrianFlow || ''} onChange={e => updateField('pedestrianFlow', Number(e.target.value))} className={inputCls} /></div>
          </div>
        </div>
      );
    }

    // ── Pole Kiosk ──
    if (code === 'pole_kiosk') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🔩 Pole Kiosk Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Pole Height</FormLabel><input type="text" value={formData.poleHeight} onChange={e => updateField('poleHeight', e.target.value)} placeholder="e.g., 12ft" className={inputCls} /></div>
            <div><FormLabel>Kiosk Size</FormLabel><div className="relative"><select value={formData.kioskSize} onChange={e => updateField('kioskSize', e.target.value)} className={selectCls}><option value="small">Small</option><option value="medium">Medium</option><option value="large">Large</option></select><SelectIcon /></div></div>
            <div><FormLabel>Number of Faces</FormLabel><div className="relative"><select value={formData.numberOfFace} onChange={e => updateField('numberOfFace', e.target.value)} className={selectCls}><option value="1_face">1 Face</option><option value="2_faces">2 Faces</option><option value="3_faces">3 Faces</option><option value="4_faces">4 Faces</option></select><SelectIcon /></div></div>
            <div><FormLabel>Rotation</FormLabel><div className="relative"><select value={formData.rotationCapability} onChange={e => updateField('rotationCapability', e.target.value)} className={selectCls}><option value="static">Static</option><option value="rotating">Rotating</option></select><SelectIcon /></div></div>
          </div>
        </div>
      );
    }

    // ── Metro Pillar ──
    if (code === 'metro_pillar') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🚇 Metro Pillar Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel>Station Name</FormLabel><input type="text" value={formData.mpStationName} onChange={e => updateField('mpStationName', e.target.value)} placeholder="e.g., MG Road" className={inputCls} /></div>
            <div><FormLabel>Metro Line</FormLabel><input type="text" value={formData.mpMetroLine} onChange={e => updateField('mpMetroLine', e.target.value)} placeholder="e.g., Purple Line" className={inputCls} /></div>
            <div><FormLabel>Platform Area</FormLabel><div className="relative"><select value={formData.mpPlatformArea} onChange={e => updateField('mpPlatformArea', e.target.value)} className={selectCls}><option value="platfom_area">Platform Area</option><option value="concourse">Concourse</option><option value="entry_exit">Entry/Exit</option></select><SelectIcon /></div></div>
            <div><FormLabel>Wrap Type</FormLabel><div className="relative"><select value={formData.mpWrapType} onChange={e => updateField('mpWrapType', e.target.value)} className={selectCls}><option value="full_pillar_wrap">Full Wrap</option><option value="half_pillar_wrap">Half Wrap</option></select><SelectIcon /></div></div>
            <div><FormLabel>Pillars in Package</FormLabel><input type="number" value={formData.mpNumPillars || ''} onChange={e => updateField('mpNumPillars', Number(e.target.value))} className={inputCls} /></div>
          </div>
        </div>
      );
    }

    // ── Metro Station ──
    if (code === 'metro_station') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🚇 Metro Station Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel req>Station Name</FormLabel><input type="text" value={formData.msStationName} onChange={e => updateField('msStationName', e.target.value)} placeholder="e.g., MG Road Metro" className={inputCls} /></div>
            <div><FormLabel>Station Line</FormLabel><input type="text" value={formData.msStationLine} onChange={e => updateField('msStationLine', e.target.value)} placeholder="e.g., Purple Line" className={inputCls} /></div>
            <div><FormLabel>Platform/Area</FormLabel><input type="text" value={formData.msPlatformArea} onChange={e => updateField('msPlatformArea', e.target.value)} placeholder="e.g., Platform 1" className={inputCls} /></div>
            <div><FormLabel>Daily Footfall</FormLabel><input type="number" value={formData.msDailyFootfall || ''} onChange={e => updateField('msDailyFootfall', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Peak Hours</FormLabel><input type="text" value={formData.msPeakHours} onChange={e => updateField('msPeakHours', e.target.value)} placeholder="8AM-10AM, 6PM-8PM" className={inputCls} /></div>
            <div><FormLabel req>Ad Format</FormLabel><div className="relative"><select value={formData.msAdFormat} onChange={e => updateField('msAdFormat', e.target.value)} className={selectCls}><option value="">Select format</option>{metroAdFormats.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select><SelectIcon /></div></div>
          </div>
        </div>
      );
    }

    // ── Railway Station ──
    if (code === 'railway_station') {
      return (
        <div className="space-y-4">
          <h3 className="text-lg font-semibold text-[#0F172A] mb-2">🚉 Railway Station Details</h3>
          <div className="grid grid-cols-2 gap-4">
            <div><FormLabel req>Station Name</FormLabel><input type="text" value={formData.rsStationName} onChange={e => updateField('rsStationName', e.target.value)} placeholder="e.g., Bangalore City" className={inputCls} /></div>
            <div><FormLabel>Platform</FormLabel><input type="text" value={formData.rsPlatform} onChange={e => updateField('rsPlatform', e.target.value)} placeholder="Platform 1" className={inputCls} /></div>
            <div><FormLabel>Railway Zone</FormLabel><input type="text" value={formData.rsRailwayZone} onChange={e => updateField('rsRailwayZone', e.target.value)} placeholder="South Western Railway" className={inputCls} /></div>
            <div><FormLabel>Daily Footfall</FormLabel><input type="number" value={formData.rsDailyFootfall || ''} onChange={e => updateField('rsDailyFootfall', Number(e.target.value))} className={inputCls} /></div>
            <div><FormLabel>Peak Hours</FormLabel><input type="text" value={formData.rsPeakHours} onChange={e => updateField('rsPeakHours', e.target.value)} placeholder="8AM-10AM, 6PM-8PM" className={inputCls} /></div>
            <div><FormLabel req>Ad Format</FormLabel><div className="relative"><select value={formData.rsAdFormat} onChange={e => updateField('rsAdFormat', e.target.value)} className={selectCls}><option value="">Select format</option>{railwayAdFormats.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select><SelectIcon /></div></div>
          </div>
        </div>
      );
    }

    return null;
  };
  // ─── RENDER STEP CONTENT ──────────────────────────

  const renderStepContent = () => {
    if (isLoading) return <div className="flex items-center justify-center py-20"><Loader2 className="w-8 h-8 animate-spin text-[#4880FF]" /></div>;

    switch (currentStep) {
    // ── STEP 1: Basic Info ──
    case 1:
      return (
        <motion.div key="step1" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Billboard Identity</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel req >Billboard ID</FormLabel><input type="text" value={formData.billboardId} onChange={e => updateField('billboardId', e.target.value)} className={inputCls} /><p className="text-xs text-slate-500 mt-1">Auto-generated, editable</p></div>
              <div><FormLabel req>Billboard Name/Title</FormLabel><input type="text" value={formData.name} onChange={e => updateField('name', e.target.value)} placeholder="e.g., MG Road Signal Point" className={inputCls} /><p className="text-xs text-slate-500 mt-1">Use landmark/location name</p></div>
            </div>
            <div className="mt-4"><FormLabel req>Description</FormLabel><textarea value={formData.description} onChange={e => updateField('description', e.target.value)} placeholder="Describe location, visibility, nearby landmarks..." rows={3} maxLength={500} className={inputCls + ' resize-none'} /><p className="text-xs text-slate-500 mt-1">{500 - formData.description.length} characters remaining</p></div>
          </div>

          <div>
            <h3 className="text-[16px] font-semibold text-[#0F172A] mb-2">Ownership Details</h3>
            <div className="space-y-3 font-semibold">{([['company_owned', 'Company Owned'], ['partner_vendor', 'Partner/Vendor'], ['third_party_agreement', 'Third Party Agreement']] as const).map(([val, label]) => (
              <label key={val} className="flex items-center gap-3 cursor-pointer" onClick={() => updateField('ownershipType', val)}>
                <div className={cn("w-4 h-4  rounded-full border-2 flex items-center justify-center", formData.ownershipType === val ? "border-[#4880FF] bg-[#4880FF]" : "border-slate-300 bg-transparent")}>{formData.ownershipType === val && <div className="w-2 h-2 rounded-full bg-white" />}</div>
                <span className="text-sm text-[#0F172A]">{label}</span>
              </label>
            ))}</div>
          </div>

          <div>
            <h3 className="text-[16px] font-semibold text-[#0F172A] mb-2">Billboard Category</h3>
            <p className="font-semibold text-[14px] text-[#0F172A] mb-3">Primary Use (select all that apply)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{categories.map(cat => (
              <label key={cat.id} className="flex items-center gap-3 cursor-pointer" onClick={() => toggleArrayItem('primaryUse', cat.id)}>
                <div className={cn("w-4 h-4 rounded border-2 flex items-center justify-center", formData.primaryUse.includes(cat.id) ? "border-[#4880FF] bg-[#4880FF]" : "border-slate-300 bg-[#f3f3f5]")}>{formData.primaryUse.includes(cat.id) && <Check className="w-3 h-3 text-white" />}</div>
                <span className="text-sm text-[#0F172A] font-semibold">{cat.name}</span>
              </label>
            ))}</div>
          </div>

          <div>
            <h3 className="text-[16px] font-semibold text-[#0F172A] mb-2">Special Features</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">{specialFeaturesList.map(feat => (
              <label key={feat.id} className="flex items-center gap-3 cursor-pointer" onClick={() => toggleArrayItem('specialFeatures', feat.id)}>
                <div className={cn("w-4 h-4  rounded border-2 flex items-center justify-center", formData.specialFeatures.includes(feat.id) ? "border-[#4880FF] bg-[#4880FF]" : "border-slate-300 bg-[#f3f3f5]")}>{formData.specialFeatures.includes(feat.id) && <Check className="w-3 h-3 text-white" />}</div>
                <span className="text-sm font-semibold text-[#0F172A]">{feat.name}</span>
              </label>
            ))}</div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel req>Current Status</FormLabel><div className="relative"><select value={formData.status} onChange={e => updateField('status', e.target.value)} className={selectCls}><option value="available">Available</option><option value="under_construction">Under Construction</option><option value="under_maintenance">Under Maintenance</option><option value="temporarily_unavailable">Temporarily Unavailable</option><option value="active_currently_booked">Active (Currently Booked)</option></select><SelectIcon /></div></div>
              <div><FormLabel req>Available From</FormLabel><input type="date" value={formData.availableFrom} onChange={e => updateField('availableFrom', e.target.value)} className={inputCls} /></div>
            </div>
          </div>
        </motion.div>
      );

    // ── STEP 2: Specifications ──
    case 2:
      return (
        <motion.div key="step2" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Physical Dimensions</h3>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div><FormLabel req>Width (feet)</FormLabel><input type="number" value={formData.width} onChange={e => updateField('width', Number(e.target.value))} className={inputCls} /></div>
              <div><FormLabel req>Height (feet)</FormLabel><input type="number" value={formData.height} onChange={e => updateField('height', Number(e.target.value))} className={inputCls} /></div>
              <div><FormLabel>Total Area</FormLabel><div className="px-4 py-2.5 bg-slate-100 border border-slate-200 rounded-lg text-sm text-slate-600">{totalArea} sq ft</div></div>
            </div>
          </div>

          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-2">Media Type *</h3>
            <div className="relative"><select value={formData.mediaType} onChange={e => {
              const id = e.target.value; const code = getMediaTypeCode(mediaTypes, id);
              const mt = mediaTypes.find(m => m.id === id);
              updateField('mediaType', id); updateField('mediaTypeCode', code); updateField('mediaTypeName', mt?.name || '');
            }} className={selectCls}><option value="">Select media type</option>{mediaTypes.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select><SelectIcon /></div>
          </div>

          {/* Dynamic type-specific fields */}
          {formData.mediaType && renderStep2TypeSpecific()}

          {/* Material & Frame — shown for all types */}
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Material</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel>Material Type</FormLabel><div className="relative"><select value={formData.materialType} onChange={e => updateField('materialType', e.target.value)} className={selectCls}><option value="">Select material</option>{materials.map(m => <option key={m.id} value={m.id}>{m.name}</option>)}</select><SelectIcon /></div></div>
              <div><FormLabel>Frame Type</FormLabel><div className="relative"><select value={formData.frameType} onChange={e => updateField('frameType', e.target.value)} className={selectCls}><option value="">Select frame</option>{frameTypes.map(f => <option key={f.id} value={f.id}>{f.name}</option>)}</select><SelectIcon /></div></div>
            </div>
          </div>
        </motion.div>
      );

    // ── STEP 3: Location ──
    case 3:
      return (
        <motion.div key="step3" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} className="space-y-6">
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Address</h3>
            <div className="space-y-4">
              <div><FormLabel req>Street Address 1</FormLabel><input type="text" value={formData.streetAddress1} onChange={e => updateField('streetAddress1', e.target.value)} placeholder="Building, Street name" className={inputCls} /></div>
              <div><FormLabel>Street Address 2</FormLabel><input type="text" value={formData.streetAddress2} onChange={e => updateField('streetAddress2', e.target.value)} placeholder="Optional" className={inputCls} /></div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div><FormLabel req>Area/Locality</FormLabel><input type="text" value={formData.areaLocality} onChange={e => updateField('areaLocality', e.target.value)} className={inputCls} /></div>
                <div><FormLabel>Landmark</FormLabel><input type="text" value={formData.landmarkReference} onChange={e => updateField('landmarkReference', e.target.value)} placeholder="Near Metro Station" className={inputCls} /></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div><FormLabel req>City</FormLabel><div className="relative"><select value={formData.city} onChange={e => updateField('city', e.target.value)} className={selectCls}><option value="">Select city</option>{cities.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select><SelectIcon /></div></div>
                <div><FormLabel req>State</FormLabel><div className="relative"><select value={formData.state} onChange={e => updateField('state', e.target.value)} className={selectCls}><option value="">Select state</option>{states.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}</select><SelectIcon /></div></div>
                <div><FormLabel req>PIN Code</FormLabel><input type="text" value={formData.pinCode} onChange={e => updateField('pinCode', e.target.value)} maxLength={6} placeholder="560001" className={inputCls} /></div>
              </div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">GPS Coordinates</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel>Latitude</FormLabel><input type="text" value={formData.latitude} onChange={e => updateField('latitude', e.target.value)} className={inputCls} /></div>
              <div><FormLabel>Longitude</FormLabel><input type="text" value={formData.longitude} onChange={e => updateField('longitude', e.target.value)} className={inputCls} /></div>
            </div>
          </div>
          <div>
            <h3 className="text-lg font-semibold text-[#0F172A] mb-4">Area & Traffic</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div><FormLabel req>Area Type</FormLabel><div className="relative"><select value={formData.areaType} onChange={e => updateField('areaType', e.target.value)} className={selectCls}><option value="">Select area type</option>{areaTypes.map(a => <option key={a.id} value={a.id}>{a.name}</option>)}</select><SelectIcon /></div></div>
              <div><FormLabel>Daily Impressions</FormLabel><input type="number" value={formData.dailyImpressions} onChange={e => updateField('dailyImpressions', Number(e.target.value))} className={inputCls} /></div>
              <div><FormLabel>Vehicle Count/Day</FormLabel><input type="number" value={formData.vehicleCount} onChange={e => updateField('vehicleCount', Number(e.target.value))} className={inputCls} /></div>
              <div><FormLabel>Pedestrian Count/Day</FormLabel><input type="number" value={formData.pedestrianCount} onChange={e => updateField('pedestrianCount', Number(e.target.value))} className={inputCls} /></div>
            </div>
          </div>
        </motion.div>
      );

    // ── STEP 4: Pricing ──
   // ── STEP 4: Pricing & Availability ──
// ── STEP 4: Pricing & Availability ──
case 4:

  return (
    <motion.div
      key="step4"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >

      {/* BASE PRICING */}
      <div>
        <h3 className="font-medium text-[#0F172A] mb-4">Base Pricing</h3>

        <FormLabel req>Price per Day (₹)</FormLabel>
        <input
          type="number"
          value={formData.pricePerDay}
          onChange={(e)=>updateField("pricePerDay",Number(e.target.value))}
          className={inputCls}
        />

        <div className="flex items-center gap-2 mt-2">
          <span className="px-2 py-1 text-xs border border-green-200 text-green-700 rounded">
            Base rate for all tiers
          </span>
          <span className="text-xs text-slate-600">
            Market rate: ₹4,800 - ₹5,500/day
          </span>
        </div>
      </div>

      {/* DURATION BASED PRICING TABLE */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-medium text-[#0F172A]">
            Duration-based Pricing
          </h3>

          <button
            type="button"
            onClick={()=>{
              const u=[...formData.pricingTiers,{
                days:0,
                discount:0
              }];
              updateField("pricingTiers",u);
            }}
            className="px-3 py-1.5 border rounded text-sm flex items-center gap-2"
          >
            <Plus className="w-4 h-4"/> Add Custom Tier
          </button>
        </div>

        <div className="border border-slate-200 rounded-lg overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-slate-50">
              <tr>
                <th className="text-left p-3">Days</th>
                <th className="text-left p-3">Discount %</th>
                <th className="text-left p-3">Rate/Day</th>
                <th className="text-left p-3">Total Amount</th>
                <th className="text-left p-3 w-20">Actions</th>
              </tr>
            </thead>

            <tbody>
              {formData.pricingTiers.map((tier,i)=>{

                const rate=formData.pricePerDay*(1-tier.discount/100);
                const total=rate*tier.days;

                return(
                  <tr key={i} className="border-t border-slate-100">

                    <td className="p-3">
                      <input
                        type="number"
                        value={tier.days}
                        onChange={(e)=>{
                          const u=[...formData.pricingTiers];
                          u[i].days=Number(e.target.value);
                          updateField("pricingTiers",u);
                        }}
                        className="w-20 px-2 py-1 border rounded"
                      />
                    </td>

                    <td className="p-3">
                      <input
                        type="number"
                        value={tier.discount}
                        onChange={(e)=>{
                          const u=[...formData.pricingTiers];
                          u[i].discount=Number(e.target.value);
                          updateField("pricingTiers",u);
                        }}
                        className="w-16 px-2 py-1 border rounded"
                      />
                    </td>

                    <td className="p-3">
                      <div className="font-medium text-[#4880FF]">
                        ₹{Math.round(rate).toLocaleString()}
                      </div>
                      {tier.discount>0&&(
                        <div className="text-xs line-through text-slate-400">
                          ₹{formData.pricePerDay.toLocaleString()}
                        </div>
                      )}
                    </td>

                    <td className="p-3">
                      <div className="font-bold">
                        ₹{Math.round(total).toLocaleString()}
                      </div>
                      {tier.discount>0&&(
                        <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded mt-1 inline-block">
                          Save ₹{Math.round(formData.pricePerDay*tier.days-total).toLocaleString()}
                        </span>
                      )}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={()=>{
                          const u=formData.pricingTiers.filter((_,idx)=>idx!==i);
                          updateField("pricingTiers",u);
                        }}
                      >
                        <Trash2 className="w-4 h-4 text-red-500"/>
                      </button>
                    </td>

                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>

        <div className="mt-3 text-xs text-slate-600 bg-blue-50 p-3 rounded-lg">
          💡 Rate/Day = Base Rate × (1 - Discount%). Total Amount = Days × Discounted Rate.
        </div>
      </div>

      {/* ADDITIONAL CHARGES */}
     {/* ADDITIONAL CHARGES */}
<div>
  <h3 className="font-medium text-[#0F172A] mb-4">
    Additional Charges
  </h3>

  <div className="space-y-4">

    {/* PRINTING CHARGES */}
    <div className="p-4 border border-slate-200 rounded-lg">
      <p className="font-medium text-[#0F172A]">Printing Charges</p>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <FormLabel>Material Cost (₹/sq ft)</FormLabel>
          <input
            type="number"
            value={formData.materialCostPerSqFt}
            onChange={(e)=>updateField("materialCostPerSqFt",Number(e.target.value))}
            className={inputCls}
          />
        </div>

        <div>
          <FormLabel>Total Printing Cost</FormLabel>
          <div className="flex items-center gap-2">
            <input
              value={`₹${Math.round(printingCost).toLocaleString()}`}
              disabled
              className={inputCls+" bg-slate-50"}
            />
            <span className="text-xs text-slate-500 whitespace-nowrap">
              ({totalArea} sq ft)
            </span>
          </div>
        </div>
      </div>
    </div>

    {/* INSTALLATION CHARGES */}
    <div className="p-4 border border-slate-200 rounded-lg">
      <p className="font-medium text-[#0F172A]">Installation Charges</p>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <FormLabel>Base Installation Fee (₹)</FormLabel>
          <input
            type="number"
            value={formData.installationFee}
            onChange={(e)=>updateField("installationFee",Number(e.target.value))}
            className={inputCls}
          />
        </div>

        <div>
          <FormLabel>Installation Type</FormLabel>
          <select
            value={formData.installationType}
            onChange={(e)=>updateField("installationType",e.target.value)}
            className={selectCls}
          >
            <option value="standard">Standard</option>
            <option value="express">Express</option>
            <option value="premium">Premium</option>
          </select>
        </div>
      </div>
    </div>

    {/* MAINTENANCE CHARGES */}
    <div className="p-4 border border-slate-200 rounded-lg">
      <p className="font-medium text-[#0F172A]">
        Maintenance Charges (Optional)
      </p>

      <div className="grid grid-cols-2 gap-4 mt-3">
        <div>
          <FormLabel>Monthly Maintenance (₹)</FormLabel>
          <input
            type="number"
            value={formData.monthlyMaintenance}
            onChange={(e)=>updateField("monthlyMaintenance",Number(e.target.value))}
            className={inputCls}
          />
        </div>

        <div className="flex items-end">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.includeMaintenanceInPackage}
              onChange={(e)=>updateField("includeMaintenanceInPackage",e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">Include in package</span>
          </label>
        </div>
      </div>
    </div>

  </div>
</div>
    
      {/* CALCULATOR CARD */}
<div className="bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-200 rounded-lg p-5 shadow-sm">
  <h4 className="font-medium text-[#0F172A] mb-3 flex items-center gap-2">
    <span className="text-xl">🧮</span>
    Total Cost Calculator (30 days example)
  </h4>

  <div className="space-y-2 text-sm">

    {/* Base Rental */}
    <div className="flex justify-between">
      <span className="text-slate-700">
      Base rental (30 days @ ₹{Math.round(formData.pricePerDay * (1 - discount30 / 100)).toLocaleString()}/day)

      </span>
      <span className="font-medium">
       ₹{Math.round(formData.pricePerDay * (1 - discount30/100)).toLocaleString()}

      </span>
    </div>

    {/* Discount */}
    {discount30 > 0 && (
      <div className="flex justify-between text-xs text-green-700">
        <span>Discount ({discount30}% off)</span>
        <span>
          -₹{Math.round((formData.pricePerDay * 30) - baseRental30).toLocaleString()}
        </span>
      </div>
    )}

    {/* Printing */}
    <div className="flex justify-between">
      <span className="text-slate-700">
        Printing ({totalArea} sq ft @ ₹{formData.materialCostPerSqFt}/sq ft)
      </span>
      <span className="font-medium">
        ₹{Math.round(printingCost).toLocaleString()}
      </span>
    </div>

    {/* Installation */}
    <div className="flex justify-between">
      <span className="text-slate-700">Installation</span>
      <span className="font-medium">
        ₹{Math.round(formData.installationFee).toLocaleString()}
      </span>
    </div>

    {/* Maintenance */}
    {formData.includeMaintenanceInPackage && (
      <div className="flex justify-between">
        <span className="text-slate-700">Maintenance (1 month)</span>
        <span className="font-medium">
          ₹{Math.round(formData.monthlyMaintenance).toLocaleString()}
        </span>
      </div>
    )}

    {/* SUBTOTAL */}
    <div className="border-t border-blue-300 pt-2 mt-2">
      <div className="flex justify-between">
        <span className="text-slate-700">Subtotal</span>
        <span className="font-medium">
          ₹{Math.round(subtotal).toLocaleString()}
        </span>
      </div>

      <div className="flex justify-between">
        <span className="text-slate-700">GST (18%)</span>
        <span className="font-medium">
          ₹{Math.round(gst).toLocaleString()}
        </span>
      </div>

      <div className="flex justify-between font-bold text-lg mt-2 pt-2 border-t border-blue-300">
        <span className="text-[#0F172A]">Grand Total</span>
        <span className="text-[#4880FF]">
          ₹{Math.round(grandTotal).toLocaleString()}
        </span>
      </div>
    </div>
    
  </div>
  
</div>
 <div>
        <h3 className="font-medium text-[#0F172A] mb-4">
          Availability Management
        </h3>

        <div className="grid grid-cols-2 gap-4">

          <div>
            <FormLabel>Minimum Booking Duration</FormLabel>
            <input
              type="number"
              value={formData.minimumBookingDuration}
              onChange={(e)=>updateField("minimumBookingDuration",e.target.value)}
              className={inputCls}
            />
          </div>

          <div>
            <FormLabel>Maximum Booking Duration</FormLabel>
            <input
              type="number"
              value={formData.maximumBookingDuration}
              onChange={(e)=>updateField("maximumBookingDuration",e.target.value)}
              className={inputCls}
            />
          </div>

        </div>
      </div>

    </motion.div>
  );

    // ── STEP 5: Photos ──
 case 5:
  return (
    <motion.div
      key="step5"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >

      {/* PRIMARY PHOTOS */}
      <div>
        <h3 className="font-medium text-[#0F172A] mb-4">
          Primary Billboard Photos
        </h3>

        <label className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:border-[#4880FF] transition-colors cursor-pointer block">
          <div className="text-4xl mb-3">📸</div>
          <div className="font-medium mb-1">Drag and drop images here</div>
          <div className="text-sm text-slate-600 mb-3">or click to browse</div>

          <div className="inline-flex px-3 py-1.5 border border-slate-200 rounded text-sm">
            Choose Files
          </div>

          <div className="text-xs text-slate-500 mt-3">
            Recommended: 1920x1080px • JPG, PNG • Max 5MB per file
          </div>

          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handlePhotoUpload}
            className="hidden"
          />
        </label>

        {/* PREVIEW GRID */}
        {formData.uploadedPhotos.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mt-4">
            {formData.uploadedPhotos.map((file, i) => (
              <div key={i} className="relative group rounded-lg overflow-hidden border border-slate-200">
                <img
                  src={URL.createObjectURL(file)}
                  className="w-full h-32 object-cover"
                />

                <button
                  type="button"
                  onClick={() => removePhoto(i)}
                  className="absolute top-2 right-2 bg-red-500 text-white p-1.5 rounded-full opacity-0 group-hover:opacity-100 transition"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* PHOTO GUIDELINES */}
      <div>
        <h3 className="font-medium text-[#0F172A] mb-4">
          Photo Guidelines
        </h3>

        <div className="grid grid-cols-2 gap-3 text-sm">
          {[
            '☑ High resolution (min 1280x720)',
            '☑ Good lighting (no shadows/glare)',
            '☑ No obstructions in frame',
            '☑ Shows full billboard',
            '☑ Context/surroundings visible',
            '☑ Multiple angles provided'
          ].map((g,idx)=>(
            <div key={idx} className="flex items-center gap-2 p-2 bg-slate-50 rounded">
              <span className="text-slate-700">{g}</span>
            </div>
          ))}
        </div>
      </div>

      {/* AR VIEW */}
      <div>
        <h3 className="font-medium text-[#0F172A] mb-4">
          AR View Setup
        </h3>

        <label className="flex items-center gap-2 cursor-pointer mb-4">
          <input
            type="checkbox"
            checked={formData.enableARView}
            onChange={e => updateField('enableARView', e.target.checked)}
            className="w-4 h-4"
          />
          <span className="font-medium">Enable AR View feature</span>
        </label>

        <div className="p-4 bg-purple-50 border border-purple-200 rounded-lg">
          <div className="flex items-start gap-3">
            <div className="text-2xl">📱</div>
            <div className="flex-1">
              <div className="font-medium text-[#0F172A] mb-1">
                AR View Benefits
              </div>
              <ul className="text-sm text-slate-700 space-y-1">
                <li>• Clients can visualize their creative in real location</li>
                <li>• Increases booking conversion by 65%</li>
                <li>• Provides immersive preview experience</li>
                <li>• Reduces site visit requirements</li>
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* VIDEO TOUR */}
      <div>
        <h3 className="font-medium text-[#0F172A] mb-4">
          Video Tour (Optional)
        </h3>

        <div className="border-2 border-dashed border-slate-300 rounded-lg p-6 text-center">
          <div className="text-3xl mb-2">🎥</div>
          <div className="text-sm text-slate-600 mb-3">
            Upload a video walkthrough or 360° view
          </div>

          <div className="inline-flex px-3 py-1.5 border border-slate-200 rounded text-sm">
            Upload Video
          </div>

          <div className="text-xs text-slate-500 mt-2">
            MP4, MOV • Max 100MB • Recommended: 30-60 seconds
          </div>
        </div>
      </div>

    </motion.div>
  );

    // ── STEP 6: Review ──
 case 6:
  return (
    <motion.div
      key="step6"
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="space-y-6"
    >

      {/* SUCCESS HEADER */}
      <div className="bg-green-50 border border-green-200 rounded-lg p-4">
        <div className="flex items-center gap-3">
          <div className="text-2xl">✅</div>
          <div>
            <div className="font-medium text-green-900">
              All required fields completed
            </div>
            <div className="text-sm text-green-700">
              Your billboard is ready to be published
            </div>
          </div>
        </div>
      </div>

      {/* SUMMARY GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        {/* BASIC */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-medium text-[#0F172A] mb-3">
            Basic Information ✓
          </h4>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-slate-600">Billboard ID:</span>{" "}
              <span className="font-medium">{formData.billboardId}</span>
            </div>

            <div>
              <span className="text-slate-600">Name:</span>{" "}
              <span className="font-medium">{formData.name || "—"}</span>
            </div>

            <div>
              <span className="text-slate-600">Status:</span>{" "}
              <span className="px-2 py-0.5 bg-green-100 text-green-700 rounded text-xs">
                {formData.status.replace(/_/g," ")}
              </span>
            </div>
          </div>
        </div>

        {/* SPECIFICATIONS */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-medium text-[#0F172A] mb-3">
            Specifications ✓
          </h4>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-slate-600">Dimensions:</span>{" "}
              <span className="font-medium">
                {formData.width}×{formData.height} ft
              </span>
            </div>

            <div>
              <span className="text-slate-600">Media Type:</span>{" "}
              <span className="font-medium">
                {formData.mediaTypeName || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-600">Total Area:</span>{" "}
              <span className="font-medium">
                {totalArea} sq ft
              </span>
            </div>
          </div>
        </div>

        {/* LOCATION */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-medium text-[#0F172A] mb-3">
            Location ✓
          </h4>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-slate-600">City:</span>{" "}
              <span className="font-medium">
                {cities.find(c=>c.id===formData.city)?.name || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-600">Area:</span>{" "}
              <span className="font-medium">
                {formData.areaLocality || "—"}
              </span>
            </div>

            <div>
              <span className="text-slate-600">Impressions:</span>{" "}
              <span className="font-medium">
                {formData.dailyImpressions.toLocaleString()}/day
              </span>
            </div>
          </div>
        </div>

        {/* PRICING */}
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-4">
          <h4 className="font-medium text-[#0F172A] mb-3">
            Pricing ✓
          </h4>

          <div className="space-y-2 text-sm">
            <div>
              <span className="text-slate-600">Base Rate:</span>{" "}
              <span className="font-medium">
                ₹{formData.pricePerDay.toLocaleString()}/day
              </span>
            </div>

            <div>
              <span className="text-slate-600">30-day Rental:</span>{" "}
              <span className="font-medium">
                ₹{Math.round(baseRental30).toLocaleString()}
              </span>
            </div>

            <div>
              <span className="text-slate-600">Total (30 days):</span>{" "}
              <span className="font-bold text-[#4880FF]">
                ₹{Math.round(grandTotal).toLocaleString()}
              </span>
            </div>
          </div>
        </div>

      </div>

      {/* PUBLISH OPTIONS */}
      <div>
        <h3 className="font-medium text-[#0F172A] mb-3">
          Publishing Options
        </h3>

        <div className="space-y-4">

          {/* VISIBILITY */}
          <div className="flex gap-3">
            {(["private","public"] as const).map(v=>(
              <button
                key={v}
                type="button"
                onClick={()=>updateField("visibility",v)}
                className={cn(
                  "px-4 py-2 rounded-lg text-sm border",
                  formData.visibility===v
                    ? "border-[#4880FF] bg-blue-50 text-[#4880FF]"
                    : "border-slate-200 text-slate-600"
                )}
              >
                {v==="private" ? "🔒 Private" : "🌐 Public"}
              </button>
            ))}
          </div>

          {/* CHECKBOXES */}
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.makeFeatured}
              onChange={(e)=>updateField("makeFeatured",e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">
              Make this a featured billboard
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.notifyClients}
              onChange={(e)=>updateField("notifyClients",e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">
              Notify all registered clients
            </span>
          </label>

          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.postOnSocialMedia}
              onChange={(e)=>updateField("postOnSocialMedia",e.target.checked)}
              className="w-4 h-4"
            />
            <span className="text-sm">
              Post on social media
            </span>
          </label>

        </div>
      </div>

    </motion.div>
  );

    default: return null;
    }
  };
  // ─── MAIN RENDER ──────────────────────────────────

  return (
    <AnimatePresence>
      {isOpen && (<>
        {/* Backdrop */}
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="fixed inset-0 bg-black/20 backdrop-blur-sm z-50" />

        {/* Drawer */}
       <motion.div
  initial={{ x: '100%' }}
  animate={{ x: 0 }}
  exit={{ x: '100%' }}
  transition={{ type: 'spring', damping: 30, stiffness: 300 }}
  className={cn(
    poppins.className,
    "fixed right-0 top-0 bottom-0 w-full max-w-[95vw] sm:max-w-[90vw] md:max-w-3xl lg:max-w-4xl xl:max-w-5xl bg-white border-l border-slate-200 shadow-2xl z-50 flex flex-col"
  )}
>


          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200 bg-white flex-shrink-0">
            <div>
              <h2 className="text-xl font-bold text-[#0F172A]">{editBillboardId ? 'Edit Billboard' : 'Create New Billboard'}</h2>
              <p className="text-sm text-slate-500 mt-0.5">Step {currentStep} of {STEPS.length} — {STEPS[currentStep - 1].title} {STEPS[currentStep - 1].subtitle}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-slate-100 rounded-lg transition-colors"><X className="w-5 h-5 text-slate-600" /></button>
          </div>

         {/* Progress Indicator (Figma Style) */}
<div className="px-6 py-4 border-b border-slate-200 bg-slate-50">
  <div className="flex items-center justify-between mb-2">
    {STEPS.map((step, index) => {
      const stepIndex = index + 1;
      const done = completedSteps.includes(step.id);
      const active = currentStep === step.id;

      return (
        <div key={step.id} className="flex items-center flex-1">
          <div className="flex flex-col items-center flex-1">
            <div
              className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium transition-colors",
                active && "bg-[#4880FF] text-white",
                done && !active && "bg-green-500 text-white",
                !active && !done && "bg-slate-200 text-slate-500"
              )}
            >
              {done ? "✓" : stepIndex}
            </div>

            <div
              className={cn(
                "text-xs mt-2 text-center font-medium hidden md:block",
                active ? "text-[#4880FF]" : "text-slate-500"
              )}
            >
              {step.title} {step.subtitle}
            </div>
          </div>

          {index < STEPS.length - 1 && (
            <div
              className={cn(
                "h-0.5 flex-1 mx-2",
                completedSteps.includes(step.id)
                  ? "bg-green-500"
                  : "bg-slate-200"
              )}
            />
          )}
        </div>
      );
    })}
  </div>

  {/* Progress bar */}
  <div className="w-full h-1 bg-slate-200 rounded">
    <div
      className="h-1 bg-[#4880FF] rounded transition-all"
      style={{ width: `${(currentStep / STEPS.length) * 100}%` }}
    />
  </div>
</div>


          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6 pb-24">
            <AnimatePresence mode="wait">{renderStepContent()}</AnimatePresence>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-slate-200 bg-white flex-shrink-0">
            <div className="flex items-center gap-2">
              {currentStep > 1 && (
                <button type="button" onClick={handlePrevious} disabled={isSaving}
                  className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-[#0F172A] hover:bg-slate-50 transition-colors disabled:opacity-50">Previous</button>
              )}
              <button type="button" onClick={handleSaveDraft} disabled={isSaving}
                className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors disabled:opacity-50 flex items-center gap-2"><Save className="w-4 h-4" />Save Draft</button>
            </div>
            <button type="button" onClick={handleNext} disabled={isSaving}
              className="px-6 py-2.5 bg-[#4880FF] hover:bg-[#3D6FE8] text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50 flex items-center gap-2 shadow-sm">
              {isSaving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</>
                : currentStep === 6 ? <><Check className="w-4 h-4" /> Publish Billboard</>
                : <>Next Step <ChevronRight className="w-4 h-4" /></>}
            </button>
          </div>
        </motion.div>
      </>)}
    </AnimatePresence>
  );
}