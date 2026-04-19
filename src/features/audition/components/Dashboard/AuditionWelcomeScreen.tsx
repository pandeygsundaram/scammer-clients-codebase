"use client";

import WelcomeScreen from "@/components/shared/WelcomeScreen";
import React from "react";
import { IoAdd, IoSearch, IoShareOutline, IoCalendarOutline } from "react-icons/io5";

interface AuditionWelcomeScreenProps {
  onPostJob?: () => void;
  onFindTalent?: () => void;
}

export default function AuditionWelcomeScreen({
  onPostJob,
  onFindTalent,
}: AuditionWelcomeScreenProps) {
  return (
    <WelcomeScreen
      mainIcon={<IoSearch className="w-7 h-7 text-blue-500" />}
      badgeText="Audition"
      title="Discover Your Next Star"
      description="Post your casting call and discover amazing talent today."
      illustrationSrc="/sidebar-producer/audition-banner.png"
      primaryButton={{
        label: "Post A Job",
        onClick: onPostJob || (() => {}),
        icon: <IoAdd />,
      }}
      secondaryButton={{
        label: "Find Talent",
        onClick: onFindTalent || (() => {}),
        icon: <IoSearch />,
      }}
      features={[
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
       
      ]}
    />
  );
}
