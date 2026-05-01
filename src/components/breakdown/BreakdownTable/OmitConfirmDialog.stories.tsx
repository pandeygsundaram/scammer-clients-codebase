import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import OmitConfirmDialog from './OmitConfirmDialog';

const meta = {
  title: 'Breakdown/OmitConfirmDialog',
  component: OmitConfirmDialog,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    visible: true,
    count: 1,
    onClose: fn(),
    onConfirm: fn(),
  },
} satisfies Meta<typeof OmitConfirmDialog>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleScene: Story = {
  args: { count: 1 },
};

export const MultipleScenes: Story = {
  args: { count: 4 },
};
