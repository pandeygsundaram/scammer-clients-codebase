import type { Meta, StoryObj } from "@storybook/react";
import { useState } from "react";
import Modal from "./Modal";
import { Button } from "@/components/ui/button";

const meta: Meta<typeof Modal> = {
  title: "UI/Modal",
  component: Modal,
  tags: ["autodocs"],
  argTypes: {
    onClose: {
      description: "Callback when modal is closed (click on backdrop)",
      control: false,
    },
    children: {
      description: "Content rendered inside modal",
      control: false,
    },
  },
};

export default meta;

type Story = StoryObj<typeof Modal>;

export const Default: Story = {
  render: () => {
    const [open, setOpen] = useState(false);

    return (
      <div className="p-10">
        <Button onClick={() => setOpen(true)}>Open Modal</Button>

        {open && (
          <Modal onClose={() => setOpen(false)}>
            <div className="bg-white p-6 rounded-xl shadow-lg min-w-[300px]">
              <h2 className="text-lg font-semibold">Modal Title</h2>
              <p className="text-sm text-zinc-500 mt-2">
                This is a simple modal example.
              </p>

              <div className="mt-4 flex justify-end">
                <Button onClick={() => setOpen(false)}>Close</Button>
              </div>
            </div>
          </Modal>
        )}
      </div>
    );
  },
};
