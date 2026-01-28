import { Input } from '../../ui/input';
import { Label } from '../../ui/label';
import { Textarea } from '../../ui/textarea';
import { Button } from '../../ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../../ui/select';
import { Card } from '../../ui/card';
import { Upload, X, Plus, Camera, Film, Award, Star, Trash2, Edit } from 'lucide-react';
import { useState } from 'react';

export function CastProfile() {
  const [skills, setSkills] = useState(['Method Acting', 'Voice Modulation', 'Classical Dance']);
  const [newSkill, setNewSkill] = useState('');
  const [languages, setLanguages] = useState(['Hindi', 'English', 'Marathi']);
  const [newLanguage, setNewLanguage] = useState('');
  const [accents, setAccents] = useState(['British', 'American']);
  const [newAccent, setNewAccent] = useState('');

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill('');
    }
  };

  const removeSkill = (skill: string) => setSkills(skills.filter(s => s !== skill));
  
  const addLanguage = () => {
    if (newLanguage.trim() && !languages.includes(newLanguage.trim())) {
      setLanguages([...languages, newLanguage.trim()]);
      setNewLanguage('');
    }
  };

  const removeLanguage = (lang: string) => setLanguages(languages.filter(l => l !== lang));

  const addAccent = () => {
    if (newAccent.trim() && !accents.includes(newAccent.trim())) {
      setAccents([...accents, newAccent.trim()]);
      setNewAccent('');
    }
  };

  const removeAccent = (accent: string) => setAccents(accents.filter(a => a !== accent));

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-6">
        {/* Basic Information */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Camera className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">Basic Information</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fullName" className="text-[#374151] text-sm font-medium">Legal Name *</Label>
              <Input id="fullName" placeholder="Full legal name" defaultValue="Priya Sharma" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="stageName" className="text-[#374151] text-sm font-medium">Stage / Screen Name</Label>
              <Input id="stageName" placeholder="Professional name" defaultValue="Priya S" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email" className="text-[#374151] text-sm font-medium">Email *</Label>
              <Input id="email" type="email" placeholder="email@example.com" defaultValue="priya@example.com" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="phone" className="text-[#374151] text-sm font-medium">Phone Number *</Label>
              <Input id="phone" placeholder="+91 98765 43210" defaultValue="+91 98765 43210" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="col-span-2 space-y-2">
              <Label htmlFor="bio" className="text-[#374151] text-sm font-medium">Professional Bio</Label>
              <Textarea 
                id="bio" 
                placeholder="Describe your acting background, notable works, and career highlights..."
                defaultValue="Trained method actor with 8+ years of experience in Hindi cinema and OTT platforms. Known for versatile character portrayals and dedication to craft."
                className="rounded-lg border-[#E5E7EB] min-h-[100px]"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="gender" className="text-[#374151] text-sm font-medium">Gender</Label>
              <Select defaultValue="female">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select gender" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="male">Male</SelectItem>
                  <SelectItem value="female">Female</SelectItem>
                  <SelectItem value="non-binary">Non-Binary</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                  <SelectItem value="prefer-not-to-say">Prefer not to say</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="dob" className="text-[#374151] text-sm font-medium">Date of Birth</Label>
              <Input id="dob" type="date" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="location" className="text-[#374151] text-sm font-medium">Current Location *</Label>
              <Select defaultValue="mumbai">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue placeholder="Select location" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="mumbai">Mumbai, India</SelectItem>
                  <SelectItem value="delhi">Delhi, India</SelectItem>
                  <SelectItem value="bangalore">Bangalore, India</SelectItem>
                  <SelectItem value="chennai">Chennai, India</SelectItem>
                  <SelectItem value="kolkata">Kolkata, India</SelectItem>
                  <SelectItem value="hyderabad">Hyderabad, India</SelectItem>
                  <SelectItem value="pune">Pune, India</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="willingToRelocate" className="text-[#374151] text-sm font-medium">Willing to Relocate?</Label>
              <Select defaultValue="yes">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                  <SelectItem value="depends">Depends on project</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </Card>

        {/* Physical Attributes */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">Physical Attributes</h3>
          <div className="grid grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label htmlFor="height" className="text-[#374151] text-sm font-medium">Height (cm)</Label>
              <Input id="height" type="number" placeholder="165" defaultValue="165" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="weight" className="text-[#374151] text-sm font-medium">Weight (kg)</Label>
              <Input id="weight" type="number" placeholder="55" defaultValue="55" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="bodyType" className="text-[#374151] text-sm font-medium">Body Type</Label>
              <Select defaultValue="athletic">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="slim">Slim</SelectItem>
                  <SelectItem value="athletic">Athletic</SelectItem>
                  <SelectItem value="average">Average</SelectItem>
                  <SelectItem value="muscular">Muscular</SelectItem>
                  <SelectItem value="heavy">Heavy</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="complexion" className="text-[#374151] text-sm font-medium">Complexion</Label>
              <Select defaultValue="fair">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="very-fair">Very Fair</SelectItem>
                  <SelectItem value="fair">Fair</SelectItem>
                  <SelectItem value="wheatish">Wheatish</SelectItem>
                  <SelectItem value="dusky">Dusky</SelectItem>
                  <SelectItem value="dark">Dark</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="eyeColor" className="text-[#374151] text-sm font-medium">Eye Color</Label>
              <Select defaultValue="brown">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="brown">Brown</SelectItem>
                  <SelectItem value="black">Black</SelectItem>
                  <SelectItem value="hazel">Hazel</SelectItem>
                  <SelectItem value="green">Green</SelectItem>
                  <SelectItem value="blue">Blue</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hairColor" className="text-[#374151] text-sm font-medium">Hair Color</Label>
              <Select defaultValue="black">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="black">Black</SelectItem>
                  <SelectItem value="brown">Brown</SelectItem>
                  <SelectItem value="blonde">Blonde</SelectItem>
                  <SelectItem value="red">Red</SelectItem>
                  <SelectItem value="grey">Grey</SelectItem>
                  <SelectItem value="other">Other/Dyed</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="hairLength" className="text-[#374151] text-sm font-medium">Hair Length</Label>
              <Select defaultValue="long">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="short">Short</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="long">Long</SelectItem>
                  <SelectItem value="bald">Bald</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="tattoos" className="text-[#374151] text-sm font-medium">Visible Tattoos?</Label>
              <Select defaultValue="no">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="yes">Yes</SelectItem>
                  <SelectItem value="no">No</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="chest" className="text-[#374151] text-sm font-medium">Chest (inches)</Label>
              <Input id="chest" type="number" placeholder="34" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="waist" className="text-[#374151] text-sm font-medium">Waist (inches)</Label>
              <Input id="waist" type="number" placeholder="28" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>
            <div className="space-y-2">
              <Label htmlFor="hips" className="text-[#374151] text-sm font-medium">Hips (inches)</Label>
              <Input id="hips" type="number" placeholder="36" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>
          </div>
        </Card>

        {/* Professional Skills & Training */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Film className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">Professional Skills & Training</h3>
          </div>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="experience" className="text-[#374151] text-sm font-medium">Years of Experience</Label>
              <Input id="experience" type="number" placeholder="5" defaultValue="8" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">Acting Skills & Special Abilities</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {skills.map((skill) => (
                  <span
                    key={skill}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#EEF2FF] text-[#4880FF] rounded-lg text-sm font-medium"
                  >
                    {skill}
                    <button onClick={() => removeSkill(skill)} className="hover:text-[#3D6FE6]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newSkill}
                  onChange={(e) => setNewSkill(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSkill())}
                  placeholder="e.g., Stage Combat, Horse Riding, Singing..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button onClick={addSkill} variant="outline" className="rounded-lg border-[#E5E7EB] h-11 px-4">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="actingSchool" className="text-[#374151] text-sm font-medium">Acting School / Institution</Label>
                <Input id="actingSchool" placeholder="e.g., FTII, NSD" className="rounded-lg border-[#E5E7EB] h-11" />
              </div>

              <div className="space-y-2">
                <Label htmlFor="graduationYear" className="text-[#374151] text-sm font-medium">Graduation Year</Label>
                <Input id="graduationYear" type="number" placeholder="2018" className="rounded-lg border-[#E5E7EB] h-11" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="certifications" className="text-[#374151] text-sm font-medium">Certifications & Awards</Label>
              <Textarea 
                id="certifications" 
                placeholder="List any acting certifications, workshops attended, or awards won..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* Languages & Accents */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">Languages & Accents</h3>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">Languages Spoken</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {languages.map((lang) => (
                  <span
                    key={lang}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#F0FDF4] text-[#16A34A] rounded-lg text-sm font-medium"
                  >
                    {lang}
                    <button onClick={() => removeLanguage(lang)} className="hover:text-[#15803D]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newLanguage}
                  onChange={(e) => setNewLanguage(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addLanguage())}
                  placeholder="Add language..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button onClick={addLanguage} variant="outline" className="rounded-lg border-[#E5E7EB] h-11 px-4">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-[#374151] text-sm font-medium">Accents Mastered</Label>
              <div className="flex flex-wrap gap-2 mb-2">
                {accents.map((accent) => (
                  <span
                    key={accent}
                    className="inline-flex items-center gap-1 px-3 py-1.5 bg-[#FEF3C7] text-[#D97706] rounded-lg text-sm font-medium"
                  >
                    {accent}
                    <button onClick={() => removeAccent(accent)} className="hover:text-[#B45309]">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-2">
                <Input
                  value={newAccent}
                  onChange={(e) => setNewAccent(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAccent())}
                  placeholder="Add accent..."
                  className="rounded-lg border-[#E5E7EB] h-11"
                />
                <Button onClick={addAccent} variant="outline" className="rounded-lg border-[#E5E7EB] h-11 px-4">
                  <Plus className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>
        </Card>

        {/* Union & Memberships */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <div className="flex items-center gap-2 mb-4">
            <Award className="w-5 h-5 text-[#4880FF]" />
            <h3 className="text-[#111827] font-semibold text-base">Union & Industry Memberships</h3>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="unionMembership" className="text-[#374151] text-sm font-medium">Union Membership</Label>
              <Select defaultValue="none">
                <SelectTrigger className="rounded-lg border-[#E5E7EB] h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="none">Not a member</SelectItem>
                  <SelectItem value="cintaa">CINTAA (Cine & TV Artistes Association)</SelectItem>
                  <SelectItem value="iftda">IFTDA (Film & TV Directors Association)</SelectItem>
                  <SelectItem value="fwice">FWICE (Federation of Western India Cine Employees)</SelectItem>
                  <SelectItem value="other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="membershipId" className="text-[#374151] text-sm font-medium">Membership ID</Label>
              <Input id="membershipId" placeholder="Enter ID" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="col-span-2 space-y-2">
              <Label htmlFor="otherMemberships" className="text-[#374151] text-sm font-medium">Other Professional Memberships</Label>
              <Textarea 
                id="otherMemberships" 
                placeholder="List any other industry associations or memberships..."
                className="rounded-lg border-[#E5E7EB] min-h-[80px]"
              />
            </div>
          </div>
        </Card>

        {/* Social & Portfolio Links */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">Social Media & Portfolio</h3>
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="instagram" className="text-[#374151] text-sm font-medium">Instagram</Label>
              <Input id="instagram" placeholder="@username" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="imdb" className="text-[#374151] text-sm font-medium">IMDb Profile</Label>
              <Input id="imdb" placeholder="IMDb profile URL" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="youtube" className="text-[#374151] text-sm font-medium">YouTube Channel</Label>
              <Input id="youtube" placeholder="Channel URL" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="linkedin" className="text-[#374151] text-sm font-medium">LinkedIn</Label>
              <Input id="linkedin" placeholder="Profile URL" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="website" className="text-[#374151] text-sm font-medium">Personal Website</Label>
              <Input id="website" placeholder="https://yourwebsite.com" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>

            <div className="space-y-2">
              <Label htmlFor="showreel" className="text-[#374151] text-sm font-medium">Showreel / Demo Reel URL</Label>
              <Input id="showreel" placeholder="Vimeo, YouTube, or other URL" className="rounded-lg border-[#E5E7EB] h-11" />
            </div>
          </div>
        </Card>

        {/* Documents */}
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">Documents & Media</h3>
          <div className="space-y-4">
            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">Resume / CV</Label>
              <div className="border-2 border-dashed border-[#E5E7EB] rounded-lg p-4 text-center hover:border-[#4880FF] transition-colors cursor-pointer">
                <Upload className="w-6 h-6 text-[#6B7280] mx-auto mb-2" />
                <p className="text-[#111827] text-sm font-medium mb-1">Upload Resume</p>
                <p className="text-xs text-[#6B7280]">PDF, DOC, DOCX up to 10MB</p>
              </div>
            </div>

            <div>
              <Label className="text-[#374151] text-sm font-medium mb-2 block">Headshots (up to 5)</Label>
              <div className="grid grid-cols-5 gap-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <div key={i} className="aspect-square border-2 border-dashed border-[#E5E7EB] rounded-lg flex items-center justify-center hover:border-[#4880FF] transition-colors cursor-pointer">
                    <Camera className="w-6 h-6 text-[#9CA3AF]" />
                  </div>
                ))}
              </div>
              <p className="text-xs text-[#6B7280] mt-2">JPG, PNG up to 5MB each</p>
            </div>
          </div>
        </Card>
      </div>

      {/* Right Column - Profile Photo & Quick Info */}
      <div className="col-span-1 space-y-6">
        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm sticky top-6">
          <h3 className="text-[#111827] font-semibold text-base mb-4">Profile Photo</h3>
          <div className="flex flex-col items-center">
            <div className="w-40 h-40 rounded-full bg-[#E5E7EB] mb-4 overflow-hidden border-4 border-white shadow-lg">
              <img 
                src="https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=200&h=200&fit=crop" 
                alt="Profile"
                className="w-full h-full object-cover"
              />
            </div>
            <Button variant="outline" className="rounded-lg border-[#E5E7EB] mb-2 w-full h-11 font-semibold">
              <Upload className="w-4 h-4 mr-2" />
              Upload Photo
            </Button>
            <p className="text-xs text-[#6B7280] text-center">
              JPG, PNG up to 5MB<br/>
              Professional headshot recommended
            </p>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-4">Profile Completion</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-[#6B7280]">Overall Progress</span>
                <span className="text-[#4880FF] font-semibold">75%</span>
              </div>
              <div className="w-full bg-[#E5E7EB] rounded-full h-2">
                <div className="bg-[#4880FF] h-2 rounded-full" style={{ width: '75%' }}></div>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E5E7EB] space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Basic Info</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">✓ Physical Attributes</span>
                <span className="text-[#10B981] font-medium">Complete</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">○ Headshots</span>
                <span className="text-[#F59E0B] font-medium">Pending</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B7280]">○ Demo Reel</span>
                <span className="text-[#F59E0B] font-medium">Pending</span>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}