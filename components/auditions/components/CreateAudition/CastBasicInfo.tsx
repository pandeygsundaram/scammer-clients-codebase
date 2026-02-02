"use client";

// import { Shield } from "lucide-react";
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
import {
  CHARACTER_TYPE_CHOICES,
  DIALOGUE_AMOUNT_CHOICES,
  TYPE_CHOICES,
} from "./CreateAudition";

// Component: Cast Basic Info
export default function CastBasicInfo({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  const [characterTypes, setCharacterTypes] = useState<any[]>([]);
  const [selectedParentId, setSelectedParentId] = useState<string>("");

  const selectedParentRole = characterTypes.find(
    (role: any) => role.id === selectedParentId,
  );

  useEffect(() => {
    const fetchCharacterTypes = async () => {
      try {
        const response = (await api.get(
          "/audition-projects/role-category/?paginate=False",
        )) as any;
        setCharacterTypes(response.results);
      } catch (error) {
        console.error("Error fetching character types:", error);
      }
    };
    fetchCharacterTypes();
  }, []);

  return (
    <div className="space-y-6">
      <div className="p-4 bg-blue-50 border-l-4 border-l-blue-600 rounded">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm">Character Breakdown</p>
            <p className="text-xs text-muted-foreground mt-1">
              Provide detailed information about the character to attract the
              right talent
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="role_category" className="font-semibold">
            Role Category <span className="text-red-500">*</span>
          </Label>

          <Select
            value={selectedParentId}
            onValueChange={(v) => {
              setSelectedParentId(v);

              const parent = characterTypes.find((r: any) => r.id === v);

              if (!parent?.children?.length) {
                // No children → parent is final value
                updateField("role_category", v);
              } else {
                // Has children → wait for child selection
                updateField("role_category", "");
              }
            }}
          >
            <SelectTrigger className="mt-2">
              <SelectValue placeholder="Select role category" />
            </SelectTrigger>

            <SelectContent>
              {characterTypes.map((cat: any) => (
                <SelectItem key={cat.id} value={cat.id}>
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="characterName" className="font-semibold">
            Character Name / Role Title <span className="text-red-500">*</span>
          </Label>
          <Input
            id="characterName"
            placeholder="e.g., Sarah Mitchell, Lead Detective, Village Elder"
            value={formData.characterName}
            onChange={(e) => updateField("characterName", e.target.value)}
            className="mt-2"
          />
        </div>

        {selectedParentRole?.children?.length > 0 && (
          <div>
            <Label className="font-semibold">
              Sub Role Category <span className="text-red-500">*</span>
            </Label>

            <Select
              value={formData.role_category}
              onValueChange={(v) => updateField("role_category", v)}
            >
              <SelectTrigger className="mt-2">
                <SelectValue placeholder="Select sub role" />
              </SelectTrigger>

              <SelectContent>
                {selectedParentRole.children.map((child: any) => (
                  <SelectItem key={child.id} value={child.id}>
                    {child.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}

        {/* Gender Selection */}
        <div>
          <Label htmlFor="gender" className="font-semibold">
            Gender <span className="text-red-500">*</span>
          </Label>
          <Select
            value={formData.gender}
            onValueChange={(v) => updateField("gender", v)}
          >
            <SelectTrigger id="gender" className="mt-2">
              <SelectValue placeholder="Select gender" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="male">Male</SelectItem>
              <SelectItem value="female">Female</SelectItem>
              <SelectItem value="non-binary">Non-Binary</SelectItem>
              <SelectItem value="gender-fluid">Gender Fluid</SelectItem>
              <SelectItem value="transgender-male">Transgender Male</SelectItem>
              <SelectItem value="transgender-female">
                Transgender Female
              </SelectItem>
              <SelectItem value="any">Any / Open to All</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="sceneCount" className="font-semibold">
            Scenes / Episodes
          </Label>
          <Input
            id="sceneCount"
            placeholder="e.g., 5 scenes, All episodes, 2-3 days"
            value={formData.sceneCount}
            onChange={(e) => updateField("sceneCount", e.target.value)}
            className="mt-2"
          />
        </div>
      </div>

      {/* Age Range Selection */}
      <div className="w-full">
        <Label className="font-semibold flex flex-col items-start">
          <p>Age Range (Playing Age)</p>
          <p className="text-xs text-muted-foreground">
            The age the actor appears on screen
          </p>
        </Label>
        <div className="w-full grid grid-cols-2 gap-2 mt-2">
          <Input
            type="number"
            placeholder="Min"
            value={formData.ageRangeMin}
            onChange={(e) =>
              updateField("ageRangeMin", parseInt(e.target.value))
            }
          />
          <Input
            type="number"
            placeholder="Max"
            value={formData.ageRangeMax}
            onChange={(e) =>
              updateField("ageRangeMax", parseInt(e.target.value))
            }
          />
        </div>
      </div>

      <Separator />

      {/* Character Description */}
      <div>
        <Label htmlFor="characterDescription" className="font-semibold">
          Character Description <span className="text-red-500">*</span>
        </Label>
        <Textarea
          id="characterDescription"
          placeholder="Detailed character breakdown: Who are they? What's their story? What's their role in the plot? Include personality traits, background, motivations..."
          rows={5}
          value={formData.characterDescription}
          onChange={(e) => updateField("characterDescription", e.target.value)}
          className="mt-2"
        />
        <p className="text-xs text-muted-foreground mt-1">
          Be specific and detailed to attract the right talent
        </p>
      </div>

      {/* Character Type and Dialogue Amount */}
      <div className="grid grid-cols-2 gap-4">
        <div>
          <Label htmlFor="characterType" className="font-semibold">
            Character Type
          </Label>
          <Select
            value={formData.characterType}
            onValueChange={(v) => updateField("characterType", v)}
          >
            <SelectTrigger id="characterType" className="mt-2">
              <SelectValue placeholder="Select character type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(CHARACTER_TYPE_CHOICES).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <Label htmlFor="dialogueType" className="font-semibold">
            Dialogue Amount
          </Label>
          <Select
            value={formData.dialogueType}
            onValueChange={(v) => updateField("dialogueType", v)}
          >
            <SelectTrigger id="dialogueType" className="mt-2">
              <SelectValue placeholder="Select dialogue type" />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(DIALOGUE_AMOUNT_CHOICES).map(([key, label]) => (
                <SelectItem key={key} value={key}>
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Relationship to Protagonist */}
      <div>
        <Label htmlFor="relationshipToProtagonist" className="font-semibold">
          Relationship to Main Character
        </Label>
        <Input
          id="relationshipToProtagonist"
          placeholder="e.g., Best friend, Mentor, Rival, Love interest, Sibling"
          value={formData.relationshipToProtagonist}
          onChange={(e) =>
            updateField("relationshipToProtagonist", e.target.value)
          }
          className="mt-2"
        />
      </div>

      <div>
        <Label htmlFor="characterArc" className="font-semibold">
          Character Arc / Journey
        </Label>
        <Textarea
          id="characterArc"
          placeholder="How does this character change throughout the story? What transformation do they undergo?"
          rows={3}
          value={formData.characterArc}
          onChange={(e) => updateField("characterArc", e.target.value)}
          className="mt-2"
        />
      </div>
    </div>
  );
}
