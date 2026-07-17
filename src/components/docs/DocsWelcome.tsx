"use client";

import { FileText, FilePlus2, FolderTree, Share2, Type } from "lucide-react";
import { IoAdd, IoPlayCircle } from "react-icons/io5";
import toast from "react-hot-toast";
import WelcomeScreen from "@/components/shared/WelcomeScreen";

const FEATURES = [
  {
    id: "create",
    title: "Create documents",
    desc: "Write production notes, briefs, and scripts - kept together in one place.",
    icon: <FilePlus2 className="h-6 w-6" />,
  },
  {
    id: "format",
    title: "Rich formatting",
    desc: "Style with headings, colours, lists, and alignment for clean, readable docs.",
    icon: <Type className="h-6 w-6" />,
  },
  {
    id: "organize",
    title: "Folders & structure",
    desc: "Organise documents into folders so everything is easy to find.",
    icon: <FolderTree className="h-6 w-6" />,
  },
  {
    id: "share",
    title: "Share & collaborate",
    desc: "Collaborate with your team and share docs via links or secured PDF.",
    icon: <Share2 className="h-6 w-6" />,
  },
];

/**
 * First-run Docs welcome screen. Uses the shared WelcomeScreen so it matches
 * the Breakdown / Screenwrite intros exactly (badge, hero, illustration, and
 * the left-aligned feature row).
 */
export function DocsWelcome({
  canEdit,
  onCreate,
}: {
  canEdit: boolean;
  onCreate: () => void;
}) {
  return (
    <div className="h-full overflow-auto p-8">
      <WelcomeScreen
        mainIcon={<FileText className="h-7 w-7 text-blue-500" />}
        badgeText="Docs"
        title="Organise your production docs"
        description="Create, format, and share production notes, briefs, and documents - all in one place."
        illustrationSrc="/icons/documents-welcome.svg"
        primaryButton={{
          label: canEdit ? "New document" : "View documents",
          onClick: canEdit
            ? onCreate
            : () => toast("You have view-only access to this project."),
          icon: <IoAdd />,
        }}
        secondaryButton={{
          label: "Tutorial",
          onClick: () => toast("A guided tour of Docs is on the way.", { icon: "🎬" }),
          icon: <IoPlayCircle />,
        }}
        features={FEATURES}
        featuresAlign="left"
      />
    </div>
  );
}
