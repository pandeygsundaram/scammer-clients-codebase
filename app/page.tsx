import Image from "next/image";
import Sidebar from "./components/Sidebar";
import HeroSection from "./components/HeroSection";
import MainContent from "./components/MainContent";

export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <main className="bg-[#F2F2F2] flex min-h-screen w-full flex-col items-center justify-betweensm:items-start">
        {/* <Sidebar /> */}
        {/* <HeroSection /> */}
        <MainContent />
      </main>
    </div>
  );
}
