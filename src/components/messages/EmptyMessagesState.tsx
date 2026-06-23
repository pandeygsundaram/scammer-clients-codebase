// components/messages/EmptyMessagesState.tsx
"use client";

import {
  CalendarCheck,
  FileText,
  MessageSquare,
  UserRound,
  Zap,
} from "lucide-react";

export function EmptyMessagesState() {
  return (
    <section className="flex min-w-0 flex-1 items-center justify-center bg-[#F8FAFC] px-6">
      <div className="flex max-w-[420px] flex-col items-center text-center">
        <div className="flex h-20 w-20 items-center justify-center rounded-[20px] bg-[#EAF4FF] text-[#0F83FF]">
          <MessageSquare size={38} strokeWidth={2.2} />
        </div>

        <h2 className="mt-6 text-[22px] font-semibold text-[#20242B]">
          Your Messages
        </h2>

        <p className="mt-3 max-w-[430px] text-[14px] font-normal leading-6 text-[#5F6672]">
          Select a conversation from the list to start messaging, or create a
          new conversation with a client.
        </p>

        <div className="mt-7 grid w-full grid-cols-2 gap-3">
          <EmptyFeatureCard
            icon={<CalendarCheck size={21} />}
            title="Booking Updates"
            description="Auto-synced from orders"
            iconClassName="bg-[#E9FFF5] text-[#00A96B]"
          />

          <EmptyFeatureCard
            icon={<FileText size={21} />}
            title="Invoice Alerts"
            description="Payment reminders"
            iconClassName="bg-[#EDF5FF] text-[#0F83FF]"
          />

          <EmptyFeatureCard
            icon={<Zap size={21} />}
            title="Quick Templates"
            description="Pre-built responses"
            iconClassName="bg-[#F4EEFF] text-[#7C4DFF]"
          />

          <EmptyFeatureCard
            icon={<UserRound size={21} />}
            title="Client Context"
            description="Bookings & invoices"
            iconClassName="bg-[#FFF7E8] text-[#F59E0B]"
          />
        </div>
      </div>
    </section>
  );
}

function EmptyFeatureCard({
  icon,
  title,
  description,
  iconClassName,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  iconClassName: string;
}) {
  return (
    <div className="flex h-[106px] flex-col items-center justify-center rounded-[14px] border border-[#E2E8F0] bg-white px-4 shadow-[0px_1px_2px_0px_rgba(15,23,42,0.04)]">
      <div
        className={`flex h-9 w-9 items-center justify-center rounded-[12px] ${iconClassName}`}
      >
        {icon}
      </div>

      <p className="mt-3 text-[12px] font-semibold text-[#3B424D]">
        {title}
      </p>

      <p className="mt-1 text-[11px] font-normal text-[#6B7280]">
        {description}
      </p>
    </div>
  );
}