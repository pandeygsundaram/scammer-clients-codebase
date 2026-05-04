import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import AssignCastModal from './AssignCastModal';

const mockCast = [
  { id: '1', name: 'Rajesh Kumar' },
  { id: '2', name: 'Priya Sharma' },
  { id: '3', name: 'Arjun Singh' },
  { id: '4', name: 'Meera Patel' },
];

const meta = {
  title: 'Breakdown/AssignCastModal',
  component: AssignCastModal,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  argTypes: {
    selectedCastIds: { control: false },
  },
  args: {
    open: true,
    onClose: fn(),
    castList: [],
    selectedCastIds: new Set<string>(),
    onToggleCast: fn(),
    castSearch: '',
    onSearchChange: fn(),
    showAddInline: false,
    onToggleAddInline: fn(),
    newCastName: '',
    onNewCastNameChange: fn(),
    onCreateCast: fn(),
    tagAllMentionsChecked: false,
    onTagAllMentionsChange: fn(),
    assigning: false,
    onApply: fn(),
  },
} satisfies Meta<typeof AssignCastModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithCast: Story = {
  args: { castList: mockCast },
};

export const WithSelectedCast: Story = {
  args: { castList: mockCast, selectedCastIds: new Set(['1', '3']) },
};

export const AddingCast: Story = {
  args: { castList: mockCast, showAddInline: true, newCastName: 'Vikram' },
};

export const Assigning: Story = {
  args: { castList: mockCast, selectedCastIds: new Set(['1', '2']), assigning: true },
};
