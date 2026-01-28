import { Input } from "../../ui/input";
import { Label } from "../../ui/label";
import { Textarea } from "../../ui/textarea";
import { Button } from "../../ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../ui/select";
import { Card } from "../../ui/card";
import {
  Upload,
  X,
  Plus,
  Camera,
  Film,
  Award,
  Star,
  User,
  MapPin,
  Briefcase,
  Globe,
  PersonStanding,
  IdCard,
  CheckCircle,
} from "lucide-react";
import { useState } from "react";
import Image from "next/image";

export function CastProfileEnhanced() {
  const [profileMode, setProfileMode] = useState<
    "onboarding" | "upload" | "view"
  >("onboarding");
  const [skills, setSkills] = useState([
    "Method Acting",
    "Voice Modulation",
    "Classical Dance",
    "Stage Combat",
    "Horse Riding",
  ]);
  const [newSkill, setNewSkill] = useState("");
  const [languages, setLanguages] = useState<{ name: string; level: string }[]>(
    [
      { name: "Hindi", level: "Native" },
      { name: "English", level: "Fluent" },
      { name: "Marathi", level: "Native" },
    ],
  );
  const [newLanguage, setNewLanguage] = useState("");
  const [newLanguageLevel, setNewLanguageLevel] = useState("Conversational");
  const [accents, setAccents] = useState([
    "British",
    "American",
    "South Indian",
  ]);
  const [newAccent, setNewAccent] = useState("");
  const [instruments, setInstruments] = useState<
    { name: string; level: string }[]
  >([
    { name: "Guitar", level: "Intermediate" },
    { name: "Piano", level: "Basic" },
  ]);
  const [newInstrument, setNewInstrument] = useState("");
  const [newInstrumentLevel, setNewInstrumentLevel] = useState("Basic");

  const [sports, setSports] = useState<{ name: string; level: string }[]>([
    { name: "Basic Editing", level: "Basic" },
    { name: "DI Colourist", level: "Professional" },
    { name: "Photography", level: "Intermediate" },
  ]);
  const [newSport, setNewSport] = useState("");
  const [newSportLevel, setNewSportLevel] = useState("Basic");
  const [dances, setDances] = useState<{ name: string; level: string }[]>([
    { name: "Bharatanatyam", level: "Professional" },
    { name: "Contemporary", level: "Intermediate" },
    { name: "Hip-Hop", level: "Basic" },
  ]);
  const [newDance, setNewDance] = useState("");
  const [newDanceLevel, setNewDanceLevel] = useState("Basic");
  const [educationList, setEducationList] = useState<
    { type: string; school: string; year: string; degree: string }[]
  >([]);
  const [educationType, setEducationType] = useState("film");
  const [eduSchool, setEduSchool] = useState("");
  const [eduYear, setEduYear] = useState("");
  const [eduDegree, setEduDegree] = useState("");

  const addEducation = () => {
    if (!eduSchool || !eduDegree) {
      return;
    }
    setEducationList([
      ...educationList,
      {
        type: educationType,
        school: eduSchool,
        year: eduYear,
        degree: eduDegree,
      },
    ]);
    setEduSchool("");
    setEduYear("");
    setEduDegree("");
  };

  const removeEducation = (index: number) =>
    setEducationList(educationList.filter((_, i) => i !== index));

  const addSkill = () => {
    if (newSkill.trim() && !skills.includes(newSkill.trim())) {
      setSkills([...skills, newSkill.trim()]);
      setNewSkill("");
    }
  };

  const removeSkill = (skill: string) =>
    setSkills(skills.filter((s) => s !== skill));

  const addLanguage = () => {
    if (
      newLanguage.trim() &&
      !languages.some((l) => l.name === newLanguage.trim())
    ) {
      setLanguages([
        ...languages,
        { name: newLanguage.trim(), level: newLanguageLevel },
      ]);
      setNewLanguage("");
      setNewLanguageLevel("Conversational");
    }
  };

  const removeLanguage = (langName: string) =>
    setLanguages(languages.filter((l) => l.name !== langName));

  const addAccent = () => {
    if (newAccent.trim() && !accents.includes(newAccent.trim())) {
      setAccents([...accents, newAccent.trim()]);
      setNewAccent("");
    }
  };

  const removeAccent = (accent: string) =>
    setAccents(accents.filter((a) => a !== accent));

  const addInstrument = () => {
    if (
      newInstrument.trim() &&
      !instruments.some((i) => i.name === newInstrument.trim())
    ) {
      setInstruments([
        ...instruments,
        { name: newInstrument.trim(), level: newInstrumentLevel },
      ]);
      setNewInstrument("");
      setNewInstrumentLevel("Basic");
    }
  };

  const removeInstrument = (instrumentName: string) =>
    setInstruments(instruments.filter((i) => i.name !== instrumentName));

  const addSport = () => {
    if (newSport.trim() && !sports.some((s) => s.name === newSport.trim())) {
      setSports([...sports, { name: newSport.trim(), level: newSportLevel }]);
      setNewSport("");
      setNewSportLevel("Basic");
    }
  };

  const removeSport = (sportName: string) =>
    setSports(sports.filter((s) => s.name !== sportName));

  const addDance = () => {
    if (newDance.trim() && !dances.some((d) => d.name === newDance.trim())) {
      setDances([...dances, { name: newDance.trim(), level: newDanceLevel }]);
      setNewDance("");
      setNewDanceLevel("Basic");
    }
  };

  const removeDance = (danceName: string) =>
    setDances(dances.filter((d) => d.name !== danceName));

  return (
    <div className="grid grid-cols-3 gap-6">
      {/* Left & Middle Columns - Form Fields */}
      <div className="col-span-2 space-y-6">
        {/* Basic Information */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
          <details className="group" open>
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <User className="w-5 h-5 text-[#4880FF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-[#111827] font-semibold text-base text-[20px]">
                    Basic Information
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Completed
                  </span>
                </div>
              </div>
              <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>
            <div className="px-6 pb-6 pt-6 border-t border-zinc-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label
                    htmlFor="fullName"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Legal / Full Name *
                  </Label>
                  <Input
                    id="fullName"
                    placeholder="Full legal name"
                    defaultValue="Priya Sharma"
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="stageName"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Stage / Screen Name
                  </Label>
                  <Input
                    id="stageName"
                    placeholder="Professional name (if different)"
                    defaultValue="Priya S"
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="department"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Department *
                  </Label>
                  <Select defaultValue="acting">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue placeholder="Select department" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="acting">Acting</SelectItem>
                      <SelectItem value="modeling">Modeling</SelectItem>
                      <SelectItem value="voiceover">
                        Voiceover / Dubbing
                      </SelectItem>
                      <SelectItem value="stunts">Stunts / Action</SelectItem>
                      <SelectItem value="hosting">
                        Hosting / Anchoring
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="roleType"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Primary Role Type *
                  </Label>
                  <Select defaultValue="lead">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue placeholder="Select role type" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="lead">
                        Lead Artist / Protagonist
                      </SelectItem>
                      <SelectItem value="supporting">
                        Supporting Artist
                      </SelectItem>
                      <SelectItem value="character">Character Actor</SelectItem>
                      <SelectItem value="negative">
                        Antagonist / Negative Lead
                      </SelectItem>
                      <SelectItem value="junior">
                        Junior Artist / Background
                      </SelectItem>
                      <SelectItem value="episodic">Episodic / Cameo</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="gender"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Gender *
                  </Label>
                  <Select>
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="female">Female</SelectItem>
                      <SelectItem value="male">Male</SelectItem>
                      <SelectItem value="non-binary">Non-Binary</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                      <SelectItem value="prefer-not-to-say">
                        Prefer not to say
                      </SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="dob"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Date of Birth *
                  </Label>
                  <Input
                    id="dob"
                    type="date"
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label className="text-zinc-700 font-medium text-sm">
                    Playing Age Range *
                  </Label>
                  <div className="flex items-center gap-2">
                    <Input
                      placeholder="Min"
                      type="number"
                      className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                    <span className="text-zinc-400">-</span>
                    <Input
                      placeholder="Max"
                      type="number"
                      className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="ethnicity"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Ethnicity / Background
                  </Label>
                  <Select defaultValue="pan-indian">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue placeholder="Select ethnicity" />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200 h-[300px]">
                      <SelectItem value="pan-indian">
                        Pan-Indian (Ambiguous)
                      </SelectItem>
                      <SelectItem value="north-indian">North Indian</SelectItem>
                      <SelectItem value="south-indian">South Indian</SelectItem>
                      <SelectItem value="east-indian">East Indian</SelectItem>
                      <SelectItem value="west-indian">West Indian</SelectItem>
                      <SelectItem value="north-east-indian">
                        North East Indian
                      </SelectItem>
                      <SelectItem value="central-indian">
                        Central Indian
                      </SelectItem>
                      <SelectItem value="anglo-indian">Anglo-Indian</SelectItem>
                      <SelectItem value="south-asian">
                        South Asian (Other)
                      </SelectItem>
                      <SelectItem value="middle-eastern">
                        Middle Eastern
                      </SelectItem>
                      <SelectItem value="white-caucasian">
                        White / Caucasian
                      </SelectItem>
                      <SelectItem value="black-african">
                        Black / African
                      </SelectItem>
                      <SelectItem value="east-asian">East Asian</SelectItem>
                      <SelectItem value="mixed">Mixed / Multiracial</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="col-span-1 md:col-span-2 grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="state"
                      className="text-zinc-700 font-medium text-sm"
                    >
                      State *
                    </Label>
                    <Select>
                      <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue placeholder="Select state" />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="maharashtra">Maharashtra</SelectItem>
                        <SelectItem value="delhi">Delhi</SelectItem>
                        <SelectItem value="karnataka">Karnataka</SelectItem>
                        <SelectItem value="tamil-nadu">Tamil Nadu</SelectItem>
                        <SelectItem value="west-bengal">West Bengal</SelectItem>
                        <SelectItem value="telangana">Telangana</SelectItem>
                        <SelectItem value="uttar-pradesh">
                          Uttar Pradesh
                        </SelectItem>
                        <SelectItem value="gujarat">Gujarat</SelectItem>
                        <SelectItem value="other">Other</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="city"
                      className="text-zinc-700 font-medium text-sm"
                    >
                      City *
                    </Label>
                    <Input
                      id="city"
                      placeholder="e.g. Mumbai"
                      className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="pincode"
                      className="text-zinc-700 font-medium text-sm"
                    >
                      Pin Code *
                    </Label>
                    <Input
                      id="pincode"
                      placeholder="e.g. 400053"
                      className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>
                </div>

                <div className="col-span-1 md:col-span-2 space-y-2">
                  <Label
                    htmlFor="bio"
                    className="text-zinc-700 font-medium text-sm"
                  >
                    Professional Bio / About Me
                  </Label>
                  <Textarea
                    id="bio"
                    placeholder="Describe your acting background, notable works, career highlights, and what makes you unique as a performer..."
                    defaultValue="Trained method actor with 8+ years of experience in Hindi cinema and OTT platforms. Known for versatile character portrayals and dedication to craft. Specialized in dramatic roles with emotional depth."
                    className="rounded-lg border-zinc-200 min-h-[140px] bg-white text-zinc-900 placeholder:text-zinc-400 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                  <p className="text-xs text-zinc-400 text-right font-medium">
                    Brief but descriptive • Max 500 chars
                  </p>
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Physical Attributes */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <PersonStanding className="w-5 h-5 text-[#4880FF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-[#111827] font-semibold text-base text-[20px]">
                    Physical Attributes
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Completed
                  </span>
                </div>
              </div>
              <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-6 border-t border-zinc-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="height"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Height (cm) *
                  </Label>
                  <Input
                    id="height"
                    type="number"
                    placeholder="165"
                    defaultValue="165"
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="weight"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Weight (kg)
                  </Label>
                  <Input
                    id="weight"
                    type="number"
                    placeholder="55"
                    defaultValue="55"
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="bodyType"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Body Type *
                  </Label>
                  <Select defaultValue="athletic">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="slim">Slim</SelectItem>
                      <SelectItem value="athletic">Athletic</SelectItem>
                      <SelectItem value="average">Average</SelectItem>
                      <SelectItem value="muscular">Muscular</SelectItem>
                      <SelectItem value="curvy">Curvy</SelectItem>
                      <SelectItem value="heavy">Heavy / Plus Size</SelectItem>
                      <SelectItem value="petite">Petite</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="complexion"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Complexion *
                  </Label>
                  <Select defaultValue="fair">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="very-fair">Very Fair</SelectItem>
                      <SelectItem value="fair">Fair</SelectItem>
                      <SelectItem value="wheatish">Wheatish</SelectItem>
                      <SelectItem value="dusky">Dusky</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Hair & Eyes */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="eyeColor"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Eye Color
                  </Label>
                  <Select defaultValue="brown">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="brown">Brown</SelectItem>
                      <SelectItem value="black">Black</SelectItem>
                      <SelectItem value="hazel">Hazel</SelectItem>
                      <SelectItem value="green">Green</SelectItem>
                      <SelectItem value="blue">Blue</SelectItem>
                      <SelectItem value="grey">Grey</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="hairColor"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Hair Color
                  </Label>
                  <Select defaultValue="black">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="black">Black</SelectItem>
                      <SelectItem value="brown">Brown</SelectItem>
                      <SelectItem value="blonde">Blonde</SelectItem>
                      <SelectItem value="red">Red/Auburn</SelectItem>
                      <SelectItem value="grey">Grey/Silver</SelectItem>
                      <SelectItem value="white">White</SelectItem>
                      <SelectItem value="dyed">Dyed/Colored</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="hairLength"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Hair Length
                  </Label>
                  <Select defaultValue="long">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="short">Short / Crop</SelectItem>
                      <SelectItem value="medium">Medium / Shoulder</SelectItem>
                      <SelectItem value="long">Long</SelectItem>
                      <SelectItem value="bald">Bald / Shaved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="hairType"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Hair Type
                  </Label>
                  <Select defaultValue="straight">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="straight">Straight</SelectItem>
                      <SelectItem value="wavy">Wavy</SelectItem>
                      <SelectItem value="curly">Curly</SelectItem>
                      <SelectItem value="coily">Coily / Kinky</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* Measurements & Details Toggle */}
              <div className="mt-4 bg-gray-50/80 rounded-xl border border-dashed border-zinc-200 overflow-hidden">
                <input
                  type="checkbox"
                  id="vitals-toggle"
                  className="peer sr-only"
                />

                <div className="p-4 flex items-center justify-between peer-checked:[&_.on-note]:block peer-checked:[&_.off-note]:hidden peer-checked:[&_.t-bg]:bg-[#007FFF] peer-checked:[&_.t-knob]:translate-x-5 peer-checked:[&_.t-knob]:border-white">
                  <div className="flex flex-col">
                    <div className="flex items-center gap-2">
                      <Label
                        htmlFor="vitals-toggle"
                        className="text-zinc-700 text-sm font-medium cursor-pointer select-none"
                      >
                        Vital Statistics & Costume Details{" "}
                        <span className="text-zinc-400 font-normal text-xs">
                          (Optional)
                        </span>
                      </Label>
                      <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider border border-zinc-200 px-2 py-0.5 rounded-full bg-white select-none">
                        Confidential
                      </span>
                    </div>
                    <span className="off-note block text-[11px] text-zinc-400 mt-1">
                      Enable to add private measurements for the Costume Dept.
                    </span>
                    <span className="on-note hidden text-[11px] text-[#007FFF] mt-1 font-medium">
                      Details are confidential and visible only to the Costume
                      Department.
                    </span>
                  </div>

                  <label
                    htmlFor="vitals-toggle"
                    className="relative inline-flex items-center cursor-pointer ml-4"
                  >
                    <div className="t-bg w-11 h-6 bg-zinc-200 rounded-full transition-colors duration-200 ease-in-out"></div>
                    <div className="t-knob absolute top-[2px] left-[2px] bg-white border border-zinc-300 rounded-full h-5 w-5 transition-transform duration-200 ease-in-out shadow-sm"></div>
                  </label>
                </div>

                <div className="hidden peer-checked:block p-4 pt-0 border-t border-dashed border-zinc-200 animate-in fade-in slide-in-from-top-1 duration-200">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="chest"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Chest / Bust (in)
                      </Label>
                      <Input
                        id="chest"
                        type="number"
                        placeholder="--"
                        defaultValue=""
                        className="rounded-lg border-zinc-200 h-10 bg-white focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors shadow-sm hover:border-zinc-300"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="waist"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Waist (in)
                      </Label>
                      <Input
                        id="waist"
                        type="number"
                        placeholder="--"
                        defaultValue=""
                        className="rounded-lg border-zinc-200 h-10 bg-white focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors shadow-sm hover:border-zinc-300"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="hips"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Hips (in)
                      </Label>
                      <Input
                        id="hips"
                        type="number"
                        placeholder="--"
                        defaultValue=""
                        className="rounded-lg border-zinc-200 h-10 bg-white focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors shadow-sm hover:border-zinc-300"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="shoeSize"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Shoe Size (UK)
                      </Label>
                      <Input
                        id="shoeSize"
                        type="number"
                        placeholder="--"
                        defaultValue=""
                        className="rounded-lg border-zinc-200 h-10 bg-white focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors shadow-sm hover:border-zinc-300"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="dressSize"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Clothing Size
                      </Label>
                      <Input
                        id="dressSize"
                        type="text"
                        placeholder="e.g. M / 40"
                        defaultValue=""
                        className="rounded-lg border-zinc-200 h-10 bg-white focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors shadow-sm hover:border-zinc-300"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <Label
                        htmlFor="tattoos"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Visible Tattoos
                      </Label>
                      <Select defaultValue="no">
                        <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 text-xs shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="yes">Yes</SelectItem>
                          <SelectItem value="no">No</SelectItem>
                          <SelectItem value="can-cover">Can cover</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-1.5 col-span-2">
                      <Label
                        htmlFor="piercings"
                        className="text-xs text-zinc-500 font-medium"
                      >
                        Piercings
                      </Label>
                      <Select defaultValue="ears">
                        <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 text-xs shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="none">None</SelectItem>
                          <SelectItem value="ears">Ears only</SelectItem>
                          <SelectItem value="multiple">Multiple</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="distinctiveFeatures"
                      className="text-xs text-zinc-500 font-medium"
                    >
                      Distinctive Features
                    </Label>
                    <Textarea
                      id="distinctiveFeatures"
                      placeholder="Describe unique features like scars, birthmarks, etc..."
                      defaultValue=""
                      className="rounded-lg border-zinc-200 bg-white focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-all shadow-sm min-h-[60px] text-sm resize-none hover:border-zinc-300"
                    />
                  </div>

                  <p className="text-[11px] text-zinc-400 mt-3 leading-tight">
                    These details are strictly for the{" "}
                    <strong>Costume Department</strong> and are{" "}
                    <strong>not visible</strong> on your public profile.
                  </p>
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Professional Skills & Training */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <Briefcase className="w-5 h-5 text-[#4880FF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-[#111827] font-semibold text-base text-[20px]">
                    Professional Experience & Training
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Completed
                  </span>
                </div>
              </div>
              <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-6 border-t border-zinc-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label
                      htmlFor="experience"
                      className="text-zinc-700 text-sm font-medium"
                    >
                      Years of Professional Experience *
                    </Label>
                    <Input
                      id="experience"
                      type="number"
                      placeholder="5"
                      defaultValue="8"
                      className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="experienceLevel"
                      className="text-zinc-700 text-sm font-medium"
                    >
                      Experience Level
                    </Label>
                    <Select defaultValue="professional">
                      <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="beginner">
                          Beginner (0-2 years)
                        </SelectItem>
                        <SelectItem value="intermediate">
                          Intermediate (2-5 years)
                        </SelectItem>
                        <SelectItem value="professional">
                          Professional (5-10 years)
                        </SelectItem>
                        <SelectItem value="expert">
                          Expert (10+ years)
                        </SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-[rgb(17,24,39)] text-sm font-medium">
                    Acting Techniques & Skills
                  </Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 px-3 py-1.5 bg-white text-zinc-700 border border-zinc-200 rounded-lg text-sm font-medium shadow-sm"
                      >
                        {skill}
                        <button
                          onClick={() => removeSkill(skill)}
                          className="hover:text-[#007FFF] text-zinc-400 transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <Input
                      value={newSkill || ""}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyPress={(e) =>
                        e.key === "Enter" && (e.preventDefault(), addSkill())
                      }
                      placeholder="e.g., Meisner Technique, Improvisation, Cold Reading..."
                      className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                    />
                    <Button
                      onClick={addSkill}
                      variant="outline"
                      className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="mt-3">
                    <p className="text-xs text-zinc-500 mb-2 font-medium">
                      Suggested Skills:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Improvisation",
                        "Method Acting",
                        "Voice Modulation",
                        "Mimicry",
                        "Action Sequences",
                        "Comedy Timing",
                        "Emotional Recall",
                        "Cold Reading",
                      ]
                        .filter((tag) => !skills.includes(tag))
                        .map((tag) => (
                          <button
                            key={tag}
                            onClick={() => setSkills([...skills, tag])}
                            className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            {tag}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {/* Added Education List */}
                  {educationList.length > 0 && (
                    <div className="space-y-2 mb-4">
                      <Label className="text-zinc-700 text-sm font-medium">
                        Added Education
                      </Label>
                      <div className="space-y-2">
                        {educationList.map((edu, idx) => (
                          <div
                            key={idx}
                            className="flex items-start justify-between p-3 bg-zinc-50 rounded-lg border border-zinc-200"
                          >
                            <div>
                              <p className="font-medium text-sm text-zinc-900">
                                {edu.degree}
                              </p>
                              <p className="text-xs text-zinc-500">
                                {edu.school} {edu.year && `• ${edu.year}`}
                              </p>
                              <span className="inline-flex mt-1 items-center px-2 py-0.5 rounded text-[10px] font-medium bg-white border border-zinc-200 text-zinc-700 capitalize">
                                {edu.type === "film" ? "Film/Acting" : edu.type}
                              </span>
                            </div>
                            <button
                              onClick={() => removeEducation(idx)}
                              className="text-zinc-400 hover:text-red-500 p-1 transition-colors"
                            >
                              <X className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Add Education Form */}
                  <div className="p-4 bg-zinc-50/50 rounded-xl border border-dashed border-zinc-200">
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <Label className="text-[rgb(17,24,39)] text-sm font-medium">
                          Add Education / Qualification
                        </Label>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="educationType"
                          className="text-xs font-medium text-zinc-500 uppercase tracking-wide"
                        >
                          Type
                        </Label>
                        <Select
                          value={educationType}
                          onValueChange={setEducationType}
                        >
                          <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                            <SelectValue placeholder="Select background" />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-zinc-200">
                            <SelectItem value="film">
                              Film / Acting Institute
                            </SelectItem>
                            <SelectItem value="engineering">
                              Engineering / Technology
                            </SelectItem>
                            <SelectItem value="medical">
                              Medical / Healthcare
                            </SelectItem>
                            <SelectItem value="commerce">
                              Commerce / Business
                            </SelectItem>
                            <SelectItem value="arts">
                              Arts / Humanities
                            </SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <div className="space-y-2">
                          <Label
                            htmlFor="school"
                            className="text-xs font-medium text-zinc-500 uppercase tracking-wide"
                          >
                            {educationType === "film"
                              ? "Institute Name"
                              : "College / University"}
                          </Label>
                          <Input
                            id="school"
                            value={eduSchool || ""}
                            onChange={(e) => setEduSchool(e.target.value)}
                            placeholder={
                              educationType === "film"
                                ? "e.g., FTII, NSD"
                                : "e.g., IIT, Delhi University"
                            }
                            className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                          />
                        </div>

                        <div className="space-y-2">
                          <Label
                            htmlFor="graduationYear"
                            className="text-xs font-medium text-zinc-500 uppercase tracking-wide"
                          >
                            Year
                          </Label>
                          <Input
                            id="graduationYear"
                            type="number"
                            value={eduYear || ""}
                            onChange={(e) => setEduYear(e.target.value)}
                            placeholder="2015"
                            className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                          />
                        </div>
                      </div>

                      <div className="space-y-2">
                        <Label
                          htmlFor="degree"
                          className="text-xs font-medium text-zinc-500 uppercase tracking-wide"
                        >
                          Degree / Qualification
                        </Label>
                        <Input
                          id="degree"
                          value={eduDegree || ""}
                          onChange={(e) => setEduDegree(e.target.value)}
                          placeholder={
                            educationType === "film"
                              ? "e.g., Diploma in Acting"
                              : "e.g., B.Tech, MBA"
                          }
                          className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                        />
                      </div>

                      <Button
                        onClick={addEducation}
                        disabled={!eduSchool || !eduDegree}
                        className="w-full h-10 bg-[#007FFF] hover:bg-[#0066CC] disabled:bg-zinc-200 disabled:text-zinc-400 disabled:cursor-not-allowed text-white font-medium rounded-lg flex items-center justify-center gap-2 shadow-sm transition-all"
                      >
                        <Plus className="w-4 h-4" />
                        Add Education
                      </Button>
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="workshops"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Workshops & Additional Training
                  </Label>
                  <Textarea
                    id="workshops"
                    placeholder="List any acting workshops, masterclasses, or specialized training programs you've attended..."
                    defaultValue=""
                    className="rounded-lg border-zinc-200 bg-white min-h-[80px] text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="certifications"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Certifications & Awards
                  </Label>
                  <Textarea
                    id="certifications"
                    placeholder="List any acting certifications or industry awards you've received..."
                    defaultValue=""
                    className="rounded-lg border-zinc-200 bg-white min-h-[80px] text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Special Skills */}
        <Card className="rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <Star className="w-5 h-5 text-[#007FFF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-zinc-900 font-semibold text-base text-[20px]">
                    Special Skills & Talents
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Completed
                  </span>
                </div>
              </div>
              <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-6 border-t border-zinc-100">
              <div className="space-y-4">
                {/* Dance Styles */}
                <div className="space-y-2 pb-6 border-b border-zinc-100">
                  <Label className="text-zinc-700 text-sm font-medium">
                    Dance Styles
                  </Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {dances.map((dance) => (
                      <div
                        key={dance.name}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                      >
                        <span className="font-medium text-zinc-900">
                          {dance.name}
                        </span>
                        <span className="mx-2 w-px h-3 bg-zinc-200"></span>
                        <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
                          {dance.level}
                        </span>
                        <button
                          onClick={() => removeDance(dance.name)}
                          className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        value={newDance || ""}
                        onChange={(e) => setNewDance(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && (e.preventDefault(), addDance())
                        }
                        placeholder="e.g., Kathak, Salsa, Breakdance..."
                        className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                      />
                    </div>
                    <Select
                      value={newDanceLevel}
                      onValueChange={setNewDanceLevel}
                    >
                      <SelectTrigger className="w-[140px] rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="Basic">Basic</SelectItem>
                        <SelectItem value="Intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="Professional">
                          Professional
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={addDance}
                      variant="outline"
                      className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900 text-zinc-600"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs text-zinc-500 mb-1.5 font-medium">
                      Popular Styles:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Bollywood",
                        "Contemporary",
                        "Hip-Hop",
                        "Classical",
                        "Salsa",
                        "Bhangra",
                        "Kathak",
                        "Freestyle",
                      ]
                        .filter((tag) => !dances.some((d) => d.name === tag))
                        .map((tag) => (
                          <button
                            key={tag}
                            onClick={() =>
                              setDances([
                                ...dances,
                                { name: tag, level: "Basic" },
                              ])
                            }
                            className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            {tag}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Musical Instruments */}
                <div className="space-y-2 pb-6 border-b border-zinc-100">
                  <Label className="text-zinc-700 text-sm font-medium">
                    Musical Instruments
                  </Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {instruments.map((instrument) => (
                      <div
                        key={instrument.name}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                      >
                        <span className="font-medium text-zinc-900">
                          {instrument.name}
                        </span>
                        <span className="mx-2 w-px h-3 bg-zinc-200"></span>
                        <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
                          {instrument.level}
                        </span>
                        <button
                          onClick={() => removeInstrument(instrument.name)}
                          className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        value={newInstrument || ""}
                        onChange={(e) => setNewInstrument(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" &&
                          (e.preventDefault(), addInstrument())
                        }
                        placeholder="e.g., Guitar, Piano, Tabla..."
                        className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                      />
                    </div>
                    <Select
                      value={newInstrumentLevel}
                      onValueChange={setNewInstrumentLevel}
                    >
                      <SelectTrigger className="w-[140px] rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="Basic">Basic</SelectItem>
                        <SelectItem value="Intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="Professional">
                          Professional
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={addInstrument}
                      variant="outline"
                      className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900 text-zinc-600"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs text-zinc-500 mb-1.5 font-medium">
                      Popular Instruments:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Guitar",
                        "Piano",
                        "Keyboard",
                        "Drums",
                        "Tabla",
                        "Flute",
                        "Violin",
                        "Harmonium",
                      ]
                        .filter(
                          (tag) => !instruments.some((i) => i.name === tag),
                        )
                        .map((tag) => (
                          <button
                            key={tag}
                            onClick={() =>
                              setInstruments([
                                ...instruments,
                                { name: tag, level: "Basic" },
                              ])
                            }
                            className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            {tag}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Sports & Athletics */}
                <div className="space-y-2 pb-6 border-b border-zinc-100">
                  <Label className="text-zinc-700 text-sm font-medium">
                    Technical Skills
                  </Label>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {sports.map((sport) => (
                      <div
                        key={sport.name}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-zinc-200 rounded-lg text-sm shadow-sm group hover:border-zinc-300 transition-colors"
                      >
                        <span className="font-medium text-zinc-900">
                          {sport.name}
                        </span>
                        <span className="mx-2 w-px h-3 bg-zinc-200"></span>
                        <span className="text-zinc-500 text-xs uppercase tracking-wide font-medium">
                          {sport.level}
                        </span>
                        <button
                          onClick={() => removeSport(sport.name)}
                          className="ml-2 p-0.5 text-zinc-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        value={newSport || ""}
                        onChange={(e) => setNewSport(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" && (e.preventDefault(), addSport())
                        }
                        placeholder="e.g., Editing, DI Colourist, Drawing..."
                        className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                      />
                    </div>
                    <Select
                      value={newSportLevel}
                      onValueChange={setNewSportLevel}
                    >
                      <SelectTrigger className="w-[140px] rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent className="rounded-lg border-zinc-200">
                        <SelectItem value="Basic">Basic</SelectItem>
                        <SelectItem value="Intermediate">
                          Intermediate
                        </SelectItem>
                        <SelectItem value="Professional">
                          Professional
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={addSport}
                      variant="outline"
                      className="rounded-lg border-zinc-200 h-10 px-4 hover:bg-zinc-50 hover:text-zinc-900 text-zinc-600"
                    >
                      <Plus className="w-4 h-4" />
                    </Button>
                  </div>
                  <div className="mt-2">
                    <p className="text-xs text-zinc-500 mb-1.5 font-medium">
                      Popular Skills:
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {[
                        "Video Editing",
                        "Photography",
                        "Script Writing",
                        "Directing",
                        "Sound Mixing",
                        "VFX",
                        "Color Grading",
                        "Graphic Design",
                      ]
                        .filter((tag) => !sports.some((s) => s.name === tag))
                        .map((tag) => (
                          <button
                            key={tag}
                            onClick={() =>
                              setSports([
                                ...sports,
                                { name: tag, level: "Basic" },
                              ])
                            }
                            className="inline-flex items-center px-2.5 py-1 text-xs font-medium text-zinc-600 bg-zinc-50 border border-zinc-200 rounded-md hover:bg-zinc-100 hover:text-zinc-900 transition-colors"
                          >
                            <Plus className="w-3 h-3 mr-1" />
                            {tag}
                          </button>
                        ))}
                    </div>
                  </div>
                </div>

                {/* Other Special Skills */}
                <div className="space-y-2">
                  <Label
                    htmlFor="otherSkills"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Other Special Skills
                  </Label>
                  <Textarea
                    id="otherSkills"
                    placeholder="Magic tricks, juggling, ventriloquism, animal handling, driving (car/bike/heavy vehicles), water sports, aerial skills, fire skills, etc."
                    defaultValue=""
                    className="rounded-lg border-zinc-200 bg-white text-zinc-900 min-h-[80px] shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Languages & Accents */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-[#4880FF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-[#111827] font-semibold text-base text-[20px]">
                    Languages & Accents
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Completed
                  </span>
                </div>
              </div>
              <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-0 border-t border-gray-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="space-y-4 mt-6">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-gray-900 text-sm font-medium">
                      Languages & Proficiency
                    </Label>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {languages.length === 0 && (
                      <div className="text-sm text-gray-400 italic py-1">
                        No languages added yet
                      </div>
                    )}
                    {languages.map((lang) => (
                      <div
                        key={lang.name}
                        className="inline-flex items-center pl-3 pr-2 py-1.5 bg-white border border-gray-200 rounded-lg text-sm shadow-sm group hover:border-gray-300 transition-colors"
                      >
                        <span className="font-medium text-gray-900">
                          {lang.name}
                        </span>
                        <span className="mx-2 w-px h-3 bg-gray-200"></span>
                        <span className="text-gray-500 text-xs uppercase tracking-wide font-medium">
                          {lang.level}
                        </span>
                        <button
                          onClick={() => removeLanguage(lang.name)}
                          className="ml-2 p-0.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-full transition-colors"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>

                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        value={newLanguage || ""}
                        onChange={(e) => setNewLanguage(e.target.value)}
                        onKeyPress={(e) =>
                          e.key === "Enter" &&
                          (e.preventDefault(), addLanguage())
                        }
                        placeholder="Add a language..."
                        className="rounded-lg border-gray-200 focus:border-black focus:ring-black h-11 bg-gray-50/50"
                      />
                    </div>
                    <Select
                      value={newLanguageLevel}
                      onValueChange={setNewLanguageLevel}
                    >
                      <SelectTrigger className="w-[180px] rounded-lg border-gray-200 focus:border-black focus:ring-black h-11 bg-white">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Native">Native</SelectItem>
                        <SelectItem value="Fluent">Fluent</SelectItem>
                        <SelectItem value="Conversational">
                          Conversational
                        </SelectItem>
                      </SelectContent>
                    </Select>
                    <Button
                      onClick={addLanguage}
                      className="rounded-lg bg-black text-white hover:bg-gray-800 h-11 px-4 aspect-square shadow-none border border-black"
                    >
                      <Plus className="w-5 h-5" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Union & Memberships */}
        <Card className="rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-zinc-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <Award className="w-5 h-5 text-[#007FFF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-zinc-900 font-semibold text-base text-[20px]">
                    Union & Industry Memberships{" "}
                    <span className="text-red-500 text-xs font-normal ml-1">
                      *Required
                    </span>
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium border border-amber-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    Pending
                  </span>
                </div>
              </div>
              <div className="text-zinc-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-6 border-t border-zinc-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="unionMembership"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Primary Union Membership{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="unionMembership"
                    placeholder="Enter Union Name (e.g. CINTAA, WICA, State Union)"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="membershipId"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Membership ID / Card Number{" "}
                    <span className="text-red-500">*</span>
                  </Label>
                  <Input
                    id="membershipId"
                    placeholder="Enter membership ID"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="membershipStatus"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Membership Status <span className="text-red-500">*</span>
                  </Label>
                  <Select defaultValue="active">
                    <SelectTrigger className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus:ring-0 focus:border-[#007FFF] focus:ring-offset-0 transition-colors hover:border-zinc-300">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="rounded-lg border-zinc-200">
                      <SelectItem value="active">Active</SelectItem>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="expired">Expired</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="roleCategoryManager"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Role / Category Manager
                  </Label>
                  <Input
                    id="roleCategoryManager"
                    placeholder="Enter role or manager category"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label
                    htmlFor="agentDetails"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Agent / Manager Details
                  </Label>
                  <Textarea
                    id="agentDetails"
                    placeholder="Name, agency, contact information..."
                    defaultValue=""
                    className="rounded-lg border-zinc-200 bg-white text-zinc-900 min-h-[80px] shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Social & Portfolio Links */}
        <Card className="rounded-xl border border-zinc-200 shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-zinc-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <Globe className="w-5 h-5 text-[#007FFF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-zinc-900 font-semibold text-base text-[20px]">
                    Social Media & Online Presence
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-green-50 text-green-700 text-[10px] font-medium border border-green-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        d="M5 13l4 4L19 7"
                      />
                    </svg>
                    Completed
                  </span>
                </div>
              </div>
              <div className="text-zinc-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-6 border-t border-zinc-100 animate-in fade-in slide-in-from-top-1 duration-200">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="instagram"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Instagram
                  </Label>
                  <Input
                    id="instagram"
                    placeholder="@username or profile URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="facebook"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Facebook
                  </Label>
                  <Input
                    id="facebook"
                    placeholder="Profile or page URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="twitter"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Twitter / X
                  </Label>
                  <Input
                    id="twitter"
                    placeholder="@username or profile URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="imdb"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    IMDb Profile
                  </Label>
                  <Input
                    id="imdb"
                    placeholder="IMDb profile URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="youtube"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    YouTube Channel
                  </Label>
                  <Input
                    id="youtube"
                    placeholder="Channel URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="linkedin"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    LinkedIn
                  </Label>
                  <Input
                    id="linkedin"
                    placeholder="Profile URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="website"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Personal Website / Portfolio
                  </Label>
                  <Input
                    id="website"
                    placeholder="https://yourwebsite.com"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="showreel"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Showreel / Demo Reel URL
                  </Label>
                  <Input
                    id="showreel"
                    placeholder="Vimeo, YouTube, or other URL"
                    defaultValue=""
                    className="rounded-lg border-zinc-200 h-10 bg-white text-zinc-900 shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>

                <div className="col-span-2 space-y-2">
                  <Label
                    htmlFor="otherLinks"
                    className="text-zinc-700 text-sm font-medium"
                  >
                    Other Professional Links
                  </Label>
                  <Textarea
                    id="otherLinks"
                    placeholder="Behance, Vimeo, other platforms..."
                    defaultValue=""
                    className="rounded-lg border-zinc-200 bg-white text-zinc-900 min-h-[60px] shadow-sm focus-visible:border-[#007FFF] focus-visible:ring-0 focus-visible:ring-offset-0 transition-colors hover:border-zinc-300"
                  />
                </div>
              </div>
            </div>
          </details>
        </Card>

        {/* Documents & Media */}
        <Card className="rounded-xl border border-[#E5E7EB] shadow-sm overflow-hidden">
          <details className="group">
            <summary className="flex items-center justify-between p-6 cursor-pointer list-none [&::-webkit-details-marker]:hidden bg-white hover:bg-gray-50/50 transition-colors">
              <div className="flex items-center gap-3">
                <Camera className="w-5 h-5 text-[#4880FF]" />
                <div className="flex items-center gap-2">
                  <h3 className="text-[#111827] font-semibold text-base text-[20px]">
                    Documents & Media
                  </h3>
                  <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 text-[10px] font-medium border border-amber-100">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                      strokeWidth="2.5"
                    >
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="8" x2="12" y2="12" />
                      <line x1="12" y1="16" x2="12.01" y2="16" />
                    </svg>
                    Pending
                  </span>
                </div>
              </div>
              <div className="text-gray-400 group-open:rotate-180 transition-transform duration-200">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                >
                  <path d="m6 9 6 6 6-6" />
                </svg>
              </div>
            </summary>

            <div className="px-6 pb-6 pt-0 border-t border-gray-100">
              <div className="space-y-6 mt-6">
                {/* Header Section */}
                <div className="flex items-end justify-between">
                  <div>
                    <h3 className="text-gray-900 font-semibold text-base">
                      Professional Gallery
                    </h3>
                    <p className="text-sm text-gray-500 mt-1">
                      Showcase your best headshots and production stills.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                      Count
                    </span>
                    <div className="flex items-baseline gap-1 bg-gray-100 px-3 py-1 rounded-full">
                      <span className="text-gray-900 font-bold">0</span>
                      <span className="text-gray-400 text-xs font-medium">
                        / 15
                      </span>
                    </div>
                  </div>
                </div>

                {/* Guidelines Banner - Clean & Professional */}
                <div className="relative overflow-hidden rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100 p-4">
                  <div className="flex gap-4">
                    <div className="shrink-0 w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-blue-600">
                      <svg
                        className="w-5 h-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth="2"
                          d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-blue-900">
                        Upload Guidelines
                      </h4>
                      <p className="text-xs text-blue-700 mt-1 leading-relaxed">
                        For best results, use high-resolution images (min 1080px
                        width) with neutral lighting. Professional headshots
                        significantly increase casting visibility. Max 5MB per
                        file.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Unified Grid Layout */}
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                  {/* Upload Action Card */}
                  <button className="aspect-[3/4] group relative flex flex-col items-center justify-center text-center p-4 border-2 border-dashed border-blue-200 rounded-2xl bg-blue-50/50 hover:bg-white hover:border-blue-500 hover:shadow-lg hover:shadow-blue-50 transition-all duration-300">
                    <div className="w-12 h-12 mb-3 rounded-full bg-white shadow-sm border border-blue-100 flex items-center justify-center group-hover:scale-110 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 text-blue-600">
                      <Plus className="w-6 h-6" />
                    </div>
                    <span className="font-semibold text-gray-900 group-hover:text-blue-700 transition-colors">
                      Upload New
                    </span>
                    <span className="text-[10px] text-gray-500 mt-1 group-hover:text-blue-500/80">
                      JPG, PNG
                    </span>
                  </button>

                  {/* Empty Slots with Skeleton Look */}
                  {[1, 2, 3, 4, 5, 6, 7].map((i) => (
                    <div
                      key={i}
                      className="aspect-[3/4] relative rounded-2xl bg-gray-50 border border-gray-100 flex flex-col items-center justify-center overflow-hidden group hover:border-gray-200 transition-all"
                    >
                      <div className="absolute inset-x-0 top-0 h-1/3 bg-gradient-to-b from-gray-100/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <User className="w-10 h-10 text-gray-200 mb-2 group-hover:text-gray-300 group-hover:scale-110 transition-all duration-300" />
                      <div className="h-2 w-12 bg-gray-200 rounded-full opacity-50 group-hover:bg-gray-300 transition-colors" />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </details>
        </Card>
      </div>

      {/* Right Column - Profile Photo & Quick Info */}
      <div className="col-span-1 space-y-6">
        <Card className="rounded-[32px] border border-zinc-200 shadow-sm sticky top-6 bg-white overflow-hidden relative">
          <div
            className="absolute inset-0 opacity-[0.03] pointer-events-none"
            style={{
              backgroundImage: "radial-gradient(#000 1px, transparent 1px)",
              backgroundSize: "20px 20px",
            }}
          ></div>

          <div className="relative z-10 min-h-[420px] flex flex-col justify-center">
            {profileMode === "onboarding" && (
              <div className="p-6 flex flex-col items-center animate-in fade-in zoom-in duration-300">
                <div
                  className="relative mb-6 group cursor-pointer"
                  onClick={() => setProfileMode("upload")}
                >
                  <div className="w-28 h-28 rounded-full border-2 border-dashed border-zinc-300 bg-zinc-50 flex flex-col items-center justify-center hover:border-[#007FFF] hover:bg-blue-50/30 transition-all group-hover:scale-105 duration-300">
                    <Camera className="w-8 h-8 text-zinc-300 mb-1 group-hover:text-[#007FFF] transition-colors" />
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wide group-hover:text-[#007FFF] transition-colors">
                      Upload
                    </span>
                  </div>
                  <div className="absolute -bottom-1 -right-1 p-1.5 bg-[#007FFF] rounded-full border-[3px] border-white shadow-sm">
                    <Plus className="w-3.5 h-3.5 text-white" />
                  </div>
                </div>

                <div className="flex flex-col items-center gap-2 mb-6 text-center">
                  <h2 className="text-xl font-bold text-zinc-900 tracking-tight">
                    Welcome, Alex!
                  </h2>
                  <p className="text-sm text-zinc-500 font-medium leading-relaxed max-w-[220px]">
                    Complete your profile to increase your visibility to casting
                    directors.
                  </p>
                </div>

                <div className="w-full bg-blue-50/60 rounded-xl border border-blue-100 p-4 mb-6 relative overflow-hidden">
                  <div className="relative z-10 flex items-start gap-3">
                    <div className="shrink-0 mt-0.5">
                      <Star className="w-4 h-4 text-[#007FFF] fill-current" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-[#007FFF] mb-0.5">
                        Pro Tip
                      </h4>
                      <p className="text-xs text-zinc-600 leading-relaxed font-medium">
                        Profiles with a headshot and demo reel get{" "}
                        <span className="text-zinc-900 font-bold">
                          5x more views
                        </span>
                        .
                      </p>
                    </div>
                  </div>
                </div>

                <Button
                  onClick={() => setProfileMode("upload")}
                  className="w-full h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white text-sm font-semibold shadow-md rounded-xl transition-all hover:shadow-lg hover:-translate-y-0.5"
                >
                  Complete Profile Setup
                </Button>

                <button
                  onClick={() => setProfileMode("view")}
                  className="mt-4 text-xs text-zinc-400 font-semibold hover:text-zinc-600 transition-colors"
                >
                  I'll do this later
                </button>
              </div>
            )}

            {profileMode === "upload" && (
              <div className="p-6 flex flex-col items-center animate-in slide-in-from-right duration-300">
                <div className="w-full aspect-square max-w-[200px] rounded-full border-2 border-dashed border-[#007FFF] bg-blue-50/30 flex flex-col items-center justify-center mb-6 relative cursor-pointer hover:bg-blue-50 transition-colors group">
                  <Upload className="w-10 h-10 text-[#007FFF] mb-2 group-hover:scale-110 transition-transform" />
                  <span className="text-xs font-bold text-[#007FFF]">
                    Click to upload
                  </span>
                  <span className="text-[10px] text-zinc-400 mt-1">
                    JPG, PNG up to 5MB
                  </span>
                </div>
                <h3 className="text-lg font-bold text-zinc-900 mb-2">
                  Upload Headshot
                </h3>
                <p className="text-sm text-zinc-500 text-center mb-8 max-w-[240px]">
                  A professional headshot is your first impression. Make it
                  count!
                </p>
                <div className="flex flex-col gap-3 w-full">
                  <Button
                    onClick={() => setProfileMode("view")}
                    className="w-full h-11 bg-[#007FFF] hover:bg-[#0066CC] text-white font-semibold rounded-xl shadow-sm"
                  >
                    Save & Continue
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setProfileMode("onboarding")}
                    className="w-full text-zinc-500 hover:text-zinc-900"
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}

            {profileMode === "view" && (
              <div className="p-6 flex flex-col items-center animate-in fade-in duration-500">
                <div className="relative mb-4">
                  <div className="w-28 h-28 rounded-full border-[3px] border-white shadow-lg overflow-hidden ring-1 ring-zinc-100">
                    <Image
                      src={"#"}
                      alt="Profile"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-1.5 mb-1">
                  <h2 className="text-lg font-bold text-zinc-900">
                    Alex Morgan
                  </h2>
                  <CheckCircle className="w-4 h-4 text-white fill-[#007FFF]" />
                </div>

                <p className="text-xs text-zinc-500 font-medium mb-3">
                  Director of Photography
                </p>

                <div className="inline-block bg-zinc-100 text-zinc-600 text-[10px] font-bold px-2.5 py-1 rounded-md mb-6">
                  PRO MEMBER
                </div>

                <div className="w-full bg-zinc-50/80 rounded-xl border border-zinc-100/80 p-4 grid grid-cols-3 gap-4 mb-6">
                  <div className="flex flex-col items-center">
                    <span className="text-lg font-bold text-zinc-900 tabular-nums tracking-tight">
                      24
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-0.5">
                      Projects
                    </span>
                  </div>
                  <div className="flex flex-col items-center border-l border-zinc-200/50">
                    <span className="text-lg font-bold text-zinc-900 tabular-nums tracking-tight">
                      4.9
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-0.5">
                      Rating
                    </span>
                  </div>
                  <div className="flex flex-col items-center border-l border-zinc-200/50">
                    <span className="text-lg font-bold text-zinc-900 tabular-nums tracking-tight">
                      12y
                    </span>
                    <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider mt-0.5">
                      Exp
                    </span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full h-10 bg-white hover:bg-zinc-50 text-zinc-700 border-zinc-200 text-sm font-medium shadow-sm rounded-lg transition-colors hover:border-zinc-300"
                >
                  View Public Profile
                </Button>
              </div>
            )}
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-zinc-200 shadow-sm bg-white transition-all duration-500">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-zinc-900 font-bold text-base">
              Profile Strength
            </h3>
            <span
              className={`text-[10px] font-bold px-2 py-1 rounded-full border shadow-sm transition-colors duration-500 ${
                profileMode === "view"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : "bg-zinc-100 text-zinc-600 border-zinc-200"
              }`}
            >
              {profileMode === "view" ? "INTERMEDIATE" : "BEGINNER"}
            </span>
          </div>

          <div className="space-y-6">
            <div>
              <div className="flex justify-between items-end mb-2">
                <span className="text-sm text-zinc-500 font-medium">
                  Overall Progress
                </span>
                <span
                  className={`text-lg font-bold transition-all duration-1000 ${profileMode === "view" ? "text-[#007FFF]" : "text-zinc-700"}`}
                >
                  {profileMode === "view" ? "65%" : "15%"}
                </span>
              </div>
              <div className="w-full bg-zinc-100 rounded-full h-2 overflow-hidden">
                <div
                  className="bg-[#007FFF] h-full rounded-full shadow-sm transition-all duration-1000 ease-out"
                  style={{ width: profileMode === "view" ? "65%" : "15%" }}
                ></div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2.5">
                  <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />
                  <span className="text-sm text-zinc-500 font-medium">
                    Basic Info
                  </span>
                </div>
              </div>

              <div className="flex items-center justify-between py-1">
                <div className="flex items-center gap-2.5">
                  {profileMode === "view" ? (
                    <CheckCircle className="w-4 h-4 text-emerald-500 fill-emerald-50" />
                  ) : (
                    <div className="w-4 h-4 rounded-full border-2 border-zinc-300 bg-white"></div>
                  )}
                  <span
                    className={`text-sm font-medium ${profileMode === "view" ? "text-zinc-500" : "text-zinc-900"}`}
                  >
                    Physical Attributes
                  </span>
                </div>
              </div>

              <div
                className={`flex items-center justify-between -mx-2 px-2 py-1.5 rounded-lg transition-all duration-300 ${
                  profileMode === "upload"
                    ? "bg-blue-50/50 ring-1 ring-blue-100 scale-[1.02]"
                    : "hover:bg-zinc-50 cursor-pointer group"
                }`}
                onClick={() => setProfileMode("upload")}
              >
                <div className="flex items-center gap-2.5">
                  <div
                    className={`w-4 h-4 rounded-full border-2 bg-white transition-colors ${
                      profileMode === "view"
                        ? "border-amber-400"
                        : "border-[#007FFF] animate-pulse"
                    }`}
                  ></div>
                  <span
                    className={`text-sm font-medium transition-colors ${
                      profileMode === "upload"
                        ? "text-[#007FFF] font-bold"
                        : "text-zinc-900 group-hover:text-[#007FFF]"
                    }`}
                  >
                    Headshots
                  </span>
                </div>
                <div
                  className={`flex items-center text-[10px] font-bold px-2 py-0.5 rounded-full border transition-colors ${
                    profileMode === "upload"
                      ? "text-[#007FFF] bg-white border-blue-200 shadow-sm"
                      : "text-amber-600 bg-amber-50 border-amber-100"
                  }`}
                >
                  {profileMode === "upload" ? "NOW" : "ADD"}
                </div>
              </div>

              <div className="flex items-center justify-between group cursor-pointer hover:bg-zinc-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full border-2 border-zinc-300 bg-white group-hover:border-amber-400 transition-colors"></div>
                  <span className="text-sm text-zinc-500 font-medium group-hover:text-zinc-900 transition-colors">
                    Demo Reel
                  </span>
                </div>
                {profileMode === "view" && (
                  <div className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                    ADD
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between group cursor-pointer hover:bg-zinc-50 -mx-2 px-2 py-1.5 rounded-lg transition-colors">
                <div className="flex items-center gap-2.5">
                  <div className="w-4 h-4 rounded-full border-2 border-zinc-300 bg-white group-hover:border-amber-400 transition-colors"></div>
                  <span className="text-sm text-zinc-500 font-medium group-hover:text-zinc-900 transition-colors">
                    Filmography
                  </span>
                </div>
                {profileMode === "view" && (
                  <div className="flex items-center text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                    ADD
                  </div>
                )}
              </div>
            </div>
          </div>
        </Card>

        <Card className="p-6 rounded-xl border border-[#E5E7EB] shadow-sm">
          <h3 className="text-[#111827] font-semibold text-base mb-3">
            Profile Visibility
          </h3>
          <div className="space-y-3">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-[#E5E7EB] w-4 h-4"
              />
              <span className="text-[#374151] text-sm">
                Visible to casting directors
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                defaultChecked
                className="rounded border-[#E5E7EB] w-4 h-4"
              />
              <span className="text-[#374151] text-sm">
                Available for auditions
              </span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                className="rounded border-[#E5E7EB] w-4 h-4"
              />
              <span className="text-[#374151] text-sm">
                Open to representation
              </span>
            </label>
          </div>
        </Card>
      </div>
    </div>
  );
}
