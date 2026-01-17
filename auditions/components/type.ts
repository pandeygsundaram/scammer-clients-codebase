// Type definitions for Film Production Audition Management System

export type RoleType = 'Lead' | 'Supporting' | 'Background' | 'Child Artist' | 'Others';
export type Gender = 'Male' | 'Female' | 'Both';
export type AuditionType = 'Online' | 'Offline';
export type PaymentTerms = 'Per Call Sheet' | 'Monthly' | 'Complete Movie' | 'Final Payment';
export type ApplicationStatus = 'New' | 'Shortlisted' | 'Audition Scheduled' | 'Callback' | 'Selected' | 'Rejected';
export type DepartmentType = 'Acting' | 'Direction' | 'Cinematography' | 'Production' | 'Art' | 'Costume' | 'Makeup' | 'Sound' | 'Editing' | 'VFX';

export interface FilmProject {
    id: string;
    title: string;
    productionHouse: string;
    producerName: string;
    contactEmail: string;
    contactPhone: string;
    description: string;
    createdDate: string;
}

export interface AuditionRole {
    id: string;
    projectId: string;
    projectTitle: string;

    // Role Details
    roleFor: 'Cast' | 'Crew';
    department: DepartmentType;
    sector: string;
    roleType: RoleType;
    gender: Gender;
    playingAgeMin: number;
    playingAgeMax: number;
    roleName: string;
    roleDescription: string;
    specifications: string;
    experience: string;

    // Audition Details
    auditionType: AuditionType;
    auditionLocation: string;
    auditionDateFrom: string;
    auditionDateTo: string;
    shootingLocation: string;
    shootingDateFrom: string;
    shootingDateTo: string;
    numberOfShootingDays: number;

    // Compensation
    paymentTerms: PaymentTerms;
    paymentAmount: string;
    convenience: string;
    isInternship: boolean;

    // Metadata
    status: 'Draft' | 'Published' | 'Closed';
    applicationCount: number;
    createdDate: string;
    publishedDate?: string;
}

export interface Application {
    id: string;
    auditionRoleId: string;
    roleName: string;
    projectTitle: string;

    // Applicant Details
    applicantName: string;
    applicantEmail: string;
    applicantPhone: string;
    applicantPhoto: string;
    age: number;
    gender: string;
    location: string;
    experience: string;

    // Application Details
    portfolioLink?: string;
    videoLink?: string;
    resume?: string;
    coverLetter: string;

    // Status
    status: ApplicationStatus;
    appliedDate: string;
    lastUpdated: string;
    rating?: number;
    notes?: string;
}

export interface TalentProfile {
    id: string;
    name: string;
    email: string;
    phone: string;
    photo: string;
    type: 'Cast' | 'Crew';

    // Personal Details
    age: number;
    gender: string;
    location: string;

    // Professional Details
    department: DepartmentType;
    experience: string;
    skills: string[];
    portfolioLink?: string;
    resume?: string;

    // Indian Film Industry Specifics
    unionMembership?: string[];
    languages?: string[];
    willingToTravel?: boolean;
    passportValid?: boolean;
    dietaryPreference?: 'Veg' | 'Non-Veg' | 'Vegan' | 'Jain';
    dailyRate?: string;

    // Cast Specific Attributes
    height?: string;
    weight?: string;
    eyeColor?: string;
    hairColor?: string;
    complexion?: string;

    // Stats
    totalApplications: number;
    selectedCount: number;
    rating: number;

    // Metadata
    joinedDate: string;
    lastActive: string;
}

export interface TeamMember {
    id: string;
    name: string;
    email: string;
    role: 'Producer' | 'Casting Director' | 'Assistant Director' | 'Production Manager' | 'Admin';
    photo: string;
    phone: string;
    permissions: string[];
    joinedDate: string;
    status: 'Active' | 'Inactive';
}
