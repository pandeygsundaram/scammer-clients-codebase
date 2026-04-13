import {
  Briefcase,
  CheckCircle2,
  Copy,
  ExternalLink,
  Mail,
  Phone,
  Plus,
} from "lucide-react";
import React, { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import Image from "next/image";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";

export default function Business({ userData }: any) {
  const [addToCart, setAddToCart] = useState<any>("daily");
  const [isInCart, seIsInCart] = useState<any>(null);
  const [isQrOpen, setIsQrOpen] = useState(false);

  const entourage = {
    personalStaff: userData?.payment_details?.logistics || [],
    facilitiesLogistics: [], // backend doesn’t send facilities separately yet
  };

  const normalizedRates = (userData?.payment_details?.bill_rates || []).reduce(
    (acc: any, rate: any) => {
      if (rate.billing_type === "per_day") {
        acc.daily = {
          rate: Number(rate.daily_rate || 0),
          allowance: rate.has_daily_allowance ? 0 : 0, // backend doesn't send amount yet
          negotiable: rate.rate_is_negotiable,
        };
      }

      if (rate.billing_type === "per_month") {
        acc.monthly = {
          total: Number(rate.monthly_retainer || 0),
          days: rate.duration_days || 30,
          allowance_per_day: rate.has_daily_allowance ? 0 : 0,
          negotiable: rate.retainer_is_negotiable,
        };
      }

      if (rate.billing_type === "per_project") {
        acc.project = {
          total: Number(rate.total_project_fee || 0),
          days: rate.duration_days || 45,
          allowance_per_day: rate.has_daily_allowance ? 0 : 0,
          negotiable: rate.rate_is_negotiable,
        };
      }

      return acc;
    },
    {} as {
      daily?: any;
      monthly?: any;
      project?: any;
    },
  );

  return (
    <div className="space-y-10">
      {/* Work Preferences & Compensation */}
      <section id="compensation">
        <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
          Compensation
        </h3>
        {/* Manager & Agency */}
        {userData?.union?.agent_details && (
          <div className="p-5">
            <h4 className="text-xs uppercase font-bold text-zinc-400 tracking-wider mb-3">
              Manager & Agency
            </h4>

            <div className="space-y-3">
              <div>
                <div className="text-sm font-semibold text-zinc-900">
                  {/* {userData?.manager?.name || "—"} */}
                  {userData?.union.agent_details}
                </div>
                <div className="text-xs text-zinc-500 mt-0.5">
                  {userData?.manager?.role || "Agent / Manager"}
                </div>
              </div>

              <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-zinc-600">
                {userData?.manager?.phone && (
                  <div className="flex items-center gap-1.5">
                    <Phone className="w-3 h-3 text-zinc-400" />
                    <a href={`tel:${userData.manager.phone}`}>
                      {userData.manager.phone}
                    </a>
                  </div>
                )}

                {userData?.manager?.email && (
                  <div className="flex items-center gap-1.5">
                    <Mail className="w-3 h-3 text-zinc-400" />
                    <a href={`mailto:${userData.manager.email}`}>
                      {userData.manager.email}
                    </a>
                  </div>
                )}
              </div>

              {(userData?.manager?.agency || userData?.manager?.location) && (
                <div className="flex items-center gap-1.5 text-xs">
                  <Briefcase className="w-3 h-3 text-zinc-400" />
                  <span className="text-zinc-900 font-medium">
                    {userData?.manager?.agency}
                  </span>
                  {userData?.manager?.location && (
                    <span className="text-zinc-500">
                      • {userData.manager.location}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 mt-3">
          {/* Per Day */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">
                Daily Hire
              </span>
              {normalizedRates?.daily?.negotiable && (
                <Badge
                  variant="outline"
                  className="bg-green-50 text-green-700 border-green-200 text-[9px] px-2 py-0.5"
                >
                  Negotiable
                </Badge>
              )}
            </div>

            <div className="bg-slate-50 rounded-lg p-3 mb-3">
              <div className="text-3xl font-bold text-slate-900">
                ₹
                {(
                  (normalizedRates?.daily?.rate || 0) +
                  (normalizedRates?.daily?.allowance || 0)
                ).toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-slate-500 mt-1">per day</div>
            </div>

            <div className="text-xs text-slate-600 mb-3">
              Rate ₹
              {(
                userData?.billing_details?.rates?.daily?.rate || 0
              ).toLocaleString("en-IN")}{" "}
              + Allowance ₹
              {(
                userData?.billing_details?.rates?.daily?.allowance || 0
              ).toLocaleString("en-IN")}{" "}
              <span className="text-slate-500">(may vary)</span>
            </div>

            <Button
              onClick={() => addToCart("daily")}
              disabled={isInCart === "daily"}
              className="w-full"
              size="sm"
              variant={isInCart === "daily" ? "secondary" : "default"}
            >
              {isInCart === "daily" ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Added to Cart
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Add to Cart
                </>
              )}
            </Button>
          </div>

          {/* Per Month */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">
                Monthly Package
              </span>
              {normalizedRates?.monthly?.negotiable && (
                <Badge
                  variant="outline"
                  className="bg-green-50 text-green-700 border-green-200 text-[9px] px-2 py-0.5"
                >
                  Negotiable
                </Badge>
              )}
            </div>

            <div className="bg-slate-50 rounded-lg p-3 mb-3">
              <div className="text-3xl font-bold text-slate-900">
                ₹
                {(normalizedRates?.monthly?.total || 0).toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                for {normalizedRates?.monthly?.days || 30} days ( ₹
                {Math.round(
                  (normalizedRates?.monthly?.total || 0) /
                    (normalizedRates?.monthly?.days || 30),
                ).toLocaleString("en-IN")}
                /day)
              </div>
            </div>

            <div className="text-xs text-slate-600 mb-3">
              Allowance ₹
              {(
                userData?.billing_details?.rates?.monthly?.allowance_per_day ||
                0
              ).toLocaleString("en-IN")}
              /day{" "}
              <span className="text-slate-500">(may be included or extra)</span>
            </div>

            <Button
              onClick={() => addToCart("monthly")}
              disabled={isInCart === "monthly"}
              className="w-full"
              size="sm"
              variant={isInCart === "monthly" ? "secondary" : "default"}
            >
              {isInCart === "monthly" ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Added to Cart
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Add to Cart
                </>
              )}
            </Button>
          </div>

          {/* Per Project */}
          <div className="bg-white border border-slate-200 rounded-lg p-4 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-semibold text-slate-900">
                Complete Project
              </span>
              {normalizedRates?.project?.negotiable && (
                <Badge
                  variant="outline"
                  className="bg-green-50 text-green-700 border-green-200 text-[9px] px-2 py-0.5"
                >
                  Negotiable
                </Badge>
              )}
            </div>

            <div className="bg-slate-50 rounded-lg p-3 mb-3">
              <div className="text-3xl font-bold text-slate-900">
                ₹
                {(normalizedRates?.project?.total || 0).toLocaleString("en-IN")}
              </div>
              <div className="text-xs text-slate-500 mt-1">
                for {normalizedRates?.project?.days || 45} days ( ₹
                {Math.round(
                  (normalizedRates?.project?.total || 0) /
                    (normalizedRates?.project?.days || 45),
                ).toLocaleString("en-IN")}
                /day)
              </div>
            </div>

            <div className="text-xs text-slate-600 mb-3">
              Allowance ₹
              {(
                userData?.billing_details?.rates?.project?.allowance_per_day ||
                0
              ).toLocaleString("en-IN")}
              /day{" "}
              <span className="text-slate-500">(may be included or extra)</span>
            </div>

            <Button
              onClick={() => addToCart("project")}
              disabled={isInCart === "project"}
              className="w-full"
              size="sm"
              variant={isInCart === "project" ? "secondary" : "default"}
            >
              {isInCart === "project" ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 mr-1.5" />
                  Added to Cart
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5 mr-1.5" />
                  Add to Cart
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Internship Note */}
        {userData?.payment_details?.open_to_unpaid_internship && (
          <div className="bg-white border border-slate-200 rounded-lg p-4 relative overflow-hidden">
            <div className="absolute left-0 top-0 bottom-0 w-1 bg-amber-500"></div>
            <div className="relative ml-3">
              <div className="absolute -right-4 -top-2 opacity-5">
                <Briefcase className="w-24 h-24 text-amber-600" />
              </div>
              <div className="relative z-10">
                <div className="text-sm font-semibold text-slate-900 mb-1">
                  Internship Opportunity
                </div>
                <div className="text-xs text-slate-600 leading-relaxed">
                  Available for unpaid internships or student projects if
                  production covers logistics (Travel, Food & Accommodation).
                </div>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Entourage & Logistics */}
      {entourage.personalStaff.length > 0 && (
        <section id="entourage">
          <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
            Entourage & Logistics
          </h3>

          <Card className="border-slate-200 shadow-sm mt-3">
            <div className="grid md:grid-cols-2 divide-x divide-slate-200">
              {/* Personal Staff */}
              <div className="p-4">
                <h4 className="text-xs font-semibold text-slate-600 mb-2.5">
                  Personal Staff
                </h4>

                <div className="flex flex-wrap gap-1.5">
                  {entourage.personalStaff.length ? (
                    entourage.personalStaff.map((staff: string, i: number) => (
                      <Badge
                        key={i}
                        variant="outline"
                        className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 px-2 py-0.5 text-xs"
                      >
                        {staff}
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-slate-400">
                      No staff specified
                    </span>
                  )}
                </div>
              </div>

              {/* Facilities & Logistics */}
              <div className="p-4">
                <h4 className="text-xs font-semibold text-slate-600 mb-2.5">
                  Facilities & Logistics
                </h4>

                <div className="flex flex-wrap gap-1.5">
                  {entourage.facilitiesLogistics.length ? (
                    entourage.facilitiesLogistics.map(
                      (item: string, i: number) => (
                        <Badge
                          key={i}
                          variant="outline"
                          className="bg-white border-slate-300 text-slate-700 hover:bg-slate-50 px-2 py-0.5 text-xs"
                        >
                          {item}
                        </Badge>
                      ),
                    )
                  ) : (
                    <span className="text-xs text-slate-400">
                      No facilities listed
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Card>
        </section>
      )}

      {/* Payment Receiving Details */}
      <section id="payment">
        <h3 className="text-lg font-bold text-zinc-900 mb-1 pb-2 border-b-2 border-zinc-900">
          Payment Details
        </h3>

        <Card className="border-slate-200 shadow-sm mt-3">
          <CardContent className="p-0">
            <div className="grid md:grid-cols-2 divide-y md:divide-y-0 md:divide-x border-slate-100">
              {/* Bank Info */}
              <div className="p-5 space-y-4">
                <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                  Bank Account Details
                </h4>

                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Account Name</span>
                    <span className="text-sm font-medium">
                      {userData?.user?.full_name || "—"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Bank Name</span>
                    <span className="text-sm font-medium">
                      {userData?.billing_details?.bank_name || "—"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">Account No.</span>
                    <span className="text-sm font-mono bg-slate-100 px-2 py-0.5 rounded">
                      {userData?.billing_details?.account_number
                        ? `**** ${userData.billing_details.account_number.slice(-4)}`
                        : "—"}
                    </span>
                  </div>

                  <div className="flex justify-between">
                    <span className="text-sm text-slate-500">IFSC Code</span>
                    <span className="text-sm">
                      {userData?.billing_details?.ifsc_code || "—"}
                    </span>
                  </div>
                </div>

                <div className="pt-4 mt-2 border-t border-dashed">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-slate-500">GST Billing</span>

                    {userData?.billing_details?.gst_number ? (
                      <Badge
                        variant="outline"
                        className="border-green-200 bg-green-50 text-green-700"
                      >
                        Available
                      </Badge>
                    ) : (
                      <Badge
                        variant="outline"
                        className="border-red-200 bg-red-50 text-red-700"
                      >
                        Not Available
                      </Badge>
                    )}
                  </div>
                </div>
              </div>

              {/* Digital Payment */}
              <div className="pt-5 px-5 flex flex-col justify-between">
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase text-slate-400 tracking-wider">
                    Digital Payment
                  </h4>

                  {/* UPI */}
                  <div>
                    <span className="text-xs text-slate-500 block mb-1 font-bold">
                      UPI ID
                    </span>

                    <div className="flex items-center gap-2">
                      <code className="bg-slate-100 px-2 py-1.5 rounded text-xs font-mono flex-1 border">
                        {userData?.billing_details?.upi_id ||
                          `${userData?.user?.email?.split("@")[0]}@okhdfcbank`}
                      </code>

                      <Button
                        size="icon"
                        variant="outline"
                        className="h-9 w-9"
                        onClick={() => {
                          const upiId =
                            userData?.billing_details?.upi_id ||
                            `${userData?.user?.email?.split("@")[0]}@okhdfcbank`;

                          navigator.clipboard.writeText(upiId);
                          toast.success("UPI ID copied to clipboard!");
                        }}
                      >
                        <Copy className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Payment Gateways */}
                  <div>
                    <span className="text-xs text-slate-500 block mb-1 text-[12px] font-bold">
                      Payment Gateway
                    </span>

                    <div className="flex gap-2">
                      {userData?.billing_details?.gateways?.includes(
                        "razorpay",
                      ) && (
                        <button
                          onClick={() =>
                            window.open("/payment-gateway-settings", "_blank")
                          }
                          className="hover:opacity-80 transition-opacity"
                        >
                          <Badge
                            variant="secondary"
                            className="inline-flex items-center gap-1.5"
                          >
                            Razorpay
                            <ExternalLink className="w-3 h-3" />
                          </Badge>
                        </button>
                      )}

                      {userData?.billing_details?.gateways?.includes(
                        "stripe",
                      ) && (
                        <button
                          onClick={() =>
                            window.open("/payment-gateway-settings", "_blank")
                          }
                          className="hover:opacity-80 transition-opacity"
                        >
                          <Badge
                            variant="secondary"
                            className="inline-flex items-center gap-1.5"
                          >
                            Stripe
                            <ExternalLink className="w-3 h-3" />
                          </Badge>
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* QR */}
                <div className="my-4 pt-4 border-t border-dashed rounded-none flex items-center gap-4">
                  <Dialog open={isQrOpen} onOpenChange={setIsQrOpen}>
                    <DialogTrigger asChild>
                      <button
                        type="button"
                        className="w-16 h-16 bg-white border rounded-none border-slate-200 flex items-center justify-center cursor-zoom-in hover:shadow-sm transition"
                      >
                        <Image
                          src={userData?.billing_details?.qr_code}
                          alt="UPI QR Code"
                          width={112}
                          height={112}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    </DialogTrigger>

                    <DialogContent className="max-w-[90vw] sm:max-w-md p-0 bg-transparent border-0 shadow-none">
                      <div className="relative bg-blue-900 rounded-none pb-2">
                        <Image
                          src={userData?.billing_details?.qr_code}
                          alt="UPI QR Code Large"
                          width={600}
                          height={600}
                          className="w-full h-auto object-contain rounded-none"
                        />

                        <div className="mt-2 text-center text-xs text-white font-medium">
                          Scan to pay instantly
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>

                  <div className="text-xs text-slate-500">
                    Scan QR Code for
                    <br />
                    Instant Payment
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
}
