import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { SelectionDropdown } from './SelectionDropdown';
import type { ElementItem } from '@/types/breakdown';

const mockElements: ElementItem[] = [
  { id: 'el-1', name: 'Cast', default_color: '#3B82F6' },
  { id: 'el-2', name: 'Props', default_color: '#10B981' },
  { id: 'el-3', name: 'Wardrobe', default_color: '#F59E0B' },
  { id: 'el-4', name: 'Location', default_color: '#EF4444' },
  { id: 'el-5', name: 'Vehicles', default_color: '#8B5CF6' },
];

const meta = {
  title: 'Breakdown/Tagger/SelectionDropdown',
  component: SelectionDropdown,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    visible: true,
    top: 0,
    left: 0,
    text: 'John',
    elements: mockElements,
    selectedCategoryId: null,
    tagAllMentions: false,
    submitting: false,
    onClose: fn(),
    onSelectCategory: fn(),
    onTagAllChange: fn(),
    onSubmit: fn(),
  },
} satisfies Meta<typeof SelectionDropdown>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCategorySelected: Story = {
  args: { selectedCategoryId: 'el-1' },
};

export const TagAllMentions: Story = {
  args: { selectedCategoryId: 'el-1', tagAllMentions: true },
};

export const Submitting: Story = {
  args: { selectedCategoryId: 'el-2', submitting: true },
};

export const Hidden: Story = {
  args: { visible: false },
};
