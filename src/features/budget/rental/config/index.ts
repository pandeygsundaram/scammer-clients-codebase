export const audioProjects = [
  {
    title: "RRR",
    role: "Full Sound Design & Mixing",
    year: "2022",
    image:
      "https://images.unsplash.com/photo-1761948245185-fc300ad20316?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxtb3ZpZSUyMHBvc3RlciUyMGFjdGlvbnxlbnwxfHx8fDE3NjUxODgzNDd8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
    description:
      "Complete Dolby Atmos mixing for the global blockbuster. Handled over 2000 tracks of audio including complex action sequences.",
    tags: ["Feature Film", "Dolby Atmos", "Action"],
    award: "National Film Award",
  },
  {
    title: "KGF Chapter 2",
    role: "Dubbing & SFX",
    year: "2022",
    image:
      "https://images.unsplash.com/photo-1626814026160-2237a95fc5a0?q=80&w=1000&auto=format&fit=crop",
    description:
      "Managed multi-language dubbing coordination for 5 languages. Created signature sound effects for high-octane sequences.",
    tags: ["Feature Film", "Multi-Language", "Sound Design"],
    award: "IRA Award",
  },
  {
    title: "Coke Studio Season 14",
    role: "Live Recording",
    year: "2023",
    image:
      "https://images.unsplash.com/photo-1493225255756-d9584f8606e9?q=80&w=1000&auto=format&fit=crop",
    description:
      "Primary recording facility for the season's hit tracks. Provided vintage microphone collection and analog preamps.",
    tags: ["Music", "Live Recording", "TV"],
  },
];

export const diProjects = [
  {
    title: "Kalki 2898 AD",
    role: "DI & Color Grading",
    year: "2024",
    image:
      "https://images.unsplash.com/photo-1536440136628-849c177e76a1?q=80&w=1080&auto=format&fit=crop",
    description:
      "Handled the complete color pipeline for this futuristic epic. Created distinct look vocabularies for different time periods and worlds.",
    tags: ["Feature Film", "HDR", "VFX Heavy"],
    award: "National Film Award",
  },
  {
    title: "Jawan",
    role: "Color Grading",
    year: "2023",
    image:
      "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?q=80&w=1080&auto=format&fit=crop",
    description:
      "Delivered high-contrast, stylized looks for high-octane action sequences. Worked closely with the DP to enhance the visual narrative.",
    tags: ["Feature Film", "Action", "Blockbuster"],
    award: "Apollo Award",
  },
  {
    title: "Made in Heaven S2",
    role: "Series Grading",
    year: "2023",
    image:
      "https://images.unsplash.com/photo-1594909122845-11baa439b7bf?q=80&w=1080&auto=format&fit=crop",
    description:
      "Maintained consistent visual tone across 7 episodes. Focused on rich skin tones and luxurious interior aesthetics.",
    tags: ["Web Series", "Drama", "4K HDR"],
    award: "OTT Award",
  },
];

export const audioAwards = [
  {
    title: "Best Sound Mixing",
    org: "National Film Awards",
    year: "2023",
    project: "RRR",
  },
  {
    title: "Excellence in Audio Post",
    org: "IRA Awards",
    year: "2022",
    project: "KGF 2",
  },
  {
    title: "Studio of the Year",
    org: "Pro Sound Middle East",
    year: "2021",
    project: "Overall",
  },
];

export const diAwards = [
  {
    title: "Best Colorist",
    org: "National Film Awards",
    year: "2023",
    project: "Kalki 2898 AD",
  },
  {
    title: "Outstanding Color Grading",
    org: "Apollo Awards",
    year: "2022",
    project: "Jawan",
  },
  {
    title: "Best Visual Style",
    org: "OTT Awards",
    year: "2023",
    project: "Made in Heaven",
  },
];

export const audioTeam = [
  {
    name: "Arjun Reddy",
    role: "Chief Sound Engineer",
    exp: "15+ Years",
    image:
      "https://images.unsplash.com/photo-1543060797-19e2654eb1b0?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxzb3VuZCUyMGVuZ2luZWVyJTIwd29ya2luZ3xlbnwxfHx8fDE3NjUyMjE5NDB8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
  {
    name: "Sarah Khan",
    role: "Studio Manager",
    exp: "8+ Years",
    image:
      "https://images.unsplash.com/photo-1641077818264-e09d3b9b4d3e?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxyZWNvcmRpbmclMjBzdHVkaW8lMjB0ZWFtfGVufDF8fHx8MTc2NTI1NDU4OHww&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral",
  },
];

export const diTeam = [
  {
    name: "Rohan Sharma",
    role: "Senior Colorist",
    exp: "12+ Years",
    image:
      "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?q=80&w=1080&auto=format&fit=crop",
  },
  {
    name: "Anita Roy",
    role: "DI Producer",
    exp: "10+ Years",
    image:
      "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?q=80&w=1080&auto=format&fit=crop",
  },
];

export const getDetails = (
  type: string,
  subType: string,
  productDetails?: any,
) => {
  const base = {
    intro:
      "Verified resource for professional film production. Maintained to industry standards with 24/7 support availability.",
    workList: [
      "RRR",
      "KGF Chapter 2",
      "Vikram",
      "Pushpa: The Rise",
      "Baahubali",
    ],
    specs: {} as any,
    pricing: {
      shift_8: 15000,
      shift_12: 22000,
      ot_hr: 3000,
      lockout: 85000,
      movie_pkg: 5000000,
      outputs: {} as any,
    },
  };

  if (subType === "Recording") {
    return {
      ...base,
      intro:
        "Dolby Atmos certified dubbing and mixing stage. Acoustically treated floating room designed for critical listening and professional broadcast deliverables.",
      badges: [
        "Dubbing",
        "SFX Design",
        "5.1 Surround",
        "7.1 Surround",
        "Dolby Atmos",
      ],
      recentWork: [
        { title: "RRR", type: "Feature Film", badge: "Blockbuster" },
        { title: "KGF Chapter 2", type: "Feature Film", badge: "Blockbuster" },
        { title: "Despacito Cover", type: "YouTube (10M+)", badge: "Viral" },
        { title: "Family Man S2", type: "Web Series", badge: "Amazon Prime" },
        { title: "Coke Studio", type: "Music Video", badge: "MTV" },
        { title: "Cred IPL Ad", type: "Commercial", badge: "TVC" },
        {
          title: "The Elephant Whisperers",
          type: "Short Film",
          badge: "Oscar Winner",
        },
      ],
      technical_details: {
        "Room Acoustics": {
          icon: "layout",
          description: "Precision-tuned environment for critical listening",
          items: [
            {
              label: "Studio Layout",
              value: "Double Booth (Control + Recording)",
            },
            { label: "Control Room", value: "20' x 15' (Diffused)" },
            { label: "Dubbing Booth", value: "12' x 10' (Floating Floor)" },
            {
              label: "Treatment",
              value: "Broadband Bass Traps, Skyline Diffusers",
            },
            { label: "Noise Rating", value: "NC-15 (Silent Environment)" },
          ],
        },
        "Microphones & Gear": {
          icon: "mic",
          description: "Industry standard capture chain",
          items: [
            {
              label: "Microphones",
              value: "Neumann U87 Ai, Sennheiser MKH 416, AKG C414",
            },
            { label: "Preamps", value: "Neve 1073 SPX, API 3124+" },
            { label: "Interface", value: "Avid MTRX Studio (Digilink)" },
            { label: "Recorder", value: "Pro Tools | HDX Core" },
          ],
        },
        "DAW & Software": {
          icon: "music",
          description: "Latest tools for modern workflow",
          items: [
            {
              label: "Primary DAW",
              value: "Avid Pro Tools Ultimate (Licensed)",
            },
            { label: "Secondary DAW", value: "Logic Pro X, Nuendo 12" },
            {
              label: "Plugins",
              value: "FabFilter, Waves Mercury, Altiverb 7, iZotope RX 10",
            },
          ],
        },
        Monitoring: {
          icon: "speaker",
          description: "Calibrated 7.1.4 immersive system",
          items: [
            { label: "Main Monitors", value: "Genelec 8351B (7.1.4 Atmos)" },
            { label: "Nearfield", value: "Yamaha NS-10M Studio" },
            { label: "Subwoofer", value: "Genelec 7380A SAM" },
            { label: "Headphones", value: "Beyerdynamic DT 770/990 Pro" },
          ],
        },
        "Facilities & Security": {
          icon: "shield",
          description: "Comfort and safety for long sessions",
          items: [
            { label: "Comfort", value: "Herman Miller Aeron, Private Lounge" },
            {
              label: "Amenities",
              value: "Pantry, High-Speed WiFi, Script Stand",
            },
            {
              label: "Security",
              value: "24/7 CCTV, Biometric Access, Cloud Backup",
            },
            { label: "Talkback", value: "Dedicated Controller with Cue Mix" },
          ],
        },
        "Workstation & Power": {
          icon: "cpu",
          description: "High-performance computing",
          items: [
            { label: "System", value: "Mac Pro Rack (M2 Ultra)" },
            { label: "Memory/Storage", value: "192GB RAM, 8TB NVMe RAID" },
            {
              label: "Displays",
              value: 'Dual Apple Studio Display + 65" Client TV',
            },
            {
              label: "Power",
              value: "20kVA Online UPS (Isolation Transformer)",
            },
          ],
        },
      },
      pricing: {
        // Dubbing Rates
        dubbing_hr: 2500,
        dubbing_day: 18000,
        dubbing_bulk_hr: 2000,
        dubbing_movie_pkg: 350000, // Est flat fee for logic

        // SFX Rates (Per Min)
        sfx_min: 1500,
        sfx_reel: 35000, // ~20 mins
        sfx_movie: 250000, // Capped ~150 mins

        // Mixing Rates
        mix_51_min: 2500,
        mix_51_reel: 45000,
        mix_51_movie: 350000,

        mix_71_min: 3500,
        mix_71_reel: 60000,
        mix_71_movie: 450000,

        mix_atmos_min: 5000,
        mix_atmos_reel: 85000,
        mix_atmos_movie: 600000,
        mix_movie_pkg: 500000,

        // Output Transfer Charges (By Service Type)
        service_outputs: {
          dubbing: {
            raw_mono_wav: 2500,
            combined_mix: 3500,
            sync_session: 5000,
          },
          sfx: {
            foley_stems: 5000,
            sfx_stems: 5000,
            combined_sfx_mix: 4000,
            sync_sfx_session: 8000,
          },
          mixing: {
            stereo_master: 5000,
            surround_51: 15000,
            surround_71: 25000,
            atmos: 50000,
            digital: 10000,
            dts: 12000,
          },
          full_suite: {
            atmos: 50000,
            dcp_master: 15000,
            ott_master: 20000,
            prores_master: 10000,
            stems_delivery: 15000,
          },
        },
      },
    };
  }

  if (subType === "DI/Color") {
    return {
      ...base,
      intro:
        "Professional color-grading suite designed for cinematic excellence. Features a dark, neutral grey environment with D65 calibrated lighting and industry-leading monitoring systems.",
      badges: ["Editing", "DI Colourist", "CG"],
      recentWork: [
        { title: "Kalki 2898 AD", type: "Feature Film", badge: "Blockbuster" },
        { title: "Jawan", type: "Feature Film", badge: "Hit" },
        {
          title: "Made in Heaven S2",
          type: "Web Series",
          badge: "Amazon Prime",
        },
        { title: "King of Kotha", type: "Feature Film", badge: "Pan-Indian" },
      ],
      technical_details: {
        "DI Room Environment": {
          icon: "layout",
          description: "Optimized for critical color assessment",
          items: [
            { label: "Walls", value: "Neutral Grey (18% Reflectance)" },
            { label: "Lighting", value: "D65 Bias Lighting (CRI 98+)" },
            { label: "Acoustics", value: "Soundproofed & Treated Booth" },
            { label: "Power", value: "20kVA Online UPS + Stabilizer" },
          ],
        },
        "Reference Monitoring": {
          icon: "monitor",
          description: "Industry-standard color accuracy",
          items: [
            {
              label: "Master Monitor",
              value: "Sony BVM-HX310 (Dual Layer LCD)",
            },
            { label: "Client Monitor", value: 'LG OLED C2 65" (Calibrated)' },
            { label: "Calibration", value: "DCI-P3 / Rec.2020 / HDR" },
            { label: "HDR Support", value: "Dolby Vision, HDR10, HLG" },
          ],
        },
        "Projection System": {
          icon: "film",
          description: "Theatrical grading environment",
          items: [
            { label: "Projector", value: "Barco 4K DCI-Compliant" },
            { label: "Screen", value: "Stewart Filmscreen (Microperf)" },
            { label: "Luminance", value: "48 nits / 14 fL (Cinema Standard)" },
            { label: "White Point", value: "DCI White (x 0.314, y 0.351)" },
          ],
        },
        "Software & Tools": {
          icon: "layers",
          description: "High-end grading pipeline",
          items: [
            { label: "Primary", value: "DaVinci Resolve Studio 18" },
            { label: "Secondary", value: "Baselight (On Request)" },
            { label: "Plugins", value: "NeatVideo, Sapphire, Boris FX" },
            { label: "Workflow", value: "ACES 1.3, RCM, Dolby Vision" },
          ],
        },
        "Workstation Specs": {
          icon: "cpu",
          description: "Real-time 8K playback capable",
          items: [
            { label: "System", value: "Mac Studio Ultra / Linux Supermicro" },
            { label: "GPU", value: "Dual RTX 4090 / M2 Ultra 76-core" },
            { label: "I/O", value: "Blackmagic DeckLink 8K Pro" },
            { label: "Storage", value: "200TB Shared NVMe Storage" },
          ],
        },
        "Input & Delivery": {
          icon: "hard-drive",
          description: "Complete format support",
          items: [
            { label: "Raw Formats", value: "ARRI, RED, Sony, Canon, BRAW" },
            { label: "Intermediate", value: "ProRes 4444, DNxHR, EXR" },
            { label: "Delivery", value: "DCP (2K/4K), IMF, ProRes Master" },
            { label: "Archiving", value: "LTO-9 Tape Backup" },
          ],
        },
      },
      pricing: {
        di_hr: 5000,
        di_day: 45000,
        di_movie: 1200000,
        service_outputs: {
          di: {
            ref_copy: 5000,
            censor_dcp: 15000,
            theatrical_2k: 25000,
            theatrical_4k: 45000,
            ott_master: 20000,
            satellite_mxf: 15000,
            dubbing_master: 10000,
            songs_4k: 5000,
          },
        },
      },
    };
  }

  if (subType === "Post-Production") {
    return {
      ...base,
      intro:
        "End-to-end post-production facility offering seamless Offline Editing and DI/Color Grading services. Designed for complete feature film and web series workflows under one roof.",
      badges: ["Editing", "DI Colourist", "Mastering", "Full Suite"],
      recentWork: [
        { title: "Kalki 2898 AD", type: "Feature Film", badge: "Blockbuster" },
        { title: "KGF Chapter 2", type: "Feature Film", badge: "Blockbuster" },
        { title: "Vikram", type: "Feature Film", badge: "Hit" },
        { title: "Jawan", type: "Feature Film", badge: "Hit" },
      ],
      features: [
        { icon: "check", label: "Integrated Workflow" },
        { icon: "monitor", label: "Dual Monitor Setup" },
        { icon: "wifi", label: "10GbE Network" },
        { icon: "zap", label: "Reliable UPS" },
        { icon: "layout", label: "Color Grading Suite" },
        { icon: "film", label: "Theatrical Projection" },
      ],
      technical_details: {
        "Post-Production Suite": {
          icon: "layout",
          description: "Integrated environment for Edit & Color",
          items: [
            { label: "Suites", value: "3 Offline Edit Rooms + 1 DI Theater" },
            { label: "Networking", value: "10GbE Connected Pipeline" },
            { label: "Storage", value: "500TB Shared NEXIS Storage" },
            { label: "Power", value: "Full Facility UPS Backup" },
          ],
        },
        "Editing Setup": {
          icon: "monitor",
          description: "High-performance Offline/Online systems",
          items: [
            { label: "Workstations", value: "Mac Studio M2 Ultra" },
            { label: "Software", value: "Avid Media Composer, Premiere Pro" },
            { label: "Monitors", value: "Dual GUI + Client Preview" },
            { label: "Audio", value: "Genelec Nearfield Monitoring" },
          ],
        },
        "DI & Grading": {
          icon: "film",
          description: "Theatrical standard color suite",
          items: [
            {
              label: "Grading System",
              value: "DaVinci Resolve Advanced Panel",
            },
            { label: "Reference", value: "Sony BVM-HX310 Master Monitor" },
            { label: "Projection", value: "Barco 4K DCI-Compliant" },
            { label: "Screen", value: "Stewart Filmscreen (Microperf)" },
          ],
        },
        Deliverables: {
          icon: "hard-drive",
          description: "Mastering for all formats",
          items: [
            { label: "Cinema", value: "DCP (2K/4K/3D), KDM Management" },
            { label: "OTT", value: "IMF Packages (Netflix/Amazon Spec)" },
            { label: "Broadcast", value: "MXF, Tape Playout" },
            { label: "Web", value: "Social Media Deliverables" },
          ],
        },
      },
      pricing: {
        // Editing Rates
        edit_hr: 2000,
        edit_day: 15000,
        edit_movie: 400000,

        // DI/Color Rates
        di_min: 8000,
        di_reel: 100000,
        di_movie: 1200000,
        di_hr: 5000,
        di_day: 45000,

        service_outputs: {
          editing: {
            project_backup: 5000,
            rough_cut: 2500,
            fine_cut: 5000,
            export_web: 2500,
            di_handover: 5000,
            master_ref: 10000,
            social_promo: 3000,
          },
          di: {
            ref_copy: 5000,
            censor_dcp: 15000,
            theatrical_2k: 25000,
            theatrical_4k: 45000,
            ott_master: 20000,
            satellite_mxf: 15000,
            dubbing_master: 10000,
            songs_4k: 5000,
          },
          full_suite: {
            dcp_master: 15000,
            ott_master: 20000,
            prores_master: 10000,
            master_ref: 10000,
            project_backup: 5000,
          },
        },
      },
    };
  }

  if (subType === "Editing") {
    return {
      ...base,
      intro:
        "Quiet and sound-treated edit room designed for long sessions. Features dual monitor setup, client preview, and reliable UPS/Internet infrastructure.",
      badges: ["Editing", "DI Colourist", "CG"],
      recentWork: [
        { title: "KGF Chapter 2", type: "Feature Film", badge: "Blockbuster" },
        { title: "Vikram", type: "Feature Film", badge: "Hit" },
        { title: "Leo", type: "Feature Film", badge: "Blockbuster" },
      ],
      features: [
        { icon: "check", label: "Quiet & Sound Treated" },
        { icon: "monitor", label: "Dual Monitor Setup" },
        { icon: "wifi", label: "Fast Internet" },
        { icon: "zap", label: "Reliable UPS" },
        { icon: "armchair", label: "Comfortable Seating" },
        { icon: "wind", label: "Silent AC" },
      ],
      technical_details: {
        "Editing System": {
          icon: "monitor",
          description: "High-performance Mac/PC Workstations",
          items: [
            {
              label: "Mac Environment",
              value: "Mac Studio M2 Ultra / Mac Pro",
            },
            {
              label: "PC Workstation",
              value: "16-core CPU, 64GB RAM, RTX 4090",
            },
            { label: "Displays", value: "Dual GUI Monitors + Client Preview" },
            { label: "Color Accuracy", value: "Rec.709 Calibrated" },
          ],
        },
        "Software Availability": {
          icon: "layers",
          description: "Industry standard NLEs",
          items: [
            { label: "Primary", value: "Avid Media Composer, Premiere Pro" },
            { label: "Secondary", value: "FCP X, DaVinci Resolve" },
            { label: "Plugins", value: "NeatVideo, Red Giant, Sapphire" },
            { label: "Graphics", value: "After Effects Link" },
          ],
        },
        "Storage & Media": {
          icon: "hard-drive",
          description: "Secure, high-speed pipeline",
          items: [
            { label: "Shared Storage", value: "High-speed NAS/SAN (10GbE)" },
            { label: "Local RAID", value: "NVMe SSD Workflow" },
            { label: "Backup", value: "Auto-sync + LTO Archiving" },
            { label: "Workflow", value: "Automated Proxy Creation" },
          ],
        },
        "Audio Monitoring": {
          icon: "speaker",
          description: "Clean stereo reference",
          items: [
            { label: "Monitors", value: "Yamaha HS5 / Genelec Nearfields" },
            { label: "Room", value: "Soundproofed & Treated" },
            { label: "Headphones", value: "Professional Studio Cans" },
            { label: "Channels", value: "Clean L/R Stereo Mix" },
          ],
        },
        "Import Support": {
          icon: "film",
          description: "Universal format compatibility",
          items: [
            { label: "Raw Formats", value: "ARRI, RED, Sony, Canon, BRAW" },
            { label: "Codecs", value: "ProRes, DNxHR, MXF, MP4" },
            { label: "Exchange", value: "XML, AAF, EDL Roundtrip" },
            { label: "Multicam", value: "Supported (Hardware Sync)" },
          ],
        },
      },
      pricing: {
        // Editing Rates
        edit_hr: 2000,
        edit_day: 15000,
        edit_movie: 400000, // Offline + Online

        // DI/Color Rates
        di_hr: 5000,
        di_day: 45000,
        di_movie: 1200000,

        service_outputs: {
          editing: {
            project_backup: 5000, // Offline Edit Timeline
            rough_cut: 2500, // Rough Cut
            fine_cut: 5000, // Fine Cut
            export_web: 2500, // H.264/H.265 Export
            di_handover: 5000, // XML/AAF to DI
            master_ref: 10000, // Master Reference File
            social_promo: 3000, // Social Media Promo
          },
          di: {
            ref_copy: 5000,
            censor_dcp: 15000,
            theatrical_2k: 25000,
            theatrical_4k: 45000,
            ott_master: 20000,
            satellite_mxf: 15000,
            dubbing_master: 10000,
            songs_4k: 5000,
          },
        },
      },
    };
  }

  // Fallback for others
  if (type === "Equipment") {
    return {
      ...base,
      intro:
        "Professional cinema camera package including all standard accessories.",
      specs: {
        hardware: "Camera Body + Cage",
        software: "Latest Firmware",
        storage: "2x Media Cards",
        monitors: "On-board Monitor",
      },
      pricing: {
        shift_8: 65000,
        shift_12: 85000,
        ot_hr: 8000,
        lockout: 120000,
        movie_pkg: 0,
        outputs: { tv: 0, ott: 0, censor: 0 },
      },
    };
  }
  return base;
};

export const audioSpecsGrid = {
  "Sound Design & Libraries": {
    icon: "volume-2",
    description: "Comprehensive SFX creation tools",
    items: [
      {
        label: "Libraries",
        value: "SoundIdeas, Boom, Hollywood Edge (20TB+)",
      },
      {
        label: "Synthesis",
        value: "Krotos Weaponiser, Serum, Traveller",
      },
      {
        label: "Field Gear",
        value: "Zoom F8n Pro + Sennheiser MKH 8050",
      },
      {
        label: "Restoration",
        value: "iZotope RX 10 Advanced, Cedar DNS",
      },
    ],
  },
  "Foley Studio Specs": {
    icon: "mic",
    description: "Dedicated pits and props for organic sound",
    items: [
      {
        label: "Surfaces",
        value: "Gravel, Dirt, Wood, Marble, Water Pit",
      },
      {
        label: "Props",
        value: "Extensive Shoes, Cloth, Kitchen, Industrial",
      },
      {
        label: "Mics",
        value: "Neumann KMR 81i, Sennheiser MKH 416",
      },
      {
        label: "Pits",
        value: "Custom isolated pits with varying depths",
      },
    ],
  },
  "Mixing & Mastering Suite": {
    icon: "layers",
    description: "Dolby Atmos Premier Certified Stage",
    items: [
      {
        label: "Console",
        value: "Avid S6 M40 Control Surface",
      },
      {
        label: "Formats",
        value: "Dolby Atmos, 7.1, 5.1, Stereo",
      },
      {
        label: "Processing",
        value: "Dolby RMU + Trinnov Optimizer",
      },
      {
        label: "Compliance",
        value: "Netflix, Amazon, Broadcast (LUFS)",
      },
    ],
  },
  "Import & Deliverables": {
    icon: "zap",
    description: "Secure transfer and mastering formats",
    items: [
      {
        label: "Input Formats",
        value: "AAF, OMF, XML, Reference Video",
      },
      {
        label: "Deliverables",
        value: "ADM BWF (Atmos), 5.1 Print, Stems",
      },
      {
        label: "Transfer",
        value: "Aspera / Signiant High-Speed Server",
      },
      {
        label: "Archiving",
        value: "LTO-8 Tape Backup (5 Years)",
      },
    ],
  },
  "Storage & Media Infrastructure": {
    icon: "storage",
    description: "High-speed shared production storage",
    items: [
      {
        label: "Shared Storage",
        value: "Avid NEXIS | E4 (120TB)",
      },
      { label: "Network", value: "10GbE Fiber to Desktop" },
      {
        label: "Asset Mgmt",
        value: "Soundminer Server + 5 Clients",
      },
      {
        label: "Remote",
        value: "Source-Connect Pro X, Zoom Rooms",
      },
    ],
  },
};

export const audioServices = [
  {
    id: "svc-dubbing",
    label: "Dubbing / Voice-Over",
  },
  { id: "svc-sfx", label: "SFX / Foley Design" },
  { id: "svc-mix51", label: "5.1 Surround Mix" },
  { id: "svc-mix71", label: "7.1 Surround Mix" },
  { id: "svc-atmos", label: "Dolby Atmos Mix" },
  {
    id: "svc-songs",
    label: "Song Recording & Mix",
  },
  { id: "svc-adr", label: "ADR / Sync Sound" },
  {
    id: "svc-full",
    label: "Full Audio Suite (Bundle)",
  },
];

export const diServices = [
  { id: "svc-di", label: "DI / Color Grading" },
  {
    id: "svc-hdr",
    label: "HDR Grading (Dolby Vision)",
  },
  { id: "svc-sdr", label: "SDR Trim Pass" },
  {
    id: "svc-dailies",
    label: "On-Set Dailies / LUT",
  },
  { id: "svc-conform", label: "Conform & Online" },
  { id: "svc-master", label: "DCP Mastering" },
];

export const postProductionServices = [
  { id: "svc-offline", label: "Offline Editing" },
  { id: "svc-online", label: "Online / Conform" },
  { id: "svc-di", label: "DI / Color Grading" },
  { id: "svc-hdr", label: "HDR / Dolby Vision" },
  {
    id: "svc-master",
    label: "DCP / OTT Mastering",
  },
  { id: "svc-promo", label: "Promo / Trailer Cut" },
  {
    id: "svc-full",
    label: "Full Post Suite (Bundle)",
  },
];

export const editingServices = [
  { id: "svc-offline", label: "Offline Editing" },
  { id: "svc-online", label: "Online / Conform" },
  { id: "svc-rough", label: "Rough Cut Assembly" },
  {
    id: "svc-fine",
    label: "Fine Cut / Locked Edit",
  },
  { id: "svc-promo", label: "Promo / Trailer Cut" },
  { id: "svc-di", label: "DI Handover (XML/AAF)" },
];
