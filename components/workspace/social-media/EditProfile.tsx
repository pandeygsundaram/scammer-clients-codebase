"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  FiInfo,
  FiGlobe,
  FiShare2,
  FiGrid,
  FiPlus,
  FiX,
  FiImage,
  FiTrash2,
} from "react-icons/fi";
import { cn } from "@/lib/utils";
import {
  ProfileData,
  updateAccountProfile,
  UpdateProfilePayload,
} from "@/lib/api/social-media";
import { useToast } from "@/hooks/use-toast";

interface FrontendProfileData {
  metaRole: string;
  youtubeCategories: string;
  languages: string;
  location: string;
  responseTime: string;
  eventSections: Array<{
    id: string;
    name: string;
    events: Array<{ id: string; name: string; enabled: boolean }>;
  }>;
}

interface EditProfileProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: FrontendProfileData) => void;
  frontendData: FrontendProfileData;
  apiProfile: ProfileData | null;
  onProfileUpdate: () => void;
}

export function EditProfile({
  open,
  onClose,
  onSave,
  frontendData,
  apiProfile,
  onProfileUpdate,
}: EditProfileProps) {
  const { toast } = useToast();
  const [profile, setProfile] = useState<FrontendProfileData>(frontendData);
  const [saved, setSaved] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Backend editable fields
  const [name, setName] = useState("");
  const [influencerType, setInfluencerType] = useState("");
  const [tags, setTags] = useState("");
  const [description, setDescription] = useState("");
  const [youtubeCategory, setYoutubeCategory] = useState("");
  const [metaRole, setMetaRole] = useState("");
  const [responseTime, setResponseTime] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  useEffect(() => {
    if (open) {
      setIsAnimating(true);
      setProfile(frontendData);

      // Load backend data
      if (apiProfile) {
        setName(apiProfile.name || "");
        setInfluencerType(apiProfile.influencer_type || "");
        setTags(apiProfile.tags || "");
        setDescription(apiProfile.description || "");
        setYoutubeCategory(apiProfile.youtube_category || "");
        setMetaRole(apiProfile.meta_role || "");
        setResponseTime(apiProfile.response_time || "");
        setImageUrl(apiProfile.image || "");
      }
    }
  }, [open, frontendData, apiProfile]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);

      // Save backend changes
      const backendPayload: UpdateProfilePayload = {
        name,
        influencer_type: influencerType,
        tags,
        description,
        youtube_category: youtubeCategory || null,
        meta_role: metaRole || null,
        response_time: responseTime || null,
        image: imageUrl,
      };

      console.log("💾 Saving profile:", backendPayload);
      await updateAccountProfile(backendPayload);

      // Save frontend changes
      onSave(profile);

      // Refresh profile data
      console.log("🔄 Refreshing profile...");
      await onProfileUpdate();

      setSaved(true);
      toast({
        title: "Profile updated",
        description: "Your profile has been updated successfully.",
      });

      setTimeout(() => {
        setSaved(false);
        handleClose();
      }, 1000);
    } catch (error) {
      console.error("❌ Error saving profile:", error);
      toast({
        title: "Error",
        description:
          error instanceof Error ? error.message : "Failed to update profile",
        variant: "destructive",
      });
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddSection = () => {
    setProfile({
      ...profile,
      eventSections: [
        ...profile.eventSections,
        {
          id: Date.now().toString(),
          name: "",
          events: [
            { id: Date.now().toString() + "-1", name: "", enabled: true },
          ],
        },
      ],
    });
  };

  const handleRemoveSection = (sectionId: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.filter(
        (section) => section.id !== sectionId,
      ),
    });
  };

  const handleUpdateSectionName = (sectionId: string, name: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map((section) =>
        section.id === sectionId ? { ...section, name } : section,
      ),
    });
  };

  const handleAddEvent = (sectionId: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              events: [
                ...section.events,
                { id: Date.now().toString(), name: "", enabled: true },
              ],
            }
          : section,
      ),
    });
  };

  const handleUpdateEvent = (
    sectionId: string,
    eventId: string,
    name: string,
  ) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              events: section.events.map((event) =>
                event.id === eventId ? { ...event, name } : event,
              ),
            }
          : section,
      ),
    });
  };

  const handleRemoveEvent = (sectionId: string, eventId: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map((section) =>
        section.id === sectionId
          ? {
              ...section,
              events: section.events.filter((event) => event.id !== eventId),
            }
          : section,
      ),
    });
  };

  if (!open && !isAnimating) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          "fixed inset-0 bg-black/50 z-50 transition-opacity duration-300",
          isAnimating ? "opacity-100" : "opacity-0",
        )}
        onClick={handleClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          "fixed inset-y-0 right-0 z-50 w-full sm:max-w-[900px] bg-background shadow-2xl transition-transform duration-300 ease-out overflow-hidden flex flex-col",
          isAnimating ? "translate-x-0" : "translate-x-full",
        )}
      >
        {/* Header */}
        <div className="bg-background border-b border-border shrink-0">
          <div className="px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">
                Edit Profile
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Update your profile information and settings
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="text-xs px-3 py-1">
                EDITING MODE
              </Badge>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleClose}
                className="h-8 w-8"
                disabled={isSaving}
              >
                <FiX className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="px-6 py-8 space-y-6">
            {/* Profile Image Section */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <FiImage className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">
                    Profile Image
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Update your profile picture
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-6">
                {/* Current Image Preview */}
                <div className="w-24 h-24 rounded-lg bg-muted border border-border flex items-center justify-center overflow-hidden shrink-0">
                  {imageUrl ? (
                    <img
                      src={imageUrl}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
                      <FiImage className="w-8 h-8 text-primary" />
                    </div>
                  )}
                </div>

                {/* Image URL Input */}
                <div className="flex-1">
                  <label className="text-sm font-medium mb-2 block">
                    Image URL
                  </label>
                  <Input
                    value={imageUrl}
                    onChange={(e) => setImageUrl(e.target.value)}
                    placeholder="https://example.com/image.jpg"
                    disabled={isSaving}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Enter the URL of your profile image
                  </p>
                </div>
              </div>
            </div>

            {/* Basic Info Section - Backend Fields */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <FiInfo className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">
                    Basic Information
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Identity and categorization
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Channel Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter channel name"
                    disabled={isSaving}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Influencer Type <span className="text-red-500">*</span>
                  </label>
                  <Select
                    value={influencerType}
                    onValueChange={setInfluencerType}
                    disabled={isSaving}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="individual">Individual</SelectItem>
                      <SelectItem value="business">Business</SelectItem>
                      <SelectItem value="organization">Organization</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Tags</label>
                  <Input
                    value={tags}
                    onChange={(e) => setTags(e.target.value)}
                    placeholder="e.g., Daily News, Entertainment, Tech"
                    disabled={isSaving}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Comma-separated tags that describe your content
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Description
                  </label>
                  <Textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Describe your channel and what you do..."
                    rows={4}
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>

            {/* Platform Categories Section - Backend Fields */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-orange-50 rounded-lg">
                  <FiShare2 className="w-5 h-5 text-orange-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">
                    Platform Categories
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Specify your content categories
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <FiGrid className="w-4 h-4 text-red-600" />
                    YouTube Category
                  </label>
                  <Input
                    value={youtubeCategory}
                    onChange={(e) => setYoutubeCategory(e.target.value)}
                    placeholder="e.g., Film, OTT, Food"
                    disabled={isSaving}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <FiShare2 className="w-4 h-4 text-pink-600" />
                    Meta Role / Niche
                  </label>
                  <Input
                    value={metaRole}
                    onChange={(e) => setMetaRole(e.target.value)}
                    placeholder="e.g., Entertainer, Educator, Influencer"
                    disabled={isSaving}
                  />
                </div>
              </div>
            </div>

            {/* Frontend Settings Section */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-green-50 rounded-lg">
                  <FiGlobe className="w-5 h-5 text-green-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">
                    Additional Settings
                  </h2>
                  <p className="text-sm text-muted-foreground">
                    Location and preferences
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">
                    Languages
                  </label>
                  <Input
                    value={profile.languages}
                    onChange={(e) =>
                      setProfile({ ...profile, languages: e.target.value })
                    }
                    placeholder="e.g., Kannada, English, Live Events"
                    disabled={isSaving}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Location
                    </label>
                    <Input
                      value={profile.location}
                      onChange={(e) =>
                        setProfile({ ...profile, location: e.target.value })
                      }
                      placeholder="City, State/Country"
                      disabled={isSaving}
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">
                      Response Time
                    </label>
                    <Input
                      value={responseTime}
                      onChange={(e) => setResponseTime(e.target.value)}
                      placeholder="e.g., 2-4 hours"
                      disabled={isSaving}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Core Deliverables Section - Frontend Data */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-50 rounded-lg">
                    <FiGrid className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">
                      Core Deliverables
                    </h2>
                    <p className="text-sm text-muted-foreground">
                      Service offerings and capabilities
                    </p>
                  </div>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="gap-2 text-primary"
                  onClick={handleAddSection}
                  disabled={isSaving}
                >
                  <FiPlus className="w-4 h-4" />
                  ADD SECTION
                </Button>
              </div>

              <div className="space-y-6">
                {profile.eventSections.map((section) => (
                  <div
                    key={section.id}
                    className="border border-border rounded-lg p-4"
                  >
                    <div className="flex items-center gap-2 mb-4">
                      <Input
                        value={section.name}
                        onChange={(e) =>
                          handleUpdateSectionName(section.id, e.target.value)
                        }
                        className="flex-1 font-semibold"
                        placeholder="Section name (e.g., Pre-Release, Release Day)"
                        disabled={isSaving}
                      />
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleRemoveSection(section.id)}
                        disabled={isSaving}
                      >
                        <FiTrash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {section.events.map((event) => (
                        <div key={event.id} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-green-600 shrink-0" />
                          <Input
                            value={event.name}
                            onChange={(e) =>
                              handleUpdateEvent(
                                section.id,
                                event.id,
                                e.target.value,
                              )
                            }
                            className="flex-1"
                            placeholder="Event name"
                            disabled={isSaving}
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={() =>
                              handleRemoveEvent(section.id, event.id)
                            }
                            disabled={isSaving}
                          >
                            <FiX className="w-4 h-4 text-muted-foreground" />
                          </Button>
                        </div>
                      ))}

                      <Button
                        variant="ghost"
                        size="sm"
                        className="gap-2 text-muted-foreground mt-2"
                        onClick={() => handleAddEvent(section.id)}
                        disabled={isSaving}
                      >
                        <FiPlus className="w-4 h-4" />
                        Add Item
                      </Button>
                    </div>
                  </div>
                ))}

                {profile.eventSections.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <p className="text-sm mb-2">No sections yet</p>
                    <p className="text-xs">
                      Click &quote;ADD SECTION&quot; to add a section
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Bottom padding for footer */}
            <div className="h-24" />
          </div>
        </div>

        {/* Footer */}
        <div className="bg-background border-t border-border shrink-0">
          <div className="px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              {saved && (
                <Badge
                  variant="outline"
                  className="text-green-600 border-green-300 bg-green-50"
                >
                  <span className="w-2 h-2 rounded-full bg-green-600 mr-2" />
                  All changes saved
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button
                variant="outline"
                onClick={handleClose}
                disabled={isSaving}
              >
                Cancel
              </Button>
              <Button onClick={handleSave} disabled={isSaving}>
                {isSaving ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
