import { useGetServicesField, useRentalCategories } from "../api/queries";
import {
  baseService,
  equipmentByServiceConfig,
  genId,
  serviceConfig,
} from "../config/addStudio";
import {
  Booking,
  BookingStatus,
  DynSection,
  PaymentStatus,
  ServicePricing,
  StudioType,
} from "../types/addStudio";

export const buildServiceConfig = (type: StudioType) => {
  const init: Record<string, ServicePricing> = {};
  serviceConfig[type].forEach((s) => {
    const isMixMaster = type === "Audio" && s.key === "mix_mastering";
    const isMinuteReel =
      (type === "Audio" && s.key === "sound_design") ||
      (type === "Video" && s.key === "di_colourist");
    const isFullSuite =
      (type === "Audio" && s.key === "full_suite") ||
      s.key === "full_suite_video" ||
      s.key === "fullPipeline";

    init[s.key] = {
      enabled: false,
      rateType: isMixMaster
        ? "mix_master"
        : isMinuteReel
          ? "minute_reel"
          : "standard",
      hourlyRate: "",
      dayShiftRate: "",
      dayShiftDuration: "8",
      perMinuteRate: "",
      perReelRate: "",
      volumeDiscountTiers: [],
      fullPackageMaxDuration: "",
      fullPackagePrice: "",
      fullPackageDiscount: "",
      deliverables: [],
      mixFormats: isMixMaster
        ? [
            {
              id: "5.1",
              label: "5.1 Surround",
              enabled: false,
              hourlyRate: "",
              dayShiftRate: "",
              dayShiftDuration: "8",
              perMinuteRate: "",
              perReelRate: "",
              fullPackagePrice: "",
              fullPackageMaxDuration: "",
              fullPackageDiscount: "",
              volumeDiscountTiers: [],
              deliverables: [],
            },
            {
              id: "7.1",
              label: "7.1 Surround",
              enabled: false,
              hourlyRate: "",
              dayShiftRate: "",
              dayShiftDuration: "8",
              perMinuteRate: "",
              perReelRate: "",
              fullPackagePrice: "",
              fullPackageMaxDuration: "",
              fullPackageDiscount: "",
              volumeDiscountTiers: [],
              deliverables: [],
            },
            {
              id: "atmos",
              label: "Dolby Atmos",
              enabled: false,
              hourlyRate: "",
              dayShiftRate: "",
              dayShiftDuration: "8",
              perMinuteRate: "",
              perReelRate: "",
              fullPackagePrice: "",
              fullPackageMaxDuration: "",
              fullPackageDiscount: "",
              volumeDiscountTiers: [],
              deliverables: [],
            },
          ]
        : [],
      fullSuiteConfig: isFullSuite
        ? type === "Audio"
          ? {
              dubbing: {
                enabled: true,
                includedHours: "",
                includedDays: "",
                price: "",
              },
              songRecording: { enabled: true, songCount: "", price: "" },
              soundDesign: { enabled: true, maxMinutes: "", price: "" },
              mixMaster: {
                enabled: true,
                formats: [
                  {
                    id: "5.1",
                    label: "5.1 Surround",
                    enabled: true,
                    maxMinutes: "",
                    price: "",
                  },
                  {
                    id: "7.1",
                    label: "7.1 Surround",
                    enabled: false,
                    maxMinutes: "",
                    price: "",
                  },
                  {
                    id: "atmos",
                    label: "Dolby Atmos",
                    enabled: false,
                    maxMinutes: "",
                    price: "",
                  },
                ],
              },
            }
          : type === "Video"
            ? {
                offlineEditing: { enabled: true, totalHours: "", price: "" },
                diColorGrading: { enabled: true, totalMinutes: "", price: "" },
              }
            : undefined
        : undefined,
    };
  });

  return init;
};

const getMixFormats = () => [
  {
    id: "5.1",
    label: "5.1 Surround",
    ...baseService,
  },
  {
    id: "7.1",
    label: "7.1 Surround",
    ...baseService,
  },
  {
    id: "atmos",
    label: "Dolby Atmos",
    ...baseService,
  },
];

export const getFullSuiteConfig = () => ({
  dubbing: {
    enabled: true,
    includedHours: "",
    includedDays: "",
    price: "",
  },
  songRecording: {
    enabled: true,
    songCount: "",
    price: "",
  },
  soundDesign: {
    enabled: true,
    maxMinutes: "",
    price: "",
  },
  mixMaster: {
    enabled: true,
    formats: [
      {
        id: "5.1",
        label: "5.1 Surround",
        enabled: true,
        maxMinutes: "",
        price: "",
      },
      {
        id: "7.1",
        label: "7.1 Surround",
        enabled: false,
        maxMinutes: "",
        price: "",
      },
      {
        id: "atmos",
        label: "Dolby Atmos",
        enabled: false,
        maxMinutes: "",
        price: "",
      },
    ],
  },
});

export const buildFormData = (data: any, serviceFields: any, isEdit = false): FormData => {
  const formData = new FormData();

  // 🟢 Basic Details
  if (isEdit) {
    formData.append(
      "rental_item",
      JSON.stringify({
        category: data.studioType,
        services: data.subType,
        name: data.name,
        description: data.about,
        city: data.location,
        state: data.studioState,
      }),
    );
  } else {
    formData.append("rental_item[category]", data.studioType);
    formData.append("rental_item[services]", JSON.stringify(data.subType));
    formData.append("rental_item[name]", data.name);
    formData.append("rental_item[description]", data.about);
    formData.append("rental_item[city]", data.location);
    formData.append("rental_item[state]", data.studioState);
  }
  formData.append("response_time", data.responseTime);
  formData.append("established_year", data.establishedYear);

  // 🟡 Arrays
  formData.append("tags", JSON.stringify(data.selectedIntegrations));
  formData.append("amenities", JSON.stringify(data.features));

  // 🔵 Layouts (equipmentSections → layouts[])
  data.equipmentSections.forEach((section: any, i: number) => {
    const layout = {
      name: section.title,
      description: section.description || "",
      field_data: section.fields.reduce(
        (acc: Record<string, string>, f: any) => {
          acc[f.label] = f.value;
          return acc;
        },
        {},
      ),
      is_active: true,
    };

    formData.append(`layouts[${i}]`, JSON.stringify(layout));
  });

  let imageIndex = 0;
  let existingImageIndex = 0;
  data?.photos?.forEach((photo: any) => {
    if (photo?.file) {
      formData.append(`images[${imageIndex}]`, photo.file);
      imageIndex++;
    } else if (photo?.id) {
      formData.append(`existing_images[${existingImageIndex}]`, photo.id);
      existingImageIndex++;
    }
  });

  // 🔴 Pricing (services)
  let pricingIndex = 0;

  Object.entries(data.services).forEach(([key, service]: any) => {
    if (!service.enabled) return;
    const requiredService = serviceFields?.data?.results?.filter(
      (item: any) => item?.code === key,
    )?.[0];
    const rateType = (type: string) =>
      requiredService?.rate_type?.filter(
        (rate: any) => rate?.unit === type,
      )?.[0]?.id;

    formData.append(`pricing[${pricingIndex}][service]`, requiredService?.id);

    // Full package
    if (service.fullPackagePrice) {
      formData.append(
        `pricing[${pricingIndex}][full_movie_hour]`,
        service.fullPackageMaxDuration,
      );
      formData.append(
        `pricing[${pricingIndex}][full_movie_price]`,
        service.fullPackagePrice,
      );
    }

    // Rate Types
    const rateTypes = [];

    if (service.hourlyRate) {
      rateTypes.push({
        rate_type: rateType("hour"),
        price: service.hourlyRate,
      });
    }

    if (service.dayShiftRate) {
      rateTypes.push({
        rate_type: rateType("day"),
        price: service.dayShiftRate,
      });
    }

    if (service.perMinuteRate) {
      rateTypes.push({
        rate_type: rateType("minute"),
        price: service.perMinuteRate,
      });
    }

    if (service.perReelRate) {
      rateTypes.push({
        rate_type: rateType("reel"),
        price: service.perReelRate,
      });
    }

    let rateTypeIndex = 0;
    rateTypes.forEach((rate: any) => {
      if (rate.rate_type) {
        formData.append(
          `pricing[${pricingIndex}][rate_types][${rateTypeIndex}][rate_type]`,
          rate.rate_type,
        );
        formData.append(
          `pricing[${pricingIndex}][rate_types][${rateTypeIndex}][price]`,
          rate.price,
        );
        rateTypeIndex++;
      }
    });

    // Discounts
    service.volumeDiscountTiers?.forEach((d: any, j: number) => {
      formData.append(
        `pricing[${pricingIndex}][rate_types][0][discounts][${j}][discount_percent]`,
        d.percentOff,
      );
      formData.append(
        `pricing[${pricingIndex}][rate_types][0][discounts][${j}][value]`,
        d.days,
      );
    });

    // Deliverables
    service.deliverables?.forEach((d: any, j: number) => {
      formData.append(
        `pricing[${pricingIndex}][deliverables][${j}][name]`,
        d.heading,
      );
      formData.append(
        `pricing[${pricingIndex}][deliverables][${j}][description]`,
        d.description,
      );
      formData.append(
        `pricing[${pricingIndex}][deliverables][${j}][price]`,
        d.price,
      );
    });

    pricingIndex++;
  });

  // 🟣 Policies
  data.policies.forEach((p: any, i: number) => {
    formData.append(`policy[${i}][title]`, p.heading);
    formData.append(`policy[${i}][description]`, p.details);
  });

  return formData;
};

export function buildSectionsFromConfig(
  type: StudioType,
  services: string[],
): DynSection[] {
  const serviceEquipment = equipmentByServiceConfig[type];
  if (!serviceEquipment) return [];
  const sections: DynSection[] = [];
  const seenTitles = new Set<string>();
  for (const service of services) {
    const containers = serviceEquipment[service] || [];
    for (const container of containers) {
      if (!seenTitles.has(container.title)) {
        seenTitles.add(container.title);
        sections.push({
          id: genId(),
          title: container.title,
          subtitle: container.subtitle,
          fields: container.specs.map((s) => ({
            id: genId(),
            label: s.label,
            value: s.defaultValue,
          })),
          isCollapsed: false,
        });
      }
    }
  }
  return sections;
}

export function generateMockBookings(studioId: string): Booking[] {
  const clients = [
    {
      name: "Rahul Verma",
      email: "rahul@sonicsphere.in",
      phone: "+91 98765 43210",
      company: "Sonic Sphere Productions",
      project: "Album Mastering — Midnight Echoes",
    },
    {
      name: "Priya Deshmukh",
      email: "priya@vizcraft.co",
      phone: "+91 87654 32109",
      company: "VizCraft Studios",
      project: "TV Commercial — Tata Motors",
    },
    {
      name: "Arjun Mehta",
      email: "arjun@cinelux.in",
      phone: "+91 76543 21098",
      company: "CineLux Films",
      project: "Feature Film Post — Dharavi Dreams",
    },
    {
      name: "Sneha Iyer",
      email: "sneha@audiomint.com",
      phone: "+91 65432 10987",
      company: "AudioMint",
      project: "Podcast Recording — Tech Untold S3",
    },
    {
      name: "Vikram Singh",
      email: "vikram@pixelforge.co",
      phone: "+91 54321 09876",
      company: "PixelForge VFX",
      project: "VFX Compositing — Mythic Wars",
    },
    {
      name: "Ananya Das",
      email: "ananya@storyarc.in",
      phone: "+91 43210 98765",
      company: "StoryArc Media",
      project: "Documentary Score — Ganges Rising",
    },
    {
      name: "Kabir Joshi",
      email: "kabir@beatlab.in",
      phone: "+91 32109 87654",
      company: "BeatLab Records",
      project: "Hip-Hop EP — Street Cipher",
    },
    {
      name: "Meera Patel",
      email: "meera@adwave.co",
      phone: "+91 21098 76543",
      company: "AdWave Digital",
      project: "Radio Jingle — Flipkart Diwali",
    },
    {
      name: "Rohan Kapoor",
      email: "rohan@skyline.film",
      phone: "+91 10987 65432",
      company: "Skyline Productions",
      project: "Web Series ADR — Broken Silence",
    },
    {
      name: "Divya Sharma",
      email: "divya@harmonic.in",
      phone: "+91 99887 76655",
      company: "Harmonic Audio",
      project: "Audiobook — The Last Monsoon",
    },
  ];

  const engineers = [
    "Sanjay K.",
    "Ritika M.",
    "Farhan A.",
    "Kavitha S.",
    "Aditya R.",
  ];

  const statuses: BookingStatus[] = [
    "Confirmed",
    "Pending",
    "Completed",
    "Cancelled",
    "In Progress",
  ];
  const payStatuses: PaymentStatus[] = [
    "Paid",
    "Pending",
    "Partial",
    "Refunded",
  ];

  const dates = [
    "2026-02-03",
    "2026-02-05",
    "2026-02-07",
    "2026-02-08",
    "2026-02-10",
    "2026-02-11",
    "2026-02-12",
    "2026-02-14",
    "2026-02-16",
    "2026-02-18",
    "2026-02-20",
    "2026-02-22",
    "2026-02-24",
  ];

  const timeSlots = [
    { start: "09:00 AM", end: "12:00 PM", dur: "3 hrs" },
    { start: "10:00 AM", end: "02:00 PM", dur: "4 hrs" },
    { start: "01:00 PM", end: "05:00 PM", dur: "4 hrs" },
    { start: "02:00 PM", end: "06:00 PM", dur: "4 hrs" },
    { start: "06:00 PM", end: "10:00 PM", dur: "4 hrs" },
    { start: "09:00 AM", end: "06:00 PM", dur: "9 hrs" },
    { start: "10:00 AM", end: "01:00 PM", dur: "3 hrs" },
    { start: "03:00 PM", end: "08:00 PM", dur: "5 hrs" },
  ];

  const amounts = [
    3500, 7000, 10500, 14000, 15000, 28000, 31500, 45000, 60000, 80000,
  ];

  const notes = [
    "Client requested additional vocal booth setup. Engineer Sanjay confirmed.",
    "Full-day block with catering included. Priority client — handle with care.",
    "Rescheduled from Feb 1. Client needs Dolby Atmos room specifically.",
    "First-time client. Referred by Priya Deshmukh. Offer 10% introductory discount.",
    "Recurring weekly session. Auto-renews until March end.",
    "Late cancellation — 50% cancellation fee applied per policy.",
    "Equipment rental add-on: Neumann U87 + Apollo Twin. Added to invoice.",
    "Post-production mixing session. Client bringing external hard drive with stems.",
    "Live recording session. 6-piece band. Additional mics reserved.",
    "",
  ];

  // Generate deterministic bookings based on studioId hash
  const seed = studioId
    .split("")
    .reduce((acc, ch) => acc + ch.charCodeAt(0), 0);
  const count = 8 + (seed % 5); // 8–12 bookings per studio

  return Array.from({ length: count }, (_, i) => {
    const idx = (seed + i * 7) % clients.length;
    const client = clients[idx];
    const timeSlot = timeSlots[(seed + i * 3) % timeSlots.length];
    const status =
      i === 0
        ? "In Progress"
        : i < 3
          ? "Confirmed"
          : statuses[(seed + i * 5) % statuses.length];
    const payStat =
      status === "Cancelled"
        ? "Refunded"
        : status === "Completed"
          ? "Paid"
          : payStatuses[(seed + i * 2) % payStatuses.length];
    const amt = amounts[(seed + i * 4) % amounts.length];

    return {
      id: `BKG-${studioId.replace("STD-", "")}${String(i + 1).padStart(2, "0")}`,
      studioId,
      clientName: client.name,
      clientEmail: client.email,
      clientPhone: client.phone,
      clientCompany: client.company,
      projectName: client.project,
      date: dates[i % dates.length],
      startTime: timeSlot.start,
      endTime: timeSlot.end,
      duration: timeSlot.dur,
      amount: `₹${amt.toLocaleString("en-IN")}`,
      amountNum: amt,
      status,
      paymentStatus: payStat,
      notes: notes[(seed + i) % notes.length],
      createdAt: `2026-01-${String(15 + (i % 15)).padStart(2, "0")}`,
      engineer: engineers[(seed + i) % engineers.length],
    };
  });
}
