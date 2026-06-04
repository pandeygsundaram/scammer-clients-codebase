"use client";

import Image from "next/image";
import { motion } from "framer-motion";



// Change these paths according to your downloaded icons
import breadcrumbNewspaperIcon from "@/public/icons/black-newspaper-icon.svg";
import workspaceIcon from "@/public/icons/newspaper-icon.png";
import setupIcon from "@/public/icons/setup-newspaper-icon.png";
import rocketIcon from "@/public/icons/rocket-icon.png";
import clockIcon from "@/public/icons/clock.png";
import globeIcon from "@/public/icons/globe.png";
import shieldIcon from "@/public/icons/shield.png";
import { PublicationDetails } from "../newspaper/PublicationDetails";

type PublicationSetupPageProps = {
  className?: string;
  showForm: boolean;
  setShowForm: (value: boolean) => void;
  setupDescription?: string;
  onSave: any;
  onUpdate: any;
  publicationData: any;
  states: any;
  cities: any;
  mediaType: any;
};

export default function PublicationSetupPage({
  className = "",
  showForm,
  setShowForm,
  setupDescription,
  onSave,
  onUpdate,
  publicationData,
  states,
  cities,
  mediaType,
}: PublicationSetupPageProps) {
  return (
    <div className={`flex flex-col min-h-screen ${className}`}>
      <main className="flex-1 overflow-y-auto bg-[#F8F7FF] dark:bg-gray-950">
        <div className="min-h-screen max-w-5xl mx-auto px-5 md:px-6 pt-5 pb-5 flex flex-col">
          {!showForm && (
            <>
              {/* Breadcrumb */}


              {/* Welcome Header Card */}
              <motion.div
                initial={{ opacity: 0, y: -8 }}
                animate={{ opacity: 1, y: 0 }}
                className="relative overflow-hidden rounded-[32px] border border-[#C3C6D74D] bg-white shadow-[0_12px_32px_rgba(31,41,55,0.05)]"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_86%_50%,rgba(72,128,255,0.16),transparent_26%),linear-gradient(90deg,#ffffff_0%,#ffffff_64%,#F0F5FF_100%)]" />

                <div className="relative flex items-center justify-between gap-6 px-[32px]  py-6">
                  <div className="min-w-0">
                    <h1 className="font-inter text-[48px] leading-[48px] tracking-[-1.2px] font-black align-middle text-[#131B2E]">
                      Welcome to your{" "}
                      <span className="text-[#004AC6]">Workspace</span>
                    </h1>

                    <p className="font-inter text-[16px] leading-[26px] tracking-[0px] font-medium align-middle mt-4 text-[#434655B2]">
                      Manage your publication inventory, circulation metrics, and regional settings
                      <br className="hidden md:block" />
                      from one centralized dashboard with precision and ease.
                    </p>
                  </div>

                  <div className="hidden sm:flex relative shrink-0 items-center justify-center w-[160px] h-[160px]">
                   


                        <Image
                          src={workspaceIcon}
                          alt="Workspace"
                          width={160}
                          height={160}
                          className="object-contain"
                        />
                  
                   
                  </div>
                </div>
              </motion.div>

              {/* Setup Required Card */}
              <motion.div
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.08 }}
                className="relative mt-6 flex-1 min-h-[430px] rounded-[22px] border border-[#E4E7F2] bg-white shadow-[0_12px_32px_rgba(31,41,55,0.045)] overflow-hidden"
              >
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_20%,rgba(72,128,255,0.05),transparent_34%)]" />

                {/* Awaiting Setup Badge */}
                <div className="absolute top-5 right-5 z-10 inline-flex items-center gap-1.5 rounded-full bg-[#F5F6FB] border border-[#E7EAF3] px-3 py-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F6C75A]" />
                  <span className="text-[8px] leading-none font-extrabold uppercase tracking-[0.12em] text-[#99A1B3]">
                    Awaiting Setup
                  </span>
                </div>

                <div className="relative h-full min-h-[430px] flex items-center justify-center px-6 py-14 text-center">
                  <div className="w-full max-w-[590px] mx-auto">
                    {/* Center Icon */}
                    <div className="flex justify-center mb-8">
                      <div className="w-[240px] h-[240px] rounded-full bg-white shadow-[0_25px_65px_rgba(15,23,42,0.07)] flex items-center justify-center">
                     
                          <Image
                            src={setupIcon}
                            alt="Publication setup"
                            width={120}
                            height={120}
                            className="object-contain"
                          />
                        
                      </div>
                    </div>

                    <h2 className="text-[34px]  leading-tight font-extrabold tracking-[-0.035em] text-[#131B2E]">
                      Publication Setup Required
                    </h2>

                    <p className="mt-4 mx-auto max-w-[525px] text-[16px] leading-[1.75] font-medium text-[#434655CC]">
                      {setupDescription ||
                        "To start managing your news inventory and advertisement slots, you first need to initialize your publication details. This will help us tailor the dashboard to your specific needs."}
                    </p>

                    <button
                      type="button"
                      onClick={() => setShowForm(true)}
                      className="mt-7 inline-flex items-center justify-center gap-2.5 h-[46px] px-8 rounded-[12px] bg-[#004AC6] hover:bg-[#005BE0] text-white text-[14px] font-extrabold shadow-[0_15px_30px_rgba(0,107,255,0.28)] transition-all duration-200 hover:-translate-y-0.5"
                    >
                      <Image
                        src={rocketIcon}
                        alt=""
                        width={15}
                        height={15}
                        className="object-contain"
                      />
                      <span>Start Configuration</span>
                    </button>

                    <p className="mt-[15.75px] text-[11px] font-semibold uppercase tracking-[0.18em] text-[#43465566]">
                      Takes less than 2 minutes to complete
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Footer Status */}
              <div className="mt-auto pt-5 flex items-center justify-between gap-4">
                <div className="flex items-center gap-5 text-[11px] font-medium uppercase tracking-[0.08em] text-[#8F9AAF]">
                  <div className="flex items-center gap-1.5">
                    <Image
                      src={clockIcon}
                      alt=""
                      width={12}
                      height={12}
                      className="object-contain"
                    />
                    <span>Last Activity: 2m ago</span>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <Image
                      src={globeIcon}
                      alt=""
                      width={12}
                      height={12}
                      className="object-contain"
                    />
                    <span>Region: India</span>
                  </div>
                </div>

                <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#EAEDFF] border border-[#C3C6D733] px-3 py-1.5 shadow-sm text-[11px] font-bold uppercase tracking-[0.08em] text-[#8F9AAF]">
                  <Image
                    src={shieldIcon}
                    alt=""
                    width={12}
                    height={12}
                    className="object-contain"
                  />
                  <span>Secure Environment</span>
                </div>
              </div>
            </>
          )}

          {showForm && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <PublicationDetails
                onSave={onSave}
                onUpdate={onUpdate}
                initialData={publicationData}
                isInitialSetup
                states={states}
                cities={cities}
                mediaType={mediaType}
              />
            </motion.div>
          )}
        </div>
      </main>
    </div>
  );
}