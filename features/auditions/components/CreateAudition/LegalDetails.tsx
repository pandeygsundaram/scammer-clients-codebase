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

      {/* <Separator />

      <div>
        <h4 className="font-semibold mb-3">Contract & Employment</h4>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <Label htmlFor="contractType" className="font-semibold">
              Contract Type
            </Label>
            <Select
              value={formData.contractType}
              onValueChange={(v) => updateField("contractType", v)}
            >
              <SelectTrigger id="contractType" className="mt-2">
                <SelectValue placeholder="Select contract type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Project Based">Project Based</SelectItem>
                <SelectItem value="Fixed Term">Fixed Term Contract</SelectItem>
                <SelectItem value="Freelance">
                  Freelance / Independent Contractor
                </SelectItem>
                <SelectItem value="Employment">Employment Contract</SelectItem>
                <SelectItem value="Day Player">Day Player Agreement</SelectItem>
                <SelectItem value="Series Regular">Series Regular</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label htmlFor="employmentClassification" className="text-sm">
              Employment Classification
            </Label>
            <Select
              value={formData.employmentClassification}
              onValueChange={(v) => updateField("employmentClassification", v)}
            >
              <SelectTrigger id="employmentClassification" className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="W-2 Employee">W-2 Employee</SelectItem>
                <SelectItem value="1099 Contractor">
                  1099 Independent Contractor
                </SelectItem>
                <SelectItem value="Loan-Out">Loan-Out</SelectItem>
                <SelectItem value="Other">Other</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="ndaRequired"
              checked={formData.ndaRequired}
              onCheckedChange={(checked) => updateField("ndaRequired", checked)}
            />
            <label
              htmlFor="ndaRequired"
              className="text-sm cursor-pointer font-medium"
            >
              NDA (Confidentiality Agreement) Required
            </label>
          </div>

          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="backgroundCheckRequired"
              checked={formData.backgroundCheckRequired}
              onCheckedChange={(checked) =>
                updateField("backgroundCheckRequired", checked)
              }
            />
            <label
              htmlFor="backgroundCheckRequired"
              className="text-sm cursor-pointer font-medium"
            >
              Background Check Required
            </label>
          </div>

          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="ageVerification"
              checked={formData.ageVerification}
              onCheckedChange={(checked) =>
                updateField("ageVerification", checked)
              }
            />
            <label
              htmlFor="ageVerification"
              className="text-sm cursor-pointer font-medium"
            >
              Age Verification / ID Required
            </label>
          </div>

          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="socialMediaUsage"
              checked={formData.socialMediaUsage}
              onCheckedChange={(checked) =>
                updateField("socialMediaUsage", checked)
              }
            />
            <label
              htmlFor="socialMediaUsage"
              className="text-sm cursor-pointer font-medium"
            >
              Social Media Usage Rights
            </label>
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Usage Rights & Territory</h4>

        <div>
          <Label className="text-sm mb-2 block">Usage Rights</Label>
          <div className="grid grid-cols-4 gap-2 mb-4">
            {[
              "Theatrical",
              "Streaming",
              "TV Broadcast",
              "DVD/Blu-ray",
              "Online/Web",
              "All Media",
              "Festival Only",
              "Educational",
            ].map((usage) => (
              <div
                key={usage}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`usage-${usage}`}
                  checked={formData.usageRights?.includes(usage)}
                  onCheckedChange={() => toggleArrayField("usageRights", usage)}
                />
                <label
                  htmlFor={`usage-${usage}`}
                  className="text-sm cursor-pointer text-xs"
                >
                  {usage}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div>
          <Label className="text-sm mb-2 block">
            Territory / Distribution Rights
          </Label>
          <div className="grid grid-cols-5 gap-2 mb-4">
            {[
              "India",
              "Worldwide",
              "North America",
              "Europe",
              "Asia",
              "Middle East",
              "Theatrical Only",
              "Festival Circuit",
            ].map((territory) => (
              <div
                key={territory}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`territory-${territory}`}
                  checked={formData.territory?.includes(territory)}
                  onCheckedChange={() =>
                    toggleArrayField("territory", territory)
                  }
                />
                <label
                  htmlFor={`territory-${territory}`}
                  className="text-sm cursor-pointer text-xs"
                >
                  {territory}
                </label>
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="exclusivityPeriod" className="text-sm">
              Exclusivity Period
            </Label>
            <Input
              id="exclusivityPeriod"
              placeholder="e.g., 6 months, 1 year, None"
              value={formData.exclusivityPeriod}
              onChange={(e) => updateField("exclusivityPeriod", e.target.value)}
              className="mt-2"
            />
          </div>

          <div>
            <Label htmlFor="conflictWaiver" className="text-sm">
              Conflict Waiver
            </Label>
            <Select
              value={formData.conflictWaiver}
              onValueChange={(v) => updateField("conflictWaiver", v)}
            >
              <SelectTrigger id="conflictWaiver" className="mt-2">
                <SelectValue placeholder="Select" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Required">
                  Required (No competing projects)
                </SelectItem>
                <SelectItem value="Negotiable">Negotiable</SelectItem>
                <SelectItem value="Not Required">Not Required</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 mt-4">
          <div className="flex items-center space-x-2 p-3 border rounded">
            <Checkbox
              id="behindTheScenesParticipation"
              checked={formData.behindTheScenesParticipation}
              onCheckedChange={(checked) =>
                updateField("behindTheScenesParticipation", checked)
              }
            />
            <label
              htmlFor="behindTheScenesParticipation"
              className="text-sm cursor-pointer font-medium"
            >
              Behind-the-Scenes Participation
            </label>
          </div>
        </div>

        <div className="mt-4">
          <Label htmlFor="promotionalObligations" className="text-sm">
            Promotional Obligations
          </Label>
          <Textarea
            id="promotionalObligations"
            placeholder="Interviews, press events, social media promotion, etc."
            rows={2}
            value={formData.promotionalObligations}
            onChange={(e) =>
              updateField("promotionalObligations", e.target.value)
            }
            className="mt-2"
          />
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Work Eligibility & Compliance</h4>

        <div>
          <Label htmlFor="workEligibility" className="font-semibold">
            Work Eligibility Requirements
          </Label>
          <Select
            value={formData.workEligibility}
            onValueChange={(v) => updateField("workEligibility", v)}
          >
            <SelectTrigger id="workEligibility" className="mt-2">
              <SelectValue placeholder="Select requirement" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="Indian Citizens Only">
                Indian Citizens Only
              </SelectItem>
              <SelectItem value="Work Permit Required">
                International - Work Permit Required
              </SelectItem>
              <SelectItem value="OCI/PIO Accepted">
                OCI / PIO Accepted
              </SelectItem>
              <SelectItem value="All Eligible">All Eligible to Work</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="mt-4">
          <Label className="text-sm mb-2 block">COVID-19 Compliance</Label>
          <div className="grid grid-cols-2 gap-2">
            {[
              "Vaccination Required",
              "Negative Test Required",
              "Mask Mandate",
              "Social Distancing",
              "Temperature Checks",
              "Contact Tracing",
            ].map((covid) => (
              <div
                key={covid}
                className="flex items-center space-x-2 p-2 border rounded hover:bg-slate-50"
              >
                <Checkbox
                  id={`covid-${covid}`}
                  checked={formData.covidCompliance?.includes(covid)}
                  onCheckedChange={() =>
                    toggleArrayField("covidCompliance", covid)
                  }
                />
                <label
                  htmlFor={`covid-${covid}`}
                  className="text-sm cursor-pointer text-xs"
                >
                  {covid}
                </label>
              </div>
            ))}
          </div>
        </div>
      </div>

      <Separator />

      <div>
        <h4 className="font-semibold mb-3">Additional Information</h4>

        <div>
          <Label htmlFor="diversityStatement" className="text-sm">
            Diversity & Inclusion Statement
          </Label>
          <Textarea
            id="diversityStatement"
            placeholder="Our commitment to diversity, equal opportunity, inclusive casting..."
            rows={2}
            value={formData.diversityStatement}
            onChange={(e) => updateField("diversityStatement", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="productionNotes" className="text-sm">
            Production Notes
          </Label>
          <Textarea
            id="productionNotes"
            placeholder="Any additional information about the production, team, or working conditions..."
            rows={2}
            value={formData.productionNotes}
            onChange={(e) => updateField("productionNotes", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="keyCrewMembers" className="text-sm">
            Key Crew Members
          </Label>
          <Input
            id="keyCrewMembers"
            placeholder="Director: Name, Producer: Name, etc."
            value={formData.keyCrewMembers}
            onChange={(e) => updateField("keyCrewMembers", e.target.value)}
            className="mt-2"
          />
        </div>

        <div>
          <Label htmlFor="similarProjects" className="text-sm">
            Similar Projects / References
          </Label>
          <Input
            id="similarProjects"
            placeholder="Previous works by the production company or similar films"
            value={formData.similarProjects}
            onChange={(e) => updateField("similarProjects", e.target.value)}
            className="mt-2"
          />
        </div>
      </div> */}
    </div>
  );
}
