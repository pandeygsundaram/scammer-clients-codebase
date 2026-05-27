import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import EditSceneModal from './EditSceneModal';

const meta = {
  title: 'Breakdown/BreakdownTable/EditSceneModal',
  component: EditSceneModal,
  parameters: { layout: 'fullscreen' },
  args: {
    onClose: fn(),
    onSave: fn(),
  },
} satisfies Meta<typeof EditSceneModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithExistingData: Story = {
  args: {
    sceneNumber: 7,
    sceneLabel: 'INT. COFFEE SHOP - DAY',
    description: 'Ravi meets Priya for the first time.',
    pages: '1 2/8',
  },
};

export const EmptyFields: Story = {
  args: {
    sceneNumber: 12,
    sceneLabel: null,
    description: null,
    pages: null,
  },
};

export const LongDescription: Story = {
  args: {
    sceneNumber: 3,
    sceneLabel: 'EXT. RAILWAY STATION PLATFORM - NIGHT',
    description: 'The platform is crowded with passengers. Arjun searches desperately through the crowd, pushing past luggage and families, looking for the woman in the red dupatta.',
    pages: '3 4/8',
  },
};
