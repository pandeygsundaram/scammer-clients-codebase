import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import { fn } from 'storybook/test';
import { ElementCategoryModal } from './ElementCategoryModal';

const meta = {
  title: 'Breakdown/Elements/ElementCategoryModal',
  component: ElementCategoryModal,
  parameters: { layout: 'fullscreen' },
  args: {
    categoryColor: '#4f46e5',
    onInputChange: fn(),
    onColorChange: fn(),
    onIconChange: fn(),
    onSubmit: fn(),
    onClose: fn(),
  },
} satisfies Meta<typeof ElementCategoryModal>;

export default meta;
type Story = StoryObj<typeof meta>;

export const AddCategory: Story = {
  args: {
    mode: 'add',
    target: 'category',
    inputValue: '',
    categoryIcon: null,
  },
};

export const EditCategory: Story = {
  args: {
    mode: 'edit',
    target: 'category',
    inputValue: 'Props',
    categoryIcon: 'Package',
    categoryColor: '#f59e0b',
  },
};

export const AddElement: Story = {
  args: {
    mode: 'add',
    target: 'element',
    inputValue: '',
    categoryIcon: null,
    categoryColor: '#10b981',
  },
};

export const EditElement: Story = {
  args: {
    mode: 'edit',
    target: 'element',
    inputValue: 'Hero Sword',
    categoryIcon: 'Zap',
    categoryColor: '#ef4444',
  },
};

export const DeleteCategory: Story = {
  args: {
    mode: 'delete',
    target: 'category',
    inputValue: 'Costumes',
    categoryIcon: 'Shirt',
  },
};
