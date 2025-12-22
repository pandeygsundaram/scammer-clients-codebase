import MainContent from "@/components/Overview/MainContent";
import Image from "next/image";


export default function Home() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-zinc-50 font-sans">
      <main className="bg-[#F2F2F2] flex min-h-screen w-full flex-col items-center justify-betweensm:items-start">
              <MainContent />
      </main>
    </div>
  );
}
