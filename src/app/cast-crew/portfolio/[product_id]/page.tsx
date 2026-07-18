"use client";

import { StudioPortfolio } from "@/features/budget/rental/components/StudioPortfolio";
import { useParams, useRouter, useSearchParams } from "next/navigation";


export default function PortfolioPage() {
  const params = useParams<{ product_id: string }>();
  const router = useRouter();
  const searchParams = useSearchParams();

  const productId = params.product_id;
  const returnTo = searchParams.get("returnTo");
  const backType = searchParams.get("back");

  const backLabel = backType === "booking" ? "Back to Booking" : "Back";

  const handleBack = () => {
    if (returnTo?.startsWith("/")) {
      router.push(returnTo);
      return;
    }

    if (window.history.length > 1) {
      router.back();
      return;
    }

    router.push("/");
  };

  if (!productId) {
    return (
      <div className="flex min-h-screen items-center justify-center p-6 text-sm text-zinc-500">
        Product ID is missing.
      </div>
    );
  }

  return (
    <StudioPortfolio
      productId={productId}
      onBack={handleBack}
      backLabel={backLabel}
      showBackButton
    />
  );
}