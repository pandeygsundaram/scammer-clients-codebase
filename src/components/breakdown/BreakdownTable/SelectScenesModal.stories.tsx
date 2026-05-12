import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import SelectScenesModal from './SelectScenesModal';

const SAMPLE_SCENES = [
  { id: 's1', scene_number: 1, scene_label: 'INT. COFFEE SHOP - DAY', description: 'Ravi meets Priya.' },
  { id: 's2', scene_number: 2, scene_label: 'EXT. RAILWAY STATION - NIGHT', description: 'Farewell scene.' },
  { id: 's3', scene_number: 3, scene_label: 'INT. APARTMENT - MORNING', description: 'Breakfast argument.' },
  { id: 's4', scene_number: 4, scene_label: 'EXT. BEACH - SUNSET', description: 'Reconciliation.' },
  { id: 's5', scene_number: 5, scene_label: 'INT. OFFICE - DAY', description: 'The confrontation.' },
  { id: 's6', scene_number: 6, scene_label: 'EXT. HIGHWAY - NIGHT', description: 'Chase sequence.' },
];

const meta = {
  title: 'Breakdown/BreakdownTable/SelectScenesModal',
  component: SelectScenesModal,
  parameters: { layout: 'fullscreen' },
  args: {
    onClose: fn(),
    onGenerate: fn(),
    generating: false,
  },
} satisfies Meta<typeof SelectScenesModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const WithScenes: Story = {
  args: {
    scenes: SAMPLE_SCENES,
  },
};

export const Empty: Story = {
  args: {
    scenes: [],
  },
};

export const Generating: Story = {
  args: {
    scenes: SAMPLE_SCENES,
    generating: true,
  },
};

export const FewScenes: Story = {
  args: {
    scenes: SAMPLE_SCENES.slice(0, 2),
  },
};
