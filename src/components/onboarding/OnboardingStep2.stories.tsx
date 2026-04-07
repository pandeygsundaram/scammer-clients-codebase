import type { Meta, StoryObj } from "@storybook/react";
import { OnboardingStep2 } from "./OnboardingStep2";

const meta: Meta<typeof OnboardingStep2> = {
  title: "Onboarding/OnboardingStep2",
  component: OnboardingStep2,
  parameters: {
    layout: "fullscreen",
  },
};

export default meta;
type Story = StoryObj<typeof OnboardingStep2>;

const mockDepartments = [
  { id: "1", name: "Camera & Lighting" },
  { id: "2", name: "Art & Aesthetics" },
  { id: "3", name: "Production & Logistics" },
];

const mockRoles = [
  { id: "1", name: "Director of Photography" },
  { id: "2", name: "Focus Puller" },
  { id: "3", name: "DIT" },
  { id: "other", name: "Other (Specify)", is_other: true },
];

const mockServices = [
  { id: "s1", name: "Professional Studio", description: "Fully equipped filming space" },
  { id: "s2", name: "VFX & Post", description: "CGI and editing services" },
  { id: "s3", name: "Catering", description: "On-set food and drinks" },
  { id: "s4", name: "Security", description: "Bouncers and crowd control" },
];

const pageVariants = {
  enter: { opacity: 0 },
  center: { opacity: 1 },
  exit: { opacity: 0 },
};

export const CastCrewMode: Story = {
  args: {
    category: {
      name: "Cast & Crew Talents",
      shortName: "Cast & Crew",
      isCastCrew: true,
      isMultiSelect: false,
      detailed_description: "Connect with the best set technicians and actors in the industry.",
    },
    departments: mockDepartments,
    selectedDepartmentId: "1",
    isDeptOpen: false,
    onToggleDept: () => console.log("Toggle Dept"),
    onSelectDept: (dept) => console.log("Select Dept:", dept),
    roles: mockRoles,
    selectedRoleIds: [],
    isRoleOpen: false,
    onToggleRole: () => console.log("Toggle Role"),
    onSelectRole: (role) => console.log("Select Role:", role),
    showOtherInput: false,
    otherValue: "",
    onOtherChange: (val) => console.log("Other change:", val),
    services: [],
    selectedServiceIds: [],
    onToggleService: (id) => console.log("Toggle service:", id),
    canConfirm: false,
    onConfirm: () => console.log("Confirm"),
    variants: pageVariants,
  },
};

export const ServicesMode: Story = {
  args: {
    category: {
      name: "Rental Vendors",
      shortName: "Rentals",
      isCastCrew: false,
      isMultiSelect: true,
      detailed_description: "Discover and rent high-end cinema equipment from verified vendors.",
    },
    departments: [],
    selectedDepartmentId: null,
    isDeptOpen: false,
    onToggleDept: () => console.log("Toggle Dept"),
    onSelectDept: (dept) => console.log("Select Dept:", dept),
    roles: [],
    selectedRoleIds: [],
    isRoleOpen: false,
    onToggleRole: () => console.log("Toggle Role"),
    onSelectRole: (role) => console.log("Select Role:", role),
    showOtherInput: false,
    otherValue: "",
    onOtherChange: (val) => console.log("Other change:", val),
    services: mockServices,
    selectedServiceIds: ["s1", "s2"],
    onToggleService: (id) => console.log("Toggle service:", id),
    canConfirm: true,
    onConfirm: () => console.log("Confirm"),
    variants: pageVariants,
  },
};
