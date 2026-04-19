import type { Meta, StoryObj } from "@storybook/react";
import WelcomeScreen from "../shared/WelcomeScreen";
import { IoAdd, IoCloudUpload, IoSearch, IoFilm, IoShareOutline, IoCalendarOutline } from "react-icons/io5";

const meta: Meta<typeof WelcomeScreen> = {
  title: "Producer/WelcomeScreen",
  component: WelcomeScreen,
  parameters: {
    layout: "fullscreen",
  },
  tags: ["autodocs"],
};

export default meta;
type Story = StoryObj<typeof WelcomeScreen>;

export const Scripting: Story = {
  args: {
    mainIcon: <IoFilm className="w-7 h-7 text-blue-500" />,
    badgeText: "Script Writing",
    title: "Begin writing script",
    description: "Team up and share your screenplays with ease. Post your casting call and discover amazing talent today.",
    illustrationSrc: "/scriptbg.svg",
    primaryButton: {
      label: "Write Script",
      onClick: () => console.log("Write clicked"),
      icon: <IoAdd />,
    },
    secondaryButton: {
      label: "Import Script",
      onClick: () => console.log("Import clicked"),
      icon: <IoCloudUpload className="text-blue-500" />,
    },
    features: [
      {
        id: "s1",
        title: "Write/Import script",
        desc: "Write or upload your story as a script.",
        icon: "/icons/write.svg",
      },
      {
        id: "s2",
        title: "Collaborate",
        desc: "Collaborate effortlessly. Share scripts via links or secured PDFs.",
        icon: "/icons/share.svg",
      },
      {
        id: "s3",
        title: "Organise",
        desc: "Organize your docs with folders and add notes with ease.",
        icon: "/icons/finance.svg",
      },
      {
        id: "s4",
        title: "Sync",
        desc: "Sync your script to project to start pre-production steps.",
        icon: "/icons/save.svg",
      },
    ],
  },
};

export const Audition: Story = {
  args: {
    mainIcon: <IoSearch className="w-7 h-7 text-blue-500" />,
    badgeText: "Audition",
    title: "Discover Your Next Star",
    description: "Post your casting call and discover amazing talent today.",
    illustrationSrc: "/sidebar-producer/audition-banner.png",
    primaryButton: {
      label: "Post A Job",
      onClick: () => console.log("Post clicked"),
      icon: <IoAdd />,
    },
    secondaryButton: {
      label: "Find Talent",
      onClick: () => console.log("Find clicked"),
      icon: <IoSearch className="text-blue-500" />,
    },
    features: [
      {
        id: "f1",
        title: "Create Jobs",
        desc: "Select and customise your call sheets",
        icon: <IoAdd className="w-10 h-10 text-blue-500" />,
      },
      {
        id: "f2",
        title: "Find Talents",
        desc: "Uncover hidden stars waiting to shine.",
        icon: <IoSearch className="w-10 h-10 text-blue-500" />,
      },
      {
        id: "f3",
        title: "Collaborate",
        desc: "Collaborate effortlessly by adding team members.",
        icon: <IoShareOutline className="w-10 h-10 text-blue-500" />,
      },
    ],
  },
};

export const Breakdown: Story = {
  args: {
    mainIcon: <IoFilm className="w-7 h-7 text-blue-500" />,
    badgeText: "Breakdown",
    title: "Breakdown your script",
    description: "Break down your script to identify all production elements—cast, locations, and beyond.",
    illustrationSrc: "/icons/breakdownbg.svg",
    primaryButton: {
      label: "Sync Script",
      onClick: () => console.log("Sync clicked"),
      icon: <IoAdd />,
    },
    secondaryButton: {
      label: "Import Script",
      onClick: () => console.log("Import clicked"),
      icon: <IoCloudUpload className="text-blue-500" />,
    },
    features: [
      {
        id: "b1",
        title: "Import/sync script",
        desc: "Import /sync your project script.",
        icon: "/icons/importic.svg",
      },
      {
        id: "b2",
        title: "Tag elements",
        desc: "Click and tag elements, add notes and more.",
        icon: "/icons/elements.svg",
      },
      {
        id: "b3",
        title: "Summarize elements",
        desc: "Key record of all elements assigned to each scene.",
        icon: "/icons/report.svg",
      },
      {
        id: "b4",
        title: "Share elements",
        desc: "Collaborate effortlessly. Share scripts via links or secured PDF",
        icon: "/icons/share.svg",
      },
    ],
  },
};
