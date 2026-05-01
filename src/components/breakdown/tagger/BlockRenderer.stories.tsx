import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { BlockRenderer } from './BlockRenderer';
import type { BreakdownTag } from '@/types/breakdown';

const castTag = (id: string, start: number, end: number, color: string): BreakdownTag => ({
  id,
  elementId: 'el-cast',
  tagId: `ti-${id}`,
  anchorStart: start,
  anchorEnd: end,
  contextText: null,
  occurrenceIndex: 1,
  notes: null,
  elementName: 'Cast',
  elementColor: color,
});

const meta = {
  title: 'Breakdown/Tagger/BlockRenderer',
  component: BlockRenderer,
  tags: ['autodocs'],
  parameters: { layout: 'padded' },
  args: {
    onTextSelect: fn(),
    tagHighlights: [],
    blockStartIndex: 0,
  },
} satisfies Meta<typeof BlockRenderer>;

export default meta;
type Story = StoryObj<typeof meta>;

export const SceneBlock: Story = {
  args: {
    element: { type: 'scene', id: 'n-1', children: [{ text: 'INT. COFFEE SHOP - DAY' }] },
  },
};

export const ActionBlock: Story = {
  args: {
    element: { type: 'action', id: 'n-2', children: [{ text: 'John enters, looking around nervously. Mary sits at the counter.' }] },
  },
};

export const CharacterBlock: Story = {
  args: {
    element: { type: 'character', id: 'n-3', children: [{ text: 'JOHN' }] },
  },
};

export const ParentheticalBlock: Story = {
  args: {
    element: { type: 'parenthetical', id: 'n-4', children: [{ text: '(quietly)' }] },
  },
};

export const DialogueBlock: Story = {
  args: {
    element: { type: 'dialogue', id: 'n-5', children: [{ text: "Is she here yet? I've been waiting for hours." }] },
  },
};

export const TransitionBlock: Story = {
  args: {
    element: { type: 'transition', id: 'n-6', children: [{ text: 'CUT TO:' }] },
  },
};

export const WithHighlights: Story = {
  args: {
    element: { type: 'action', id: 'n-7', children: [{ text: 'John walks over to Mary and sits down.' }] },
    tagHighlights: [
      castTag('bt-1', 0, 4, '#3B82F6'),
      castTag('bt-2', 18, 22, '#EF4444'),
    ],
  },
};
