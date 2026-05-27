import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import CustomizeColumnsModal, { type ColumnKey } from './CustomizeColumnsModal';

const ALL_ON: Record<ColumnKey, boolean> = {
  sceneSetting: true,
  description: true,
  castId: true,
  shootLocation: true,
  pageCount: true,
  elements: true,
  notes: true,
  preview: true,
};

const meta = {
  title: 'Breakdown/BreakdownTable/CustomizeColumnsModal',
  component: CustomizeColumnsModal,
  parameters: { layout: 'fullscreen' },
  args: {
    onChange: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof CustomizeColumnsModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AllEnabled: Story = {
  args: {
    visibleColumns: ALL_ON,
  },
};

export const SomeHidden: Story = {
  args: {
    visibleColumns: {
      ...ALL_ON,
      notes: false,
      castId: false,
      preview: false,
    },
  },
};

export const MinimalColumns: Story = {
  args: {
    visibleColumns: {
      sceneSetting: true,
      description: true,
      castId: false,
      shootLocation: false,
      pageCount: true,
      elements: false,
      notes: false,
      preview: false,
    },
  },
};
