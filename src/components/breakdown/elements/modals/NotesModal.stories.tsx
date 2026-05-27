import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { NotesModal } from './NotesModal';

const meta = {
  title: 'Breakdown/Elements/NotesModal',
  component: NotesModal,
  parameters: { layout: 'fullscreen' },
  args: {
    onChange: fn(),
    onSave: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof NotesModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {
  args: {
    elementName: 'Hero Sword',
    value: '',
  },
};

export const WithExistingNote: Story = {
  args: {
    elementName: 'Vintage Car',
    value: 'Must be a 1960s model. Red or dark blue preferred. Check with props department for availability.',
  },
};

export const LongElementName: Story = {
  args: {
    elementName: 'Traditional Wedding Attire (Male Lead)',
    value: '',
  },
};
