import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { SceneNotes } from './SceneNotes';

const meta = {
  title: 'Breakdown/Tagger/SceneNotes',
  component: SceneNotes,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    value: '',
    saving: false,
    onChange: fn(),
    onBlur: fn(),
  },
} satisfies Meta<typeof SceneNotes>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Empty: Story = {};

export const WithNote: Story = {
  args: {
    value: 'Scene needs warm lighting. Director wants a slow zoom on John\'s face as he spots Mary.',
  },
};

export const Saving: Story = {
  args: {
    value: 'Camera should start wide and push in.',
    saving: true,
  },
};
