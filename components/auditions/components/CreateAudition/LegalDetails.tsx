"use client";

import { useState, useEffect } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { Textarea } from "../ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Checkbox } from "../ui/checkbox";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "../ui/tabs";
import { ScrollArea } from "../ui/scroll-area";
import { Separator } from "../ui/separator";
import { Alert, AlertDescription } from "../ui/alert";
import {
  Users,
  Briefcase,
  FileText,
  Video,
  Calendar,
  MapPin,
  DollarSign,
  Shield,
  Info,
  Plus,
  Trash2,
  Edit,
  Copy,
  Send,
  Save,
  Film,
  AlertCircle,
  CheckCircle2,
  Clock,
  Camera,
  Clapperboard,
  Star,
  Award,
  Heart,
  Zap,
} from "lucide-react";
// import { getSavedProjectData, type ProjectData } from "../ProjectSetup";
import { useAppSelector } from "@/shared/store/hooks";
import { api } from "@/shared/lib/api/client";

export default function LegalDetails({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  return (
    <div className="space-y-6">
      <div className="p-4 bg-red-50 border-l-4 border-l-red-600 rounded">
        <div className="flex gap-2">
          <Shield className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">
              Legal & Compliance Requirements
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Union status, contracts, and legal requirements
            </p>
          </div>
        </div>
      </div>

      <div>
        <h4 className="font-semibold mb-3">Union & Representation</h4>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="unionAffiliation" className="font-semibold">
              Union Affiliation
            </Label>
            <Select
              value={formData.unionAffiliation}
              onValueChange={(v) => updateField("unionAffiliation", v)}
            >
              <SelectTrigger id="unionAffiliation" className="mt-2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="SAG-AFTRA">SAG-AFTRA</SelectItem>
                <SelectItem value="CINTAA">CINTAA (India)</SelectItem>
                <SelectItem value="IFTDA">IFTDA</SelectItem>
                <SelectItem value="FWICE">FWICE</SelectItem>
                <SelectItem value="Non-Union">Non-Union</SelectItem>
                <SelectItem value="Open to Both">
                  Open to Union & Non-Union
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="unionJurisdiction" className="text-sm">
              Union Jurisdiction
            </Label>
            <Input
              id="unionJurisdiction"
              placeholder="e.g., Mumbai, National"
              value={formData.unionJurisdiction}
              onChange={(e) => updateField("unionJurisdiction", e.target.value)}
              className="mt-2"
            />
          </div>
        </div>

        <div className="mt-4">
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="unionWaiver"
              checked={formData.unionWaiver}
              onCheckedChange={(checked) => updateField("unionWaiver", checked)}
            />
            <label
              htmlFor="unionWaiver"
              className="text-sm cursor-pointer font-medium"
            >
              Union Waiver Available
            </label>
          </div>
        </div>
      </div>
    </div>
  );
}
