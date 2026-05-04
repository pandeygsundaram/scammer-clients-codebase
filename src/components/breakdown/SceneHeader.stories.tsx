import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import SceneHeader from './SceneHeader';

const meta = {
  title: 'Breakdown/SceneHeader',
  component: SceneHeader,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    currentSceneNumber: 3,
    sceneLabel: 'INT. COFFEE SHOP - DAY',
    totalScenes: 24,
    currentPage: 1,
    totalPages: 4,
    prevBreakdownId: 'bd-002',
    nextBreakdownId: 'bd-004',
    location: 'Bangalore Studio',
    castMembers: [],
    onToggleSidebar: fn(),
  },
} satisfies Meta<typeof SceneHeader>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const WithCastMembers: Story = {
  args: {
    castMembers: [
      { castName: 'Rajesh Kumar', characterName: 'JOHN' },
      { castName: 'Priya Sharma', characterName: 'MARY' },
      { castName: 'Arjun Singh', characterName: null },
    ],
  },
};

export const FirstScene: Story = {
  args: {
    currentSceneNumber: 1,
    prevBreakdownId: null,
    sceneLabel: 'EXT. RAILWAY STATION - NIGHT',
    location: null,
  },
};

export const LastScene: Story = {
  args: {
    currentSceneNumber: 24,
    nextBreakdownId: null,
    sceneLabel: 'EXT. OPEN ROAD - SUNRISE',
    location: 'Hyderabad Outskirts',
  },
};

export const NoLocation: Story = {
  args: {
    location: null,
    castMembers: [{ castName: 'Meera Patel', characterName: 'KAVYA' }],
  },
};
