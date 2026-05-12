import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import WriteSceneModal from './WriteSceneModal';

const meta = {
  title: 'Breakdown/BreakdownTable/WriteSceneModal',
  component: WriteSceneModal,
  parameters: { layout: 'fullscreen' },
  args: {
    screenplayId: 'screenplay-001',
    onClose: fn(),
    onSave: fn(),
  },
} satisfies Meta<typeof WriteSceneModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const NewScene: Story = {
  args: {
    sceneNumber: 8,
  },
};

export const AddSceneUnder: Story = {
  args: {
    sceneNumber: 5,
    afterSceneId: 'bd-005',
  },
};

export const LateSceneNumber: Story = {
  args: {
    sceneNumber: 42,
  },
};
