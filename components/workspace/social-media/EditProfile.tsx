'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { 
  FiInfo, 
  FiGlobe, 
  FiShare2, 
  FiGrid,
  FiUpload,
  FiTrash2,
  FiPlus,
  FiX
} from 'react-icons/fi';
import { cn } from '@/lib/utils';

interface ProfileData {
  channelName: string;
  creatorType: string;
  category: string;
  metaRole: string;
  youtubeCategories: string;
  languages: string;
  location: string;
  responseTime: string;
  about: string;
  platforms: Array<{ platform: string; handle: string }>;
  eventSections: Array<{
    id: string;
    name: string;
    events: Array<{ id: string; name: string; enabled: boolean }>;
  }>;
}

const initialProfile: ProfileData = {
  channelName: 'TV9 Kannada',
  creatorType: 'Brand',
  category: 'News Channel',
  metaRole: 'Entertainer, Educator, Influencer',
  youtubeCategories: 'Film, OTT, Food',
  languages: 'Kannada, English, Live Events',
  location: 'Bengaluru, Karnataka',
  responseTime: '2-4 hours',
  about: 'Leading Kannada news channel with extensive reach across Karnataka. Specializing in breaking news, exclusive interviews, and film industry coverage.',
  platforms: [
    { platform: 'YOUTUBE', handle: '@@TV9Kannada' },
    { platform: 'INSTAGRAM', handle: '@tv9kannada' },
  ],
  eventSections: [
    {
      id: 'pre-release',
      name: 'Pre-Release',
      events: [
        { id: '1', name: 'Film Title Reveal Coverage', enabled: true },
        { id: '2', name: 'Cast & Crew Interviews', enabled: true },
        { id: '3', name: 'Music Launch Event Coverage', enabled: true },
        { id: '4', name: 'Press Conference Live Streaming', enabled: true },
        { id: '5', name: 'Trailer Launch Special Segment', enabled: true },
      ]
    },
    {
      id: 'release-day',
      name: 'Release Day',
      events: [
        { id: '6', name: '1st Day 1st Show Coverage', enabled: true },
        { id: '7', name: 'Theatre Visit Live', enabled: true },
        { id: '8', name: 'Audience Reaction Compilation', enabled: true },
        { id: '9', name: 'Celebrity Support Coverage', enabled: true },
      ]
    },
    {
      id: 'post-release',
      name: 'Post-Release',
      events: [
        { id: '10', name: 'Success Meet Coverage', enabled: true },
        { id: '11', name: 'Box Office Updates', enabled: true },
        { id: '12', name: 'Panel Discussion with Team', enabled: true },
        { id: '13', name: 'Review Round-up', enabled: true },
      ]
    },
  ],
};

interface EditProfileProps {
  open: boolean;
  onClose: () => void;
  onSave: (data: ProfileData) => void;
}

export function EditProfile({ open, onClose, onSave }: EditProfileProps) {
  const [profile, setProfile] = useState<ProfileData>(initialProfile);
  const [saved, setSaved] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (open) {
      setIsAnimating(true);
    }
  }, [open]);

  const handleClose = () => {
    setIsAnimating(false);
    setTimeout(() => {
      onClose();
    }, 300);
  };

  const handleSave = () => {
    onSave(profile);
    setSaved(true);
    setTimeout(() => {
      setSaved(false);
      handleClose();
    }, 1000);
  };

  const handleAddEvent = (sectionId: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map(section =>
        section.id === sectionId
          ? {
              ...section,
              events: [
                ...section.events,
                { id: Date.now().toString(), name: '', enabled: true }
              ]
            }
          : section
      )
    });
  };

  const handleUpdateEvent = (sectionId: string, eventId: string, name: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map(section =>
        section.id === sectionId
          ? {
              ...section,
              events: section.events.map(event =>
                event.id === eventId ? { ...event, name } : event
              )
            }
          : section
      )
    });
  };

  const handleRemoveEvent = (sectionId: string, eventId: string) => {
    setProfile({
      ...profile,
      eventSections: profile.eventSections.map(section =>
        section.id === sectionId
          ? {
              ...section,
              events: section.events.filter(event => event.id !== eventId)
            }
          : section
      )
    });
  };

  if (!open && !isAnimating) return null;

  return (
    <>
      {/* Overlay */}
      <div
        className={cn(
          'fixed inset-0 bg-black/50 z-50 transition-opacity duration-300',
          isAnimating ? 'opacity-100' : 'opacity-0'
        )}
        onClick={handleClose}
      />

      {/* Drawer */}
      <div
        className={cn(
          'fixed inset-y-0 right-0 z-50 w-full sm:max-w-[900px] bg-background shadow-2xl transition-transform duration-300 ease-out overflow-hidden flex flex-col',
          isAnimating ? 'translate-x-0' : 'translate-x-full'
        )}
      >
        {/* Header */}
        <div className="bg-background border-b border-border shrink-0">
          <div className="px-6 py-4 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Edit Profile</h1>
              <p className="text-sm text-muted-foreground mt-1">
                Update details for <span className="text-primary font-medium">TV9 Kannada</span>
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
              >
                <FiX className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto scrollbar-thin">
          <div className="px-6 py-8 space-y-6">
            {/* Basic Info Section */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-blue-50 rounded-lg">
                  <FiInfo className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Basic Info</h2>
                  <p className="text-sm text-muted-foreground">Identity and categorization</p>
                </div>
              </div>

              {/* Profile Picture */}
              <div className="mb-6">
                <label className="text-sm font-medium mb-2 block">Profile Picture</label>
                <p className="text-xs text-muted-foreground mb-3">Recommended 800x800px. JPG, PNG supported.</p>
                <div className="flex items-center gap-4">
                  <div className="w-20 h-20 rounded-full bg-gray-900 flex items-center justify-center text-white text-2xl font-bold">
                    N
                  </div>
                  <div className="flex gap-2">
                    <Button variant="outline" size="sm" className="gap-2">
                      <FiUpload className="w-4 h-4" />
                      Upload New
                    </Button>
                    <Button variant="outline" size="sm" className="text-red-600 hover:text-red-700">
                      Remove
                    </Button>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Channel Name</label>
                  <Input
                    value={profile.channelName}
                    onChange={(e) => setProfile({ ...profile, channelName: e.target.value })}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Creator Type</label>
                    <Select value={profile.creatorType} onValueChange={(value) => setProfile({ ...profile, creatorType: value })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Brand">Brand</SelectItem>
                        <SelectItem value="Individual">Individual</SelectItem>
                        <SelectItem value="Agency">Agency</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Category</label>
                    <Input
                      value={profile.category}
                      onChange={(e) => setProfile({ ...profile, category: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <FiShare2 className="w-4 h-4 text-pink-600" />
                    Meta Role / Niche
                  </label>
                  <Input
                    value={profile.metaRole}
                    onChange={(e) => setProfile({ ...profile, metaRole: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 flex items-center gap-2">
                    <FiGrid className="w-4 h-4 text-red-600" />
                    YouTube Categories
                  </label>
                  <Input
                    value={profile.youtubeCategories}
                    onChange={(e) => setProfile({ ...profile, youtubeCategories: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Languages</label>
                  <Input
                    value={profile.languages}
                    onChange={(e) => setProfile({ ...profile, languages: e.target.value })}
                  />
                </div>
              </div>
            </div>

            {/* Details & Location Section */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center gap-3 mb-6">
                <div className="p-2 bg-purple-50 rounded-lg">
                  <FiGlobe className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground">Details & Location</h2>
                  <p className="text-sm text-muted-foreground">Where you are and what you do</p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Location</label>
                    <Input
                      value={profile.location}
                      onChange={(e) => setProfile({ ...profile, location: e.target.value })}
                      placeholder="City, State/Country"
                    />
                  </div>

                  <div>
                    <label className="text-sm font-medium mb-2 block">Response Time</label>
                    <Input
                      value={profile.responseTime}
                      onChange={(e) => setProfile({ ...profile, responseTime: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">About</label>
                  <Textarea
                    value={profile.about}
                    onChange={(e) => setProfile({ ...profile, about: e.target.value })}
                    rows={4}
                  />
                </div>
              </div>
            </div>

            {/* Social Platforms Section */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-pink-50 rounded-lg">
                    <FiShare2 className="w-5 h-5 text-pink-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">Social Platforms</h2>
                    <p className="text-sm text-muted-foreground">Connected accounts</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="gap-2 text-primary">
                  <FiPlus className="w-4 h-4" />
                  ADD
                </Button>
              </div>

              <div className="space-y-3">
                {profile.platforms.map((platform, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-4 bg-muted/50 rounded-lg">
                    <div className="flex-1">
                      <p className="text-xs font-semibold text-muted-foreground mb-1">{platform.platform}</p>
                      <p className="text-sm text-foreground">{platform.handle}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Core Deliverables Section */}
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-orange-50 rounded-lg">
                    <FiGrid className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <h2 className="font-semibold text-foreground">Core Deliverables</h2>
                    <p className="text-sm text-muted-foreground">Service offerings</p>
                  </div>
                </div>
                <Button variant="outline" size="sm" className="gap-2 text-primary">
                  <FiPlus className="w-4 h-4" />
                  SECTION
                </Button>
              </div>

              <div className="space-y-6">
                {profile.eventSections.map((section) => (
                  <div key={section.id} className="border border-border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-semibold text-foreground">{section.name}</h3>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <FiTrash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>

                    <div className="space-y-2">
                      {section.events.map((event) => (
                        <div key={event.id} className="flex items-center gap-2">
                          <div className="w-2 h-2 rounded-full bg-blue-600 shrink-0" />
                          <Input
                            value={event.name}
                            onChange={(e) => handleUpdateEvent(section.id, event.id, e.target.value)}
                            className="flex-1"
                            placeholder="Event name"
                          />
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 shrink-0"
                            onClick={() => handleRemoveEvent(section.id, event.id)}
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
                      >
                        <FiPlus className="w-4 h-4" />
                        Add Item
                      </Button>
                    </div>
                  </div>
                ))}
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
                <Badge variant="outline" className="text-green-600 border-green-300 bg-green-50">
                  <span className="w-2 h-2 rounded-full bg-green-600 mr-2" />
                  All changes saved
                </Badge>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={handleClose}>
                Cancel
              </Button>
              <Button onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}