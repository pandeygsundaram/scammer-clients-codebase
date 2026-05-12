import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { DeleteElementsModal } from './DeleteElementsModal';

const meta = {
  title: 'Breakdown/Elements/DeleteElementsModal',
  component: DeleteElementsModal,
  parameters: { layout: 'fullscreen' },
  args: {
    isDeleting: false,
    onConfirm: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof DeleteElementsModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SingleElement: Story = {
  args: { count: 1 },
};

export const MultipleElements: Story = {
  args: { count: 6 },
};

export const Deleting: Story = {
  args: {
    count: 3,
    isDeleting: true,
  },
};
