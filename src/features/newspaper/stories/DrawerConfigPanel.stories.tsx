import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import { DrawerConfigPanel } from "../components/detail-drawer/DrawerConfigPanel";



const meta: Meta<typeof DrawerConfigPanel> = {
  title: "Marketplace/DrawerConfigPanel",
  component: DrawerConfigPanel,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof DrawerConfigPanel>;

const positions = [
  { id: "front", name: "Front Page", price_multiplier: "1.5" },
  { id: "back", name: "Back Page", price_multiplier: "1.3" },
  { id: "main", name: "Main Page", price_multiplier: "1.0" },
];

const dailyPricing = [
  { id: "mon", day: "Monday", price_multiplier: "1.0" },
  { id: "tue", day: "Tuesday", price_multiplier: "1.0" },
  { id: "wed", day: "Wednesday", price_multiplier: "1.1" },
  { id: "thu", day: "Thursday", price_multiplier: "1.0" },
  { id: "fri", day: "Friday", price_multiplier: "1.2" },
  { id: "sat", day: "Saturday", price_multiplier: "1.4" },
  { id: "sun", day: "Sunday", price_multiplier: "1.5" },
];

const formatData = {
  id: "full-page",
  name: "Full Page",
  category: "Full Page",
  price: "25000",
  dimensions: "33 x 52",
  format_type: "standard",
};

const customDimensions = [
  {
    id: "custom-1",
    length: "10",
    width: "8",
    price: "12000",
  },
  {
    id: "custom-2",
    length: "15",
    width: "12",
    price: "18000",
  },
];

const issuePricing = [
  {
    id: "issue-1",
    name: "June 2026",
    start_date: "2026-06-05",
    end_date: null,
    status: "upcoming",
    price_multiplier: "1.20",
  },
  {
    id: "issue-2",
    name: "July 2026",
    start_date: "2026-07-05",
    end_date: null,
    status: "upcoming",
    price_multiplier: "1.10",
  },
];

const Template = (args: any) => {
  const [selectedPosition, setSelectedPosition] = useState(args.selectedPosition);
  const [selectedIssueIds, setSelectedIssueIds] = useState<string[]>(
    args.selectedIssueIds ?? []
  );

  return (
    <div className="h-screen max-w-[420px] border-r bg-white">
      <DrawerConfigPanel
        {...args}
        selectedPosition={selectedPosition}
        selectedPositionData={positions.find((p) => p.id === selectedPosition) as any}
        selectedIssueIds={selectedIssueIds}
        onSelectPosition={setSelectedPosition}
        onToggleIssue={(id) =>
          setSelectedIssueIds((prev) =>
            prev.includes(id)
              ? prev.filter((item) => item !== id)
              : [...prev, id]
          )
        }
      />
    </div>
  );
};

export const NewspaperConfig: Story = {
  render: Template,
  args: {
    mediaType: "newsagency",
    isLoading: false,
    isCustomSelected: false,
    allCustomDimensions: customDimensions,
    selectedCustomDim: null,
    selectedCustomDimIdx: -1,
    selectedFormatData: formatData as any,
    positions: positions as any,
    selectedPosition: "front",
    dailyPricing: dailyPricing as any,
    deadlines: [],
    selectedDays: ["Monday", "Wednesday"],
    selectedBookingDates: ["2026-06-01"],
    specialDays: [],
    priceSummary: {
      baseAmount: 25000,
      gstAmount: 4500,
      totalWithGst: 29500,
    },
    isBookDisabled: false,
    onSelectCustomDim: (index) => console.log("Custom dim", index),
    onToggleBookingDate: (date) => console.log("Booking date", date),
    getDayPrice: () => ({ price: 25000, multiplier: 1 }),
    onAddToCart: () => console.log("Add to cart"),
    onRequestQuote: () => console.log("Request quote"),
  },
};

export const MagazineConfig: Story = {
  render: Template,
  args: {
    mediaType: "magazine",
    isLoading: false,
    isCustomSelected: false,
    allCustomDimensions: customDimensions,
    selectedCustomDim: null,
    selectedCustomDimIdx: -1,
    selectedFormatData: formatData as any,
    positions: positions as any,
    selectedPosition: "front",
    dailyPricing: dailyPricing as any,
    deadlines: [],
    selectedDays: [],
    selectedBookingDates: [],
    specialDays: [],
    issuePricing: issuePricing as any,
    selectedIssueIds: ["issue-1"],
    getIssuePrice: () => ({ price: 45000, multiplier: 1.2 }),
    priceSummary: {
      baseAmount: 45000,
      gstAmount: 8100,
      totalWithGst: 53100,
    },
    isBookDisabled: false,
    onSelectCustomDim: (index) => console.log("Custom dim", index),
    onToggleBookingDate: (date) => console.log("Booking date", date),
    getDayPrice: () => ({ price: 45000, multiplier: 1 }),
    onAddToCart: () => console.log("Add to cart"),
    onRequestQuote: () => console.log("Request quote"),
  },
};