// components/workspace/social-media/AddEditPlatformDialog.tsx

"use client";

import { useState, useEffect } from "react";
import { Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  UserPlatform,
  SocialMediaType,
  createUserPlatform,
  updateUserPlatform,
} from "@/lib/api/socialMediaProfile";
import toast from "react-hot-toast";

interface AddEditPlatformDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  platform: UserPlatform | null;
  availableSocialMedia: SocialMediaType[];
  onSaved: () => Promise<void>;
}

interface FieldEntry {
  key: string;
  value: string;
}

export function AddEditPlatformDialog({
  open,
  onOpenChange,
  platform,
  availableSocialMedia,
  onSaved,
}: AddEditPlatformDialogProps) {
  const isEdit = !!platform;

  const [selectedSocialMediaId, setSelectedSocialMediaId] = useState("");
  const [profileLink, setProfileLink] = useState("");
  const [fields, setFields] = useState<FieldEntry[]>([{ key: "", value: "" }]);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (open) {
      if (platform) {
        setSelectedSocialMediaId(platform.socialmedia.id);
        setProfileLink(platform.profile_link || "");
        const existing = Object.entries(platform.extra_fields || {}).map(
          ([key, value]) => ({ key, value: String(value) })
        );
        setFields(existing.length ? existing : [{ key: "", value: "" }]);
      } else {
        setSelectedSocialMediaId(availableSocialMedia[0]?.id || "");
        setProfileLink("");
        setFields([{ key: "", value: "" }]);
      }
    }
  }, [open, platform, availableSocialMedia]);

  const handleFieldChange = (index: number, part: "key" | "value", val: string) => {
    const newFields = [...fields];
    newFields[index][part] = val;
    setFields(newFields);
  };

  const addField = () => setFields([...fields, { key: "", value: "" }]);

  const removeField = (index: number) =>
    setFields(fields.filter((_, i) => i !== index));

  const handleSave = async () => {
    if (!isEdit && !selectedSocialMediaId) {
      toast.error("Please select a platform");
      return;
    }

    const extra_fields: Record<string, string | number> = {};
    for (const f of fields) {
      if (f.key.trim()) {
        const num = Number(f.value);
        extra_fields[f.key.trim()] = isNaN(num) ? f.value : num;
      }
    }

    try {
      setIsSaving(true);
      if (isEdit && platform) {
        await updateUserPlatform(platform.id, {
          profile_link: profileLink || undefined,
          extra_fields,
        });
        toast.success("Platform updated");
      } else {
        await createUserPlatform({
          socialmedia: selectedSocialMediaId,
          profile_link: profileLink || undefined,
          extra_fields,
        });
        toast.success("Platform added");
      }
      await onSaved();
    } catch (e) {
      toast.error(isEdit ? "Failed to update platform" : "Failed to add platform");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[520px]">
        <DialogHeader>
          <DialogTitle className="text-lg font-bold text-slate-900">
            {isEdit ? "Edit Platform" : "Add Platform"}
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4 py-2">
          {/* Platform Select - only for create */}
          {!isEdit && (
            <div className="space-y-1.5">
              <Label className="text-xs font-semibold text-slate-700">Platform</Label>
              <Select
                value={selectedSocialMediaId}
                onValueChange={setSelectedSocialMediaId}
              >
                <SelectTrigger className="h-10 bg-slate-50 border-slate-200">
                  <SelectValue placeholder="Select platform" />
                </SelectTrigger>
                <SelectContent>
                  {availableSocialMedia.map((sm) => (
                    <SelectItem key={sm.id} value={sm.id}>
                      {sm.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          {/* Profile Link */}
          <div className="space-y-1.5">
            <Label className="text-xs font-semibold text-slate-700">Profile Link</Label>
            <Input
              value={profileLink}
              onChange={(e) => setProfileLink(e.target.value)}
              placeholder="e.g. youtube.com/@yourchannel"
              variant="surface"
              className="h-10 border-slate-200 bg-slate-50 focus:bg-white"
            />
          </div>

          {/* Stats / Extra Fields */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs font-semibold text-slate-700">
                Stats / Metrics
              </Label>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={addField}
                className="h-7 px-2 text-xs text-[#4880FF] hover:bg-blue-50 gap-1"
              >
                <Plus className="w-3 h-3" /> Add Field
              </Button>
            </div>

            <div className="space-y-2">
              {fields.map((field, i) => (
                <div key={i} className="flex gap-2 items-center">
                  <Input
                    value={field.key}
                    onChange={(e) => handleFieldChange(i, "key", e.target.value)}
                    placeholder="Label (e.g. Subscribers)"
                    variant="surface"
                    inputSize="sm"
                    className="h-9 flex-1 border-slate-200 bg-slate-50 text-sm"
                  />
                  <Input
                    value={field.value}
                    onChange={(e) => handleFieldChange(i, "value", e.target.value)}
                    placeholder="Value (e.g. 500K)"
                    variant="surface"
                    inputSize="sm"
                    className="h-9 flex-1 border-slate-200 bg-slate-50 text-sm"
                  />
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-9 w-9 text-slate-400 hover:text-red-500 hover:bg-red-50 shrink-0"
                    onClick={() => removeField(i)}
                    disabled={fields.length === 1}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>

            <p className="text-[11px] text-slate-400">
              Add any stats you want to display — Subscribers, Followers, Views, etc.
            </p>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange(false)}
            disabled={isSaving}
            className="border-slate-200"
          >
            Cancel
          </Button>
          <Button
            variant="brand"
            onClick={handleSave}
            disabled={isSaving}
          >
            {isSaving ? "Saving..." : isEdit ? "Update Platform" : "Add Platform"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}