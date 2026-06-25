"use client";

import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Separator } from "@/components/ui/separator";
import { Info, Users, Plus, Trash2, FileText, Star, Award } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useQuery } from "@tanstack/react-query";
import apiClient from "@/lib/api-client";

export default function JuniorArtistsRequirements({
  formData,
  updateField,
  toggleArrayField,
}: any) {
  // Initialize juniorArtistGroups if not exists
  const juniorArtistGroups = formData.juniorArtistGroups || [];

  const updatePickUpField = (field: string, value: any) => {
    updateField("pickUp", {
      ...(formData.pickUp || {}),
      [field]: value,
    });
  };

  // Queries
  const { data: attr = {} } = useQuery({
    queryKey: ["attributes"],
    queryFn: async () => {
      const { data } = await apiClient.get<any[]>("/audition-projects/list-attributes/");
      const grouped: Record<string, any[]> = {};
      data.forEach((item: any) => {
        grouped[item.category] = item.attributes;
      });
      return grouped;
    },
  });

  const addAgeGroup = () => {
    const newGroup = {
      id: Date.now().toString(),
      ageMin: 18,
      ageMax: 60,
      numberOfPeople: 10,
      gender: "Any",
      build: [],
      skinTone: [],
      ethnicity: [],
      clothSets: [],
    };
    updateField("juniorArtistGroups", [...juniorArtistGroups, newGroup]);
  };

  const removeAgeGroup = (id: string) => {
    updateField(
      "juniorArtistGroups",
      juniorArtistGroups.filter((g: any) => g.id !== id),
    );
  };

  const updateAgeGroup = (id: string, field: string, value: any) => {
    updateField(
      "juniorArtistGroups",
      juniorArtistGroups.map((g: any) =>
        g.id === id ? { ...g, [field]: value } : g,
      ),
    );
  };

  const toggleArrayFieldInGroup = (
    id: string,
    field: string,
    value: string,
  ) => {
    updateField(
      "juniorArtistGroups",
      juniorArtistGroups.map((g: any) => {
        if (g.id !== id) return g;
        const currentArray = g[field] || [];
        const newArray = currentArray.includes(value)
          ? currentArray.filter((v: string) => v !== value)
          : [...currentArray, value];
        return { ...g, [field]: newArray };
      }),
    );
  };

  const addClothSet = (id: string) => {
    updateField(
      "juniorArtistGroups",
      juniorArtistGroups.map((g: any) => {
        if (g.id !== id) return g;
        const clothSets = g.clothSets || [];
        return { ...g, clothSets: [...clothSets, ""] };
      }),
    );
  };

  const updateClothSet = (id: string, index: number, value: string) => {
    updateField(
      "juniorArtistGroups",
      juniorArtistGroups.map((g: any) => {
        if (g.id !== id) return g;
        const clothSets = [...(g.clothSets || [])];
        clothSets[index] = value;
        return { ...g, clothSets };
      }),
    );
  };

  const removeClothSet = (id: string, index: number) => {
    updateField(
      "juniorArtistGroups",
      juniorArtistGroups.map((g: any) => {
        if (g.id !== id) return g;
        const clothSets = [...(g.clothSets || [])];
        clothSets.splice(index, 1);
        return { ...g, clothSets };
      }),
    );
  };

  const totalPeople = juniorArtistGroups.reduce(
    (sum: number, g: any) => sum + (g.numberOfPeople || 0),
    0,
  );

  return (
    <>
      {/* Info Box */}
      <div className="p-4 bg-amber-50 border-l-4 border-l-amber-600 rounded mb-4">
        <div className="flex gap-2">
          <Info className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
          <div>
            <p className="font-semibold text-sm text-amber-900">
              Bulk Posting for Junior Artists/Extras
            </p>
            <p className="text-xs text-amber-700 mt-1">
              Add multiple groups with different requirements. Each group can
              specify gender, age range, number of people, appearance, and cloth
              sets.
            </p>
          </div>
        </div>
      </div>

      {/* Age Groups Section */}
      <div className="border-2 border-blue-200 rounded-lg p-4 bg-blue-50/30">
        <div className="flex items-center justify-between mb-4">
          <div>
            <Label className="font-semibold text-base">
              Groups & Requirements
            </Label>
            <p className="text-xs text-muted-foreground mt-1">
              Add different groups (e.g., 20 men aged 24-35, 8 women aged 24-35,
              2 women aged 45-52)
            </p>
          </div>
          <Button
            type="button"
            onClick={addAgeGroup}
            size="sm"
            className="gap-2"
          >
            <Plus className="w-4 h-4" />
            Add Group
          </Button>
        </div>

        {/* Total People Counter */}
        {juniorArtistGroups.length > 0 && (
          <div className="mb-4 p-3 bg-white border border-blue-300 rounded">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-blue-900">
                Total People Needed:
              </span>
              <Badge variant="default" className="text-base px-3 py-1">
                {totalPeople} {totalPeople === 1 ? "person" : "people"}
              </Badge>
            </div>
          </div>
        )}

        {/* Groups List */}
        {juniorArtistGroups.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Users className="w-12 h-12 mx-auto mb-2 opacity-30" />
            <p className="text-sm">
              No groups added yet. Click &quot;Add Group&quot; to start.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {juniorArtistGroups.map((group: any, index: number) => (
              <div
                key={group.id}
                className="bg-white border-2 border-gray-300 rounded-lg p-4 relative"
              >
                {/* Header */}
                <div className="flex items-center justify-between mb-4 pb-3 border-b">
                  <div className="flex items-center gap-3">
                    <Badge
                      variant="default"
                      className="font-semibold text-base px-3 py-1"
                    >
                      Group {index + 1}
                    </Badge>
                    {group.numberOfPeople > 0 && (
                      <span className="text-sm text-muted-foreground">
                        {group.numberOfPeople}{" "}
                        {group.gender && group.gender !== "Any"
                          ? group.gender.toLowerCase()
                          : "people"}
                        {group.ageMin && group.ageMax
                          ? `, ${group.ageMin}-${group.ageMax} years`
                          : ""}
                      </span>
                    )}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeAgeGroup(group.id)}
                    className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50"
                  >
                    <Trash2 className="w-4 h-4 mr-1" />
                    Remove
                  </Button>
                </div>

                {/* Basic Info Row */}
                <div className="grid grid-cols-4 gap-3 mb-4">
                  {/* Number of People */}
                  <div>
                    <Label
                      htmlFor={`people-${group.id}`}
                      className="text-xs font-semibold mb-1 block"
                    >
                      Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id={`people-${group.id}`}
                      type="number"
                      min="1"
                      max="1000"
                      placeholder="20"
                      value={group.numberOfPeople || ""}
                      onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                      onChange={(e) =>
                        updateAgeGroup(
                          group.id,
                          "numberOfPeople",
                          Math.max(1, parseInt(e.target.value) || 1),
                        )
                      }
                      className="h-9"
                    />
                  </div>

                  {/* Gender */}
                  <div>
                    <Label
                      htmlFor={`gender-${group.id}`}
                      className="text-xs font-semibold mb-1 block"
                    >
                      Gender <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      value={group.gender || "Any"}
                      onValueChange={(v) =>
                        updateAgeGroup(group.id, "gender", v)
                      }
                    >
                      <SelectTrigger id={`gender-${group.id}`} className="h-9">
                        <SelectValue placeholder="Select" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Male">Male</SelectItem>
                        <SelectItem value="Female">Female</SelectItem>
                        <SelectItem value="Any">Any</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Age Min */}
                  <div>
                    <Label
                      htmlFor={`ageMin-${group.id}`}
                      className="text-xs font-semibold mb-1 block"
                    >
                      Age Min <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id={`ageMin-${group.id}`}
                      type="number"
                      min="1"
                      max="100"
                      placeholder="24"
                      value={group.ageMin || ""}
                      onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                      onChange={(e) =>
                        updateAgeGroup(
                          group.id,
                          "ageMin",
                          Math.max(1, parseInt(e.target.value) || 1),
                        )
                      }
                      className="h-9"
                    />
                  </div>

                  {/* Age Max */}
                  <div>
                    <Label
                      htmlFor={`ageMax-${group.id}`}
                      className="text-xs font-semibold mb-1 block"
                    >
                      Age Max <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id={`ageMax-${group.id}`}
                      type="number"
                      min="1"
                      max="100"
                      placeholder="35"
                      value={group.ageMax || ""}
                      onKeyDown={(e) => { if (e.key === "-" || e.key === "e") e.preventDefault(); }}
                      onChange={(e) =>
                        updateAgeGroup(
                          group.id,
                          "ageMax",
                          Math.max(1, parseInt(e.target.value) || 1),
                        )
                      }
                      className="h-9"
                    />
                  </div>
                </div>

                {/* Appearance Requirements - Collapsible Section */}
                <div className="mb-4 p-3 bg-gray-50 rounded border">
                  <Label className="text-xs font-semibold mb-2 block text-gray-700">
                    Appearance Requirements (Optional)
                  </Label>

                  {/* Body Type */}
                  <div className="mb-3">
                    <Label className="text-xs mb-1 block text-gray-600">
                      Body Type/Build
                    </Label>
                    <div className="grid grid-cols-6 gap-1">
                      {(attr["Body Type"] || []).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center space-x-1 px-2 py-1 border rounded hover:bg-white text-xs"
                        >
                          <Checkbox
                            id={`build-${group.id}-${item.id}`}
                            checked={group.build?.includes(item.id) || false}
                            onCheckedChange={() =>
                              toggleArrayFieldInGroup(
                                group.id,
                                "build",
                                item.id,
                              )
                            }
                          />
                          <label
                            htmlFor={`build-${group.id}-${item.id}`}
                            className="cursor-pointer text-xs"
                          >
                            {item.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Skin Tone */}
                  <div className="mb-3">
                    <Label className="text-xs mb-1 block text-gray-600">
                      Skin Tone
                    </Label>
                    <div className="grid grid-cols-7 gap-1">
                      {(attr["Skin Tone"] || []).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center space-x-1 px-2 py-1 border rounded hover:bg-white"
                        >
                          <Checkbox
                            id={`tone-${group.id}-${item.id}`}
                            checked={group.skinTone?.includes(item.id) || false}
                            onCheckedChange={() =>
                              toggleArrayFieldInGroup(
                                group.id,
                                "skinTone",
                                item.id,
                              )
                            }
                          />
                          <label
                            htmlFor={`tone-${group.id}-${item.id}`}
                            className="cursor-pointer text-xs"
                          >
                            {item.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ethnicity */}
                  <div>
                    <Label className="text-xs mb-1 block text-gray-600">
                      Ethnicity
                    </Label>
                    <div className="grid grid-cols-4 gap-1">
                      {(attr["Ethnicity / Origin"] || []).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center space-x-1 px-2 py-1 border rounded hover:bg-white"
                        >
                          <Checkbox
                            id={`eth-${group.id}-${item.id}`}
                            checked={
                              group.ethnicity?.includes(item.id) || false
                            }
                            onCheckedChange={() =>
                              toggleArrayFieldInGroup(
                                group.id,
                                "ethnicity",
                                item.id,
                              )
                            }
                          />
                          <label
                            htmlFor={`eth-${group.id}-${item.id}`}
                            className="cursor-pointer text-xs"
                          >
                            {item.name}
                          </label>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Cloth Sets Section */}
                <div className="p-3 bg-blue-50 rounded border border-blue-200">
                  <div className="flex items-center justify-between mb-2">
                    <Label className="text-xs font-semibold text-blue-900">
                      Cloth Sets to Carry{" "}
                      <span className="text-red-500">*</span>
                    </Label>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => addClothSet(group.id)}
                      className="h-7 text-xs gap-1"
                    >
                      <Plus className="w-3 h-3" />
                      Add Set
                    </Button>
                  </div>

                  {!group.clothSets || group.clothSets.length === 0 ? (
                    <p className="text-xs text-muted-foreground text-center py-2">
                      No cloth sets added. Click &quot;Add Set&quot; to specify
                      wardrobe requirements.
                    </p>
                  ) : (
                    <div className="space-y-2">
                      {group.clothSets.map(
                        (clothSet: string, clothIndex: number) => (
                          <div key={clothIndex} className="flex gap-2">
                            <Input
                              placeholder={`Set ${clothIndex + 1}: e.g., Formal business suit, Black pants + white shirt`}
                              value={clothSet}
                              onChange={(e) =>
                                updateClothSet(
                                  group.id,
                                  clothIndex,
                                  e.target.value,
                                )
                              }
                              className="h-8 text-xs flex-1"
                            />
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                removeClothSet(group.id, clothIndex)
                              }
                              className="h-8 w-8 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                            >
                              <Trash2 className="w-3 h-3" />
                            </Button>
                          </div>
                        ),
                      )}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <Separator />

      {/* Pickup & Drop Location */}
      {/* Pickup & Drop Details */}
      <div className="space-y-6">
        {/* Pickup Section */}
        <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-lg">
          <h4 className="font-semibold text-base mb-4 flex items-center gap-2">
            <span className="h-6 w-1 bg-blue-600 rounded-full"></span>
            Pickup Details
          </h4>

          <div className="space-y-4">
            <div>
              <Label htmlFor="pickupAddress" className="font-semibold">
                Address <span className="text-red-500">*</span>
              </Label>
              <Input
                id="pickupAddress"
                placeholder="Enter full address"
                value={formData.pickUp?.pickup_address || ""}
                onChange={(e) =>
                  updatePickUpField("pickup_address", e.target.value)
                }
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="pickupCity" className="font-semibold">
                  City
                </Label>
                <Input
                  id="pickupCity"
                  placeholder="e.g., Mumbai"
                  value={formData.pickUp?.pick_up_city || ""}
                  onChange={(e) =>
                    updatePickUpField("pick_up_city", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="pickupPinCode" className="font-semibold">
                  Pin Code
                </Label>
                <Input
                  id="pickupPinCode"
                  placeholder="e.g., 400001"
                  value={formData.pickUp?.pick_up_pincode || ""}
                  onChange={(e) =>
                    updatePickUpField("pick_up_pincode", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="pickupState" className="font-semibold">
                  State
                </Label>
                <Input
                  id="pickupState"
                  placeholder="e.g., Maharashtra"
                  value={formData.pickUp?.pick_up_state || ""}
                  onChange={(e) =>
                    updatePickUpField("pick_up_state", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="pickupMapLink" className="font-semibold">
                Upload Google Map Location Link
              </Label>
              <Input
                id="pickupMapLink"
                placeholder="Paste Google Maps link here"
                value={formData.pickUp?.pick_up_google_map_location || ""}
                onChange={(e) =>
                  updatePickUpField(
                    "pick_up_google_map_location",
                    e.target.value,
                  )
                }
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="pickupTime" className="font-semibold">
                Pickup Timing
              </Label>
              <Input
                id="pickupTime"
                type="time"
                value={formData.pickUp?.pick_up_time || ""}
                onChange={(e) =>
                  updatePickUpField("pick_up_time", e.target.value)
                }
                className="mt-2 w-full sm:w-1/3"
              />
            </div>
          </div>
        </div>

        {/* Drop-off Section */}
        <div className="p-4 border border-slate-200 bg-slate-50/50 rounded-lg">
          <h4 className="font-semibold text-base mb-4 flex items-center gap-2">
            <span className="h-6 w-1 bg-green-600 rounded-full"></span>
            Drop-off Details
          </h4>

          <div className="space-y-4">
            <div>
              <Label htmlFor="dropAddress" className="font-semibold">
                Address
              </Label>
              <Input
                id="dropAddress"
                placeholder="Enter full address"
                value={formData.pickUp?.drop_off_address || ""}
                onChange={(e) =>
                  updatePickUpField("drop_off_address", e.target.value)
                }
                className="mt-2"
              />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label htmlFor="dropCity" className="font-semibold">
                  City
                </Label>
                <Input
                  id="dropCity"
                  placeholder="e.g., Mumbai"
                  value={formData.pickUp?.drop_off_city || ""}
                  onChange={(e) =>
                    updatePickUpField("drop_off_city", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="dropPinCode" className="font-semibold">
                  Pin Code
                </Label>
                <Input
                  id="dropPinCode"
                  placeholder="e.g., 400001"
                  value={formData.pickUp?.drop_off_pincode || ""}
                  onChange={(e) =>
                    updatePickUpField("drop_off_pincode", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="dropState" className="font-semibold">
                  State
                </Label>
                <Input
                  id="dropState"
                  placeholder="e.g., Maharashtra"
                  value={formData.pickUp?.drop_off_state || ""}
                  onChange={(e) =>
                    updatePickUpField("drop_off_state", e.target.value)
                  }
                  className="mt-2"
                />
              </div>
            </div>

            <div>
              <Label htmlFor="dropMapLink" className="font-semibold">
                Upload Google Map Location Link
              </Label>
              <Input
                id="dropMapLink"
                placeholder="Paste Google Maps link here"
                value={formData.pickUp?.drop_off_google_map_location || ""}
                onChange={(e) =>
                  updatePickUpField(
                    "drop_off_google_map_location",
                    e.target.value,
                  )
                }
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="dropTime" className="font-semibold">
                Drop-off Timing
              </Label>
              <Input
                id="dropTime"
                type="time"
                value={formData.pickUp?.drop_off_time || ""}
                onChange={(e) =>
                  updatePickUpField("drop_off_time", e.target.value)
                }
                className="mt-2 w-full sm:w-1/3"
              />
            </div>
          </div>
        </div>
      </div>

      <Separator />
    </>
  );
}

