import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import AssignLocationModal from './AssignLocationModal';

const mockLocations = [
  { id: '1', name: 'Bangalore Studio' },
  { id: '2', name: 'Hyderabad Outdoors' },
  { id: '3', name: 'Mumbai Beach' },
  { id: '4', name: 'Delhi Office' },
];

const meta = {
  title: 'Breakdown/AssignLocationModal',
  component: AssignLocationModal,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    onClose: fn(),
    locations: [],
    selectedLocation: null,
    onSelectLocation: fn(),
    locationSearch: '',
    onSearchChange: fn(),
    showAddInline: false,
    onToggleAddInline: fn(),
    newLocationName: '',
    onNewLocationNameChange: fn(),
    newLocationUrl: '',
    onNewLocationUrlChange: fn(),
    onCreateLocation: fn(),
    onUpdateLocation: fn(),
    onDeleteLocation: fn(),
    replaceExisting: false,
    onReplaceExistingChange: fn(),
    assigning: false,
    savingLocationId: null,
    deletingLocationId: null,
    onApply: fn(),
  },
} satisfies Meta<typeof AssignLocationModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithLocations: Story = {
  args: { locations: mockLocations },
};

export const WithSelectedLocation: Story = {
  args: { locations: mockLocations, selectedLocation: '2' },
};

export const AddingLocation: Story = {
  args: {
    locations: mockLocations,
    showAddInline: true,
    newLocationName: 'Chennai Beach',
    newLocationUrl: 'https://maps.google.com/?q=Chennai+Beach',
  },
};

export const Assigning: Story = {
  args: { locations: mockLocations, selectedLocation: '1', assigning: true },
};
