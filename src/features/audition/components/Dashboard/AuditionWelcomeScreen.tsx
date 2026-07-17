"use client";

import WelcomeScreen from "@/components/shared/WelcomeScreen";
import React from "react";
import {
  IoSearch,
  IoAddOutline,
  IoPlayCircleOutline,
  IoMegaphoneOutline,
  IoFilterOutline,
  IoPeopleOutline,
  IoShareSocialOutline,
} from "react-icons/io5";

interface AuditionWelcomeScreenProps {
  onPostJob?: () => void;
  onTutorial?: () => void;
}

export default function AuditionWelcomeScreen({
  onPostJob,
  onTutorial,
}: AuditionWelcomeScreenProps) {
  return (
    <WelcomeScreen
      mainIcon={<IoSearch className="w-7 h-7 text-blue-500" />}
      badgeText="Audition"
      title="Discover & Build Team"
      description="Create and manage auditions roles, evaluate & track every stage of application, with a centralized workspace designed for film productions."
      illustrationSrc="/sidebar-producer/audition-banner.png"
      primaryButton={{
        label: "Set-Up Project",
        onClick: onPostJob || (() => {}),
        icon: <IoAddOutline />,
      }}
      secondaryButton={{
        label: "Tutorial",
        onClick: onTutorial || (() => {}),
        icon: <IoPlayCircleOutline />,
      }}
      features={[
        {
          id: "f1",
          title: "Manage Audition",
          desc: "Create and publish opportunities for cast and crew roles.",
          icon: <IoMegaphoneOutline className="w-10 h-10 text-blue-500" />,
        },
        {
          id: "f2",
          title: "Audition Pipeline",
          desc: "Monitor every application through review, shortlist, callback, and selection stages.",
          icon: <IoFilterOutline className="w-10 h-10 text-blue-500" />,
        },
        {
          id: "f3",
          title: "Talent Database",
          desc: "Access a curated network of industry verified professionals and emerging talent.",
          icon: <IoPeopleOutline className="w-10 h-10 text-blue-500" />,
        },
        {
          id: "f4",
          title: "Team Collaboration",
          desc: "Review, share feedback, and coordinate across departments for hiring decisions.",
          icon: <IoShareSocialOutline className="w-10 h-10 text-blue-500" />,
        },
      ]}
    />
  );
}
