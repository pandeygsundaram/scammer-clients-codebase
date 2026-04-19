import type { Meta, StoryObj } from '@storybook/react';
import { FormAccordionSection } from './FormAccordionSection';

const meta = {
  title: 'Features/Audition/Shared/FormAccordionSection',
  component: FormAccordionSection,
  parameters: {
    layout: 'padded',
  },
  tags: ['autodocs'],
} satisfies Meta<typeof FormAccordionSection>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Expanded: Story = {
  args: {
    title: 'Project Information',
    description: 'Provide details about your project',
    isExpanded: true,
    isComplete: false,
    children: (
        <div className="p-4 bg-slate-100 rounded border border-dashed border-slate-300">
            Form content goes here...
        </div>
    ),
    onToggle: () => {},
  },
};

export const CompleteAndCollapsed: Story = {
  args: {
    title: 'Project Information',
    description: 'The Matrix Resurrections',
    isExpanded: false,
    isComplete: true,
    children: null,
    onToggle: () => {},
  },
};

export const IncompleteAndCollapsed: Story = {
  args: {
    title: 'Project Information',
    isExpanded: false,
    isComplete: false,
    children: null,
    onToggle: () => {},
  },
};
