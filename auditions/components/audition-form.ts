// Extended types for comprehensive audition creation

export interface ProjectDetails {
    // Basic Info
    filmTitle: string;
    productionHouse: string;
    genre: string[];
    language: string[];
    platform:
    | "Feature Film"
    | "Web Series"
    | "TV Serial"
    | "Short Film"
    | "Documentary"
    | "Commercial";

    // Production Info
    directorName: string;
    producerName: string;
    productionCompany: string;
    budgetRange: string;

    // Contact
    contactPerson: string;
    contactEmail: string;
    contactPhone: string;
    website?: string;

    // Project Description
    synopsis: string;
    projectStatus:
    | "Pre-Production"
    | "Production"
    | "Post-Production";
}

export interface CastRoleDetails {
    // Character Basics
    characterName: string;
    roleType:
    | "Lead"
    | "Supporting"
    | "Character Role"
    | "Background"
    | "Child Artist"
    | "Cameo"
    | "Special Appearance";
    screenTime: string;

    // Demographics
    gender:
    | "Male"
    | "Female"
    | "Non-Binary"
    | "Transgender"
    | "Any";
    playingAgeMin: number;
    playingAgeMax: number;
    actualAgeMin?: number;
    actualAgeMax?: number;

    // Physical Attributes
    heightMin?: string;
    heightMax?: string;
    bodyType: string[];
    complexion: string[];
    hairType: string[];
    hairColor: string[];
    facialFeatures: string;
    physique: string;

    // Appearance
    ethnicLook: string[];
    regionalLook: string;
    tattoos:
    | "Required"
    | "Acceptable"
    | "Not Allowed"
    | "No Preference";
    piercings:
    | "Required"
    | "Acceptable"
    | "Not Allowed"
    | "No Preference";

    // Character Details
    characterDescription: string;
    characterPersonality: string;
    characterBackground: string;
    characterArc: string;

    // Skills & Requirements
    actingExperience: string;
    languageProficiency: {
        language: string;
        level: "Native" | "Fluent" | "Conversational" | "Basic";
    }[];
    accentRequired: string[];
    specialSkills: {
        dancing?: { styles: string[]; level: string };
        singing?: { styles: string[]; level: string };
        martialArts?: { styles: string[]; level: string };
        sports?: { types: string[]; level: string };
        instruments?: { instruments: string[]; level: string };
        other?: string[];
    };

    // Additional
    drivingLicense: boolean;
    willingToRelocate: boolean;
    comfortLevel: {
        intimateScenes: boolean;
        actionSequences: boolean;
        stunts: boolean;
        animalInteraction: boolean;
        waterScenes: boolean;
        heightScenes: boolean;
    };
}

export interface CrewRoleDetails {
    // Position Info
    department: string;
    position: string;
    designation: string;
    reportingTo: string;

    // Experience
    minimumExperience: number;
    experienceLevel:
    | "Entry Level"
    | "Junior"
    | "Mid-Level"
    | "Senior"
    | "Expert";
    previousProjectTypes: string[];

    // Technical Skills
    softwareSkills: { software: string; proficiency: string }[];
    equipmentKnowledge: string[];
    technicalCertifications: string[];

    // Responsibilities
    roleResponsibilities: string[];
    deliverables: string[];
    teamSize?: number;

    // Portfolio Requirements
    portfolioRequired: boolean;
    showreelRequired: boolean;
    referencesRequired: boolean;
}

export interface AuditionProcess {
    // Registration
    registrationDeadline: string;
    slotsAvailable?: number;
    applicationFee?: string;

    // Audition Rounds
    totalRounds: number;
    rounds: {
        roundNumber: number;
        roundType:
        | "Online Submission"
        | "Self Tape"
        | "Offline Audition"
        | "Screen Test"
        | "Chemistry Test"
        | "Director Meeting";
        roundDescription: string;
        roundDate?: string;
        roundLocation?: string;
    }[];

    // Preparation
    scriptProvided: boolean;
    scenesCount?: number;
    preparationMaterial?: string;
    propsRequired: string[];
    wardrobeRequirements: string;

    // Location & Logistics
    auditionLocations: {
        city: string;
        venue: string;
        address: string;
        dates: string[];
        timeSlots: string[];
    }[];

    // Virtual Audition
    virtualAuditionPlatform?: string;
    virtualAuditionRequirements?: string[];

    // What to Bring
    documentsRequired: string[];
    photographsRequired: string[];
}

export interface ShootingSchedule {
    // Dates
    tentativeStartDate: string;
    tentativeEndDate: string;
    totalShootingDays: number;

    // Locations
    shootingLocations: {
        location: string;
        numberOfDays: number;
        accommodation: "Provided" | "Not Provided" | "Reimbursed";
    }[];

    // Schedule Details
    scheduleType:
    | "Continuous"
    | "Intermittent"
    | "Weekend Only"
    | "Flexible";
    workingHours: string;
    nightShifts: boolean;
    outdoorShooting: boolean;

    // Rehearsals
    rehearsalsRequired: boolean;
    rehearsalDays?: number;
    rehearsalLocation?: string;
    rehearsalStartDate?: string;
}

export interface CompensationPackage {
    // Payment Structure
    paymentType:
    | "Per Day"
    | "Per Call Sheet"
    | "Weekly"
    | "Monthly"
    | "Project Based"
    | "Profit Sharing"
    | "Deferred Payment";

    // Amount
    budgetDisclosed: boolean;
    minimumAmount?: string;
    maximumAmount?: string;
    fixedAmount?: string;
    negotiable: boolean;

    // Payment Terms
    paymentSchedule: string;
    advancePayment?: string;
    contractType:
    | "Daily Wage"
    | "Monthly Contract"
    | "Project Contract"
    | "Freelance";

    // Benefits & Perks
    benefits: {
        travelAllowance: boolean;
        travelDetails?: string;
        accommodation: boolean;
        accommodationDetails?: string;
        meals: boolean;
        mealDetails?: string;
        insurance: boolean;
        insuranceDetails?: string;
        medicalCoverage: boolean;
        perDiem: boolean;
        perDiemAmount?: string;
        transportationProvided: boolean;
        pickupDrop: boolean;
        gymMembership: boolean;
        otherBenefits?: string[];
    };

    // Additional Compensation
    bonusStructure?: string;
    overtimePayment?: string;
    holidayPayment?: string;

    // Rights & Royalties
    buyoutClause: boolean;
    royaltySharing: boolean;
    royaltyPercentage?: string;
    merchandisingRights: boolean;
}

export interface AdditionalTerms {
    // Contract Details
    contractDuration: string;
    exclusivityRequired: boolean;
    exclusivityDetails?: string;

    // Legal
    ndaRequired: boolean;
    backgroundVerification: boolean;
    referenceCheck: boolean;

    // Promotional
    promotionalActivities: boolean;
    promotionalDetails?: string;
    socialMediaRequirements?: string;
    publicAppearances?: string;

    // Medical & Safety
    covidProtocols: boolean;
    covidProtocolDetails?: string;
    vaccinationRequired: boolean;
    medicalCertificateRequired: boolean;
    insuranceProvided: boolean;

    // Commitment
    availabilityRequired: string;
    substituteAllowed: boolean;
    earlyTerminationClause: string;

    // Post Production
    dubbingRequired: boolean;
    promotionCommitment: string;

    // Special Clauses
    specialClauses?: string[];
    notesForApplicants?: string;
}

export interface CompleteAuditionForm {
    projectDetails: ProjectDetails;
    roleFor: "Cast" | "Crew";
    castRoleDetails?: CastRoleDetails;
    crewRoleDetails?: CrewRoleDetails;
    auditionProcess: AuditionProcess;
    shootingSchedule: ShootingSchedule;
    compensation: CompensationPackage;
    additionalTerms: AdditionalTerms;

    // Meta
    status: "Draft" | "Published" | "Closed";
    createdBy: string;
    createdDate: string;
    publishedDate?: string;
}