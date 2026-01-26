import { useEffect, useMemo, useState } from "react";
import { Info, Loader2, Save } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "@/hooks/use-toast";
import { agencyProfileAPI } from "@/lib/api/PublicationProfiles/agencyProfile";

interface GSTConfigurationProps {
  onSave?: (gstRate: number) => void;
}

export function GSTConfiguration({ onSave }: GSTConfigurationProps) {
  const [gstRate, setGstRate] = useState<number>(5);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);

  const exampleCost = 100000;

  const multiplier = useMemo(() => 1 + gstRate / 100, [gstRate]);
  const gstAmount = useMemo(() => (exampleCost * gstRate) / 100, [gstRate]);
  const totalAmount = useMemo(() => exampleCost + gstAmount, [gstAmount]);

  useEffect(() => {
    void loadGSTRate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const loadGSTRate = async () => {
    try {
      setLoading(true);
      const profile = await agencyProfileAPI.getProfile();

      // ✅ FIX: handle null profile (new user / no profile yet)
      if (!profile) {
        setProfileId(null);
        setGstRate(5);
        toast({
          title: "GST Configuration",
          description: "No profile found yet. Using default GST rate (5%).",
        });
        return;
      }

      const initialRate = profile.campaign_tax ?? 5;
      setGstRate(initialRate);
      setProfileId(profile.id);
    } catch (error) {
      console.error("Error loading GST rate:", error);
      toast({
        title: "GST Configuration",
        description: "Failed to load GST configuration.",
        variant: "destructive",
      });
      setGstRate(5);
      setProfileId(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      await agencyProfileAPI.updateGST(gstRate);
      toast({
        title: "GST Configuration",
        description: "GST rate updated successfully.",
      });
      onSave?.(gstRate);
    } catch (error) {
      console.error("Error saving GST rate:", error);
      toast({
        title: "GST Configuration",
        description: "Failed to save GST rate.",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>GST Configuration</CardTitle>
          <CardDescription>
            Set the Goods and Services Tax rate for ad bookings
          </CardDescription>
        </CardHeader>
        <CardContent className="flex items-center gap-2 text-muted-foreground">
          <Loader2 className="h-4 w-4 animate-spin" />
          <span>Loading GST configuration…</span>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>GST Configuration</CardTitle>
        <CardDescription>
          Set the Goods and Services Tax rate for ad bookings
        </CardDescription>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex items-start gap-3 rounded-lg border border-border bg-muted/30 p-4">
          <Info className="mt-0.5 h-4 w-4 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">
            GST is applied on top of the final calculated price (Base Price ×
            Position × Day). Total Payable = Final Price + (Final Price × GST
            Rate / 100).
          </p>
        </div>

        <div className="grid gap-2">
          <Label htmlFor="gstRate">GST Rate (%)</Label>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <Input
              id="gstRate"
              type="number"
              inputMode="decimal"
              min={0}
              max={100}
              step={0.01}
              value={Number.isFinite(gstRate) ? gstRate : 0}
              onChange={(e) => {
                const next = Number(e.target.value);
                setGstRate(Number.isFinite(next) ? next : 0);
              }}
              className="sm:max-w-[220px]"
            />
            <div className="text-sm text-muted-foreground">
              Multiplier:{" "}
              <span className="font-medium">{multiplier.toFixed(2)}x</span>
            </div>
          </div>
        </div>

        <div className="rounded-lg border border-border p-4">
          <div className="mb-3 text-sm font-medium">Example Calculation</div>
          <div className="grid gap-2 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">Cost</span>
              <span className="font-medium">
                ₹{exampleCost.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-muted-foreground">GST ({gstRate}%)</span>
              <span className="font-medium">
                + ₹{gstAmount.toLocaleString("en-IN")}
              </span>
            </div>
            <div className="flex items-center justify-between border-t border-border pt-2">
              <span className="text-muted-foreground">Total</span>
              <span className="font-semibold">
                ₹{totalAmount.toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between">
          <div className="text-xs text-muted-foreground">
            {profileId ? `Profile: ${profileId}` : "Profile: not created yet"}
          </div>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Saving…
              </>
            ) : (
              <>
                <Save className="mr-2 h-4 w-4" />
                Save Changes
              </>
            )}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
