import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import ScenePreviewModal from './ScenePreviewModal';

const sampleNodes = [
  { type: 'scene', id: '1', children: [{ text: 'INT. COFFEE SHOP - DAY' }] },
  { type: 'action', id: '2', children: [{ text: 'John enters, looking around nervously. The place is bustling with the morning crowd.' }] },
  { type: 'character', id: '3', children: [{ text: 'JOHN' }] },
  { type: 'parenthetical', id: '4', children: [{ text: 'quietly' }] },
  { type: 'dialogue', id: '5', children: [{ text: "Is she here yet?" }] },
  { type: 'character', id: '6', children: [{ text: 'BARISTA' }] },
  { type: 'dialogue', id: '7', children: [{ text: "Sorry, I haven't seen anyone waiting." }] },
  { type: 'transition', id: '8', children: [{ text: 'CUT TO:' }] },
];

const meta = {
  title: 'Breakdown/ScenePreviewModal',
  component: ScenePreviewModal,
  tags: ['autodocs'],
  parameters: { layout: 'fullscreen' },
  args: {
    open: true,
    onClose: fn(),
    heading: 'INT. COFFEE SHOP - DAY',
    sceneNumber: 3,
    nodes: sampleNodes,
    characters: ['JOHN', 'BARISTA'],
  },
} satisfies Meta<typeof ScenePreviewModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};

export const EmptyScene: Story = {
  args: { nodes: [], characters: [], heading: 'INT. ABANDONED WAREHOUSE - NIGHT', sceneNumber: 12 },
};
