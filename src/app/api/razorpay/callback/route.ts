import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
//   const formData = await req.formData();

//   const paymentId = formData.get("razorpay_payment_id");
//   const subscriptionId = formData.get("razorpay_subscription_id");
//   const signature = formData.get("razorpay_signature");

  // TODO: verify signature here

  // After verification, redirect to success page
  return NextResponse.redirect(
    `${process.env.NEXT_PUBLIC_BASE_URL}/subscription-success`,
    303
  );
}
