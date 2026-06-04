import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";

import { AddEditionForm } from "../AddEditionForm";
import type { EditionFormState } from "../pricing.types";

const meta: Meta<typeof AddEditionForm> = {
  title: "Workspace/Magazine/Pricing/AddEditionForm",
  component: AddEditionForm,
  tags: ["autodocs"],
};

export default meta;

type Story = StoryObj<typeof AddEditionForm>;

const mockForm: EditionFormState = {
  name: "",
  date: undefined,
  multiplier: "1.0",
};

const Template = (args: any) => {
  const [form, setForm] = useState<EditionFormState>(args.form);

  return (
    <div className="min-h-screen bg-zinc-50 p-6">
      <AddEditionForm
        {...args}
        form={form}
        onFormChange={setForm}
        onAddEntry={() => console.log("Add edition", form)}
      />
    </div>
  );
};

export const Default: Story = {
  render: Template,
  args: {
    form: mockForm,
    isAdding: false,
  },
};

export const Filled: Story = {
  render: Template,
  args: {
    form: {
      name: "April 2027",
      date: new Date(),
      multiplier: "1.25",
    },
    isAdding: false,
  },
};

export const Adding: Story = {
  render: Template,
  args: {
    form: {
      name: "April 2027",
      date: new Date(),
      multiplier: "1.25",
    },
    isAdding: true,
  },
};