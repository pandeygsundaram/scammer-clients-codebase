'use client';

import { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { 
  Camera, 
  Trash2, 
  Check,
  Loader2,
  Mail,
  Phone,
  User,
  Shield,
  Bell,
  CreditCard,
  Users,
  FileText,
  HelpCircle
} from 'lucide-react';
import { userAccountAPI, UserAccountData } from '@/lib/api/userAccountAPI';
import toast from 'react-hot-toast';

interface ProfileSettingsProps {
  onComplete?: () => void;
  isInitialSetup?: boolean;
}

const tabs = [
  { id: 'profile', label: 'Profile', icon: User },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'billing', label: 'Billing', icon: CreditCard },
  { id: 'team', label: 'Team', icon: Users },
  { id: 'inventory', label: 'Inventory Terms', icon: FileText },
];

export default function ProfileSettings({ onComplete, isInitialSetup = false }: ProfileSettingsProps) {
  const [activeTab, setActiveTab] = useState('profile');
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState<Partial<UserAccountData>>({
    registered_name: '',
    brand_name: '',
    established_year: '',
    about_company: '',
    image: null,
    location: '',
    city: '',
    address: '',
    pincode: '',
    state: '',
    contact_person: '',
    contact_person_designation: '',
    contact_person_email: '',
    contact_person_phone: '',
    website: '',
    linkedin_page: '',
    instagram: '',
    facebook_page: '',
    twitter: '',
    youtube_channel: '',
    behance_dribbble: '',
    agency_showreel: '',
    other_link: '',
  });

  const [sameAsRegistered, setSameAsRegistered] = useState(false);
  const [completionPercentage, setCompletionPercentage] = useState(0);

  useEffect(() => {
    loadProfile();
  }, []);

  useEffect(() => {
    if (sameAsRegistered && formData.registered_name) {
      setFormData(prev => ({
        ...prev,
        brand_name: prev.registered_name
      }));
    }
  }, [sameAsRegistered, formData.registered_name]);

  useEffect(() => {
    const allFields = [
      formData.registered_name,
      formData.brand_name,
      formData.established_year,
      formData.about_company,
      formData.image,
      formData.location,
      formData.city,
      formData.address,
      formData.pincode,
      formData.state,
      formData.contact_person,
      formData.contact_person_designation,
      formData.contact_person_email,
      formData.contact_person_phone,
      formData.website,
    ];

    const filledFields = allFields.filter(field => field && String(field).trim() !== '').length;
    const percentage = Math.round((filledFields / allFields.length) * 100);
    setCompletionPercentage(percentage);
  }, [formData]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const profile = await userAccountAPI.getProfile();
      
      setFormData({
        registered_name: profile.registered_name || '',
        brand_name: profile.brand_name || '',
        established_year: profile.established_year || '',
        about_company: profile.about_company || '',
        image: profile.image || null,
        location: profile.location || '',
        city: profile.city || '',
        address: profile.address || '',
        pincode: profile.pincode || '',
        state: profile.state || '',
        contact_person: profile.contact_person || '',
        contact_person_designation: profile.contact_person_designation || '',
        contact_person_email: profile.contact_person_email || '',
        contact_person_phone: profile.contact_person_phone || '',
        website: profile.website || '',
        linkedin_page: profile.linkedin_page || '',
        instagram: profile.instagram || '',
        facebook_page: profile.facebook_page || '',
        twitter: profile.twitter || '',
        youtube_channel: profile.youtube_channel || '',
        behance_dribbble: profile.behance_dribbble || '',
        agency_showreel: profile.agency_showreel || '',
        other_link: profile.other_link || '',
      });

      if (profile.brand_name === profile.registered_name && profile.brand_name) {
        setSameAsRegistered(true);
      }

    } catch (error) {
      console.error('Error loading profile:', error);
      if (!isInitialSetup) {
        toast.error('Failed to load profile settings');
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: keyof UserAccountData, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      toast.error('Image size must be less than 2MB');
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error('Please upload a valid image file');
      return;
    }

    try {
      setIsUploadingImage(true);
      const imageUrl = await userAccountAPI.uploadImage(file);
      setFormData(prev => ({ ...prev, image: imageUrl }));
      toast.success('Logo uploaded successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload logo');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleRemoveLogo = async () => {
    try {
      setIsUploadingImage(true);
      await userAccountAPI.updateProfile({ image: '' } as UserAccountData);
      setFormData(prev => ({ ...prev, image: null }));
      toast.success('Logo removed successfully!');
    } catch (error) {
      console.error('Error removing logo:', error);
      toast.error('Failed to remove logo');
    } finally {
      setIsUploadingImage(false);
    }
  };

  const handleSave = async () => {
    const requiredFields = {
      registered_name: 'Registered Company Name',
      city: 'City',
      address: 'Complete Address',
      pincode: 'Pincode',
      state: 'State',
      contact_person_email: 'Email Address',
      contact_person_phone: 'Phone Number',
    };

    for (const [field, label] of Object.entries(requiredFields)) {
      if (!formData[field as keyof UserAccountData] || String(formData[field as keyof UserAccountData]).trim() === '') {
        toast.error(`${label} is required`);
        return;
      }
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (formData.contact_person_email && !emailRegex.test(formData.contact_person_email)) {
      toast.error('Please enter a valid email address');
      return;
    }

    if (formData.contact_person_phone && formData.contact_person_phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    try {
      setIsSaving(true);
      await userAccountAPI.updateProfile(formData);
      toast.success('Profile settings saved successfully!');
      
      if (isInitialSetup && onComplete) {
        onComplete();
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to save profile settings';
      toast.error(errorMessage);
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading profile settings...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background p-4 md:p-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header Card */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-card rounded-2xl border border-border p-6"
        >
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Agency Settings</h1>
              <p className="text-muted-foreground text-sm mt-1">
                Manage your agency profile, security preferences, and operational configurations.
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={loadProfile}
                disabled={isSaving}
                className="px-5 py-2.5 bg-card border border-border text-foreground rounded-lg font-medium text-sm hover:bg-secondary transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={isSaving}
                className="px-5 py-2.5 bg-foreground text-card rounded-lg font-medium text-sm hover:bg-foreground/90 transition-colors disabled:opacity-50 flex items-center gap-2"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Saving...
                  </>
                ) : (
                  'Save Changes'
                )}
              </button>
            </div>
          </div>
        </motion.div>

        {/* Tabs Card */}
        <motion.div
          initial={{ opacity: 0, y: -5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.05 }}
          className="bg-card rounded-2xl border border-border p-4"
        >
          <div className="flex flex-wrap items-center justify-center gap-1.5">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-2.5 rounded-lg font-medium text-sm transition-all ${
                    activeTab === tab.id
                      ? 'bg-card border border-primary text-foreground'
                      : 'text-muted-foreground hover:text-foreground hover:bg-secondary border border-transparent'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>
          <div className="flex justify-center mt-2">
            <button className="flex items-center gap-2 px-4 py-2 text-muted-foreground hover:text-foreground text-sm font-medium transition-colors">
              <HelpCircle className="w-4 h-4" />
              Help & Support
            </button>
          </div>
        </motion.div>

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {/* Left Column - Forms */}
          <div className="lg:col-span-2 space-y-5">
            {/* Basic Information */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">Basic Information</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Primary details about your agency location and branding.
              </p>

              <div className="space-y-5">
                {/* Registered Company Name */}
                <div>
                  <label className="form-label">
                    Register Company Name as per Goverment <span className="text-destructive">*</span>
                  </label>
                  <input
                    type="text"
                    value={formData.registered_name || ''}
                    onChange={(e) => handleInputChange('registered_name', e.target.value)}
                    placeholder="Pixel Perfect Digital Agency Pvt Ltd"
                    className="form-input"
                  />
                </div>

                {/* Brand Name + Established Year Row */}
                <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
                  <div className="md:col-span-5">
                    <label className="form-label">
                      Brand/Company Name people have to see <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.brand_name || ''}
                      onChange={(e) => handleInputChange('brand_name', e.target.value)}
                      disabled={sameAsRegistered}
                      placeholder="Pixel Perfect"
                      className="form-input"
                    />
                  </div>
                  
                  <div className="md:col-span-3 flex items-center gap-2 pb-3.5">
                    <input
                      type="checkbox"
                      id="sameAsRegistered"
                      checked={sameAsRegistered}
                      onChange={(e) => setSameAsRegistered(e.target.checked)}
                      className="w-4 h-4 accent-foreground rounded border-border"
                    />
                    <label htmlFor="sameAsRegistered" className="text-sm text-muted-foreground whitespace-nowrap">
                      Same as Registered
                    </label>
                  </div>

                  <div className="md:col-span-4">
                    <label className="form-label">
                      Established Year
                    </label>
                    <input
                      type="text"
                      value={formData.established_year || ''}
                      onChange={(e) => handleInputChange('established_year', e.target.value)}
                      placeholder="2015"
                      maxLength={4}
                      className="form-input"
                    />
                  </div>
                </div>

                {/* About Company Bio */}
                <div>
                  <label className="form-label">
                    About Company Bio
                  </label>
                  <textarea
                    value={formData.about_company || ''}
                    onChange={(e) => handleInputChange('about_company', e.target.value)}
                    placeholder="Describe your agency, services, location advantages... in 100 words"
                    rows={4}
                    maxLength={500}
                    className="form-textarea"
                  />
                </div>

                {/* Location & City */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">
                      Location/Branch Name <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.location || ''}
                      onChange={(e) => handleInputChange('location', e.target.value)}
                      placeholder="Corporate HQ"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">
                      City <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.city || ''}
                      onChange={(e) => handleInputChange('city', e.target.value)}
                      placeholder="Bengaluru"
                      className="form-input"
                    />
                  </div>
                </div>

                {/* Complete Address */}
                <div>
                  <label className="form-label">
                    Complete Address <span className="text-destructive">*</span>
                  </label>
                  <textarea
                    value={formData.address || ''}
                    onChange={(e) => handleInputChange('address', e.target.value)}
                    placeholder="WeWork Galaxy, 43, Residency Road, Shanthala Nagar, Ashok Nagar, Bengaluru, Karnataka 560025"
                    rows={2}
                    className="form-textarea"
                  />
                </div>

                {/* Pincode & State */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">
                      Pincode <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.pincode || ''}
                      onChange={(e) => handleInputChange('pincode', e.target.value)}
                      placeholder="560025"
                      maxLength={6}
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">
                      State <span className="text-destructive">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.state || ''}
                      onChange={(e) => handleInputChange('state', e.target.value)}
                      placeholder="Karnataka"
                      className="form-input"
                    />
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Contact Information */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">Contact Information</h3>
              <p className="text-sm text-muted-foreground mb-6">
                How clients and partners can reach you.
              </p>

              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">
                      Contact Person Name
                    </label>
                    <input
                      type="text"
                      value={formData.contact_person || ''}
                      onChange={(e) => handleInputChange('contact_person', e.target.value)}
                      placeholder="Rajesh Kumar"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">
                      Designation
                    </label>
                    <input
                      type="text"
                      value={formData.contact_person_designation || ''}
                      onChange={(e) => handleInputChange('contact_person_designation', e.target.value)}
                      placeholder="Marketing Manager"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">
                      Email Address <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="email"
                        value={formData.contact_person_email || ''}
                        onChange={(e) => handleInputChange('contact_person_email', e.target.value)}
                        placeholder="phoenix@pvr.com"
                        className="form-input pl-11"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="form-label">
                      Phone Number <span className="text-destructive">*</span>
                    </label>
                    <div className="relative">
                      <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                      <input
                        type="tel"
                        value={formData.contact_person_phone || ''}
                        onChange={(e) => handleInputChange('contact_person_phone', e.target.value)}
                        placeholder="+91 22 6655 4455"
                        className="form-input pl-11"
                      />
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Social Media & Online Presence */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">Social Media & Online Presence</h3>
              <p className="text-sm text-muted-foreground mb-6">
                Connect your digital footprint to your agency profile.
              </p>

              <div className="space-y-5">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Company Website</label>
                    <input
                      type="url"
                      value={formData.website || ''}
                      onChange={(e) => handleInputChange('website', e.target.value)}
                      placeholder="https://youragency.com"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">LinkedIn Company Page</label>
                    <input
                      type="url"
                      value={formData.linkedin_page || ''}
                      onChange={(e) => handleInputChange('linkedin_page', e.target.value)}
                      placeholder="LinkedIn profile URL"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Instagram</label>
                    <input
                      type="text"
                      value={formData.instagram || ''}
                      onChange={(e) => handleInputChange('instagram', e.target.value)}
                      placeholder="@username or profile URL"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Facebook Page</label>
                    <input
                      type="url"
                      value={formData.facebook_page || ''}
                      onChange={(e) => handleInputChange('facebook_page', e.target.value)}
                      placeholder="Page URL"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Twitter / X</label>
                    <input
                      type="text"
                      value={formData.twitter || ''}
                      onChange={(e) => handleInputChange('twitter', e.target.value)}
                      placeholder="@username or profile URL"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">YouTube Channel</label>
                    <input
                      type="url"
                      value={formData.youtube_channel || ''}
                      onChange={(e) => handleInputChange('youtube_channel', e.target.value)}
                      placeholder="Channel URL"
                      className="form-input"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="form-label">Behance / Dribbble</label>
                    <input
                      type="url"
                      value={formData.behance_dribbble || ''}
                      onChange={(e) => handleInputChange('behance_dribbble', e.target.value)}
                      placeholder="Portfolio URL"
                      className="form-input"
                    />
                  </div>

                  <div>
                    <label className="form-label">Agency Showreel</label>
                    <input
                      type="url"
                      value={formData.agency_showreel || ''}
                      onChange={(e) => handleInputChange('agency_showreel', e.target.value)}
                      placeholder="Vimeo or YouTube URL"
                      className="form-input"
                    />
                  </div>
                </div>

                <div>
                  <label className="form-label">Other Links (Clutch, Glassdoor, etc.)</label>
                  <input
                    type="url"
                    value={formData.other_link || ''}
                    onChange={(e) => handleInputChange('other_link', e.target.value)}
                    placeholder="Add other relevant URLs..."
                    className="form-input"
                  />
                </div>
              </div>
            </motion.div>
          </div>

          {/* Right Column - Logo & Completion */}
          <div className="space-y-5">
            {/* Agency Logo */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <h3 className="text-lg font-semibold text-foreground mb-1">Agency Logo</h3>
              <p className="text-sm text-muted-foreground mb-5">
                Visible on invoices and reports.
              </p>

              {/* Logo Preview */}
              <div className="relative w-full aspect-[4/3] bg-secondary/20 rounded-xl flex items-center justify-center mb-4 overflow-hidden border border-border">
                {isUploadingImage ? (
                  <div className="flex flex-col items-center gap-2">
                    <Loader2 className="w-8 h-8 text-primary animate-spin" />
                    <p className="text-sm text-muted-foreground">Uploading...</p>
                  </div>
                ) : formData.image ? (
                  <>
                    <img
                      src={formData.image}
                      alt="Agency Logo"
                      className="w-full h-full object-contain p-4"
                    />
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-3 right-3 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                  </>
                ) : (
                  <div className="relative w-full h-full flex items-center justify-center">
                    <div className="text-muted-foreground/20 flex flex-col gap-1.5">
                      {[...Array(6)].map((_, i) => (
                        <div key={i} className="h-1.5 w-24 bg-current rounded-full opacity-40" />
                      ))}
                    </div>
                    <button
                      onClick={() => fileInputRef.current?.click()}
                      className="absolute bottom-3 right-3 w-10 h-10 bg-primary text-primary-foreground rounded-full flex items-center justify-center hover:bg-primary/90 transition-colors shadow-lg"
                    >
                      <Camera className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/jpg"
                  onChange={handleImageUpload}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isUploadingImage}
                  className="flex-1 px-4 py-2.5 bg-card border border-border text-foreground rounded-xl hover:bg-secondary transition-colors flex items-center justify-center gap-2 font-medium text-sm disabled:opacity-50"
                >
                  <svg width="14" height="14" viewBox="0 0 14 14" fill="none" className="text-foreground">
                    <path d="M10 1.5L12.5 4L4.5 12H2V9.5L10 1.5Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                  Upload Photo
                </button>

                <button
                  onClick={handleRemoveLogo}
                  disabled={isUploadingImage || !formData.image}
                  className="px-4 py-2.5 bg-card border border-border text-foreground rounded-xl hover:bg-secondary transition-colors flex items-center justify-center gap-2 font-medium text-sm disabled:opacity-50"
                >
                  <Trash2 className="w-4 h-4" />
                  Remove Logo
                </button>
              </div>

              {/* Image Requirements */}
              <div className="mt-4 p-4 bg-secondary/30 rounded-xl text-center border border-border">
                <p className="text-sm font-medium text-foreground mb-0.5">
                  Image Requirements
                </p>
                <p className="text-xs text-muted-foreground">
                  400x400px • Max 2MB • JPG/PNG
                </p>
              </div>
            </motion.div>

            {/* Profile Completion */}
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.15 }}
              className="bg-card rounded-2xl border border-border p-6"
            >
              <h3 className="text-lg font-semibold text-foreground mb-4">Profile Completion</h3>
              
              <div className="mb-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm text-muted-foreground">Overall Progress</span>
                  <span className="text-base font-semibold text-primary">{completionPercentage}%</span>
                </div>
                <div className="w-full h-2 bg-secondary rounded-full overflow-hidden">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${completionPercentage}%` }}
                    transition={{ duration: 0.5 }}
                    className="h-full bg-primary rounded-full"
                  />
                </div>
              </div>

              {/* Completion Checklist */}
              <div className="space-y-3.5">
                <CompletionItem
                  label="Basic Info"
                  isComplete={!!(formData.registered_name && formData.city && formData.address && formData.pincode && formData.state)}
                />
                <CompletionItem
                  label="Billing Details"
                  isComplete={!!(formData.registered_name && formData.address)}
                />
                <CompletionItem
                  label="Contact Info"
                  isComplete={!!(formData.contact_person_email && formData.contact_person_phone)}
                />
                <CompletionItem
                  label="Agency Portfolio"
                  isComplete={!!(formData.website || formData.behance_dribbble)}
                  isPending
                />
                <CompletionItem
                  label="Team Members"
                  isComplete={false}
                  isPending
                />
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
}

interface CompletionItemProps {
  label: string;
  isComplete: boolean;
  isPending?: boolean;
}

function CompletionItem({ label, isComplete, isPending }: CompletionItemProps) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-3">
        <div className={`w-5 h-5 rounded-full flex items-center justify-center ${
          isComplete 
            ? 'bg-success/15' 
            : isPending 
              ? 'bg-warning/15' 
              : 'border border-border'
        }`}>
          {isComplete ? (
            <Check className="w-3 h-3 text-success" />
          ) : isPending ? (
            <div className="w-2 h-2 bg-warning rounded-full" />
          ) : null}
        </div>
        <span className="text-sm text-foreground">{label}</span>
      </div>
      <span className={`text-xs font-medium ${
        isComplete ? 'text-success' : 'text-warning'
      }`}>
        {isComplete ? 'Complete' : 'Pending'}
      </span>
    </div>
  );
}