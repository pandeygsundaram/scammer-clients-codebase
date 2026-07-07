import { auth } from "@/lib/auth/authConfig";
import { redirect } from "next/navigation";

import BookingPage from "@/features/booking/Booking";
import { BookingTopbarSlot } from "./BookingTopbarSlot";

export default async function ProducerBookingPage() {
  const session = await auth();

  if (!session) {
    redirect("/auth/login");
  }

  const user = session.user;

  return (
    <>
      <BookingTopbarSlot />
      <main className="flex-1">
        <BookingPage user={user} />
      </main>
    </>
  );
}
