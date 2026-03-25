"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronDown, AlertCircle } from "lucide-react";
import { departmentAPI, Department } from "@/lib/api/department";
import { userProfileAPI } from "@/lib/api/userProfile";

export default function CastCrewPage() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();

  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [castCrewAccountTypeId, setCastCrewAccountTypeId] = useState<string | null>(null);
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedSubDepartment, setSelectedSubDepartment] = useState("");
  const [isDepartmentOpen, setIsDepartmentOpen] = useState(false);
  const [isSubDepartmentOpen, setIsSubDepartmentOpen] = useState(false);

  useEffect(() => {
    try {
      const stored = sessionStorage.getItem("selectedAccountType");
      if (stored) {
        const accountType = JSON.parse(stored);
        setCastCrewAccountTypeId(accountType.id);
      } else {
        setError("Account type not found. Please restart onboarding.");
      }
    } catch {
      setError("Failed to load account type information");
    }
  }, []);

  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const activeDepartments = await departmentAPI.getActiveDepartments();
        setDepartments(activeDepartments);
      } catch (err) {
        setError(err instanceof Error ? err.message : "Failed to load departments");
      } finally {
        setIsLoading(false);
      }
    };
    fetchDepartments();
  }, []);

  const selectedDeptObj = departments.find((d) => d.id === selectedDepartment);
  const subDepartments = selectedDeptObj?.sub_departments || [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!castCrewAccountTypeId) {
      setError("Account type ID is missing. Please restart onboarding.");
      return;
    }
    if (!selectedDepartment || !selectedSubDepartment) {
      setError("Please select both department and role.");
      return;
    }

    setIsSaving(true);

    try {
      const token = localStorage.getItem("cineartery_auth_token");
      if (!token) throw new Error("Authentication required. Please log in again.");

      // 1. Save to backend
      const res: any = await userProfileAPI.updateCastCrewProfile(
        token,
        castCrewAccountTypeId,
        selectedDepartment,
        selectedSubDepartment,
      );

      // 2. Fetch updated profile
      const updatedProfile = await userProfileAPI.getProfile(token);

      // 3. Update session — onboardingComplete: true clears isNewUser in JWT
      if (updateSession) {
        await updateSession({
          onboardingComplete: true,
          userProfile: updatedProfile.data,
        });
        await new Promise((r) => setTimeout(r, 500));
      }

      // 4. Mark complete
      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      // 5. Redirect to cast-crew settings
      window.location.href = "/cast-crew/settings?initial=true";
    } catch (err) {
      console.error("❌ Error during onboarding:", err);
      setIsSaving(false);
      setError(err instanceof Error ? err.message : "Failed to save your selection. Please try again.");
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url(/after-login/bg.png)" }}
    >
      <div className="w-full max-w-2xl">
        <div className="mb-8">
          <h1 className="text-white text-2xl font-semibold mb-2">Choose your department</h1>
          <p className="text-blue-100 text-sm">Select your area of expertise to get started</p>
        </div>

        {error && !isLoading && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-900 mb-1">Error</h4>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="text-red-400 hover:text-red-600" aria-label="Close">✕</button>
          </div>
        )}

        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4" />
              <p className="text-gray-600">Loading departments...</p>
            </div>
          </div>
        )}

        {!isLoading && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Department Name</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { setIsDepartmentOpen(!isDepartmentOpen); setIsSubDepartmentOpen(false); }}
                    disabled={isSaving}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <span className={selectedDepartment ? "text-gray-900" : "text-gray-400"}>
                      {selectedDepartment
                        ? departments.find((d) => d.id === selectedDepartment)?.name
                        : "All Departments"}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isDepartmentOpen ? "rotate-180" : ""}`} />
                  </button>

                  {isDepartmentOpen && !isSaving && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {departments.length > 0 ? (
                        departments.map((dept) => (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => { setSelectedDepartment(dept.id); setSelectedSubDepartment(""); setIsDepartmentOpen(false); setError(null); }}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors text-gray-700 hover:text-blue-600"
                          >
                            <div className="font-medium">{dept.name}</div>
                            {dept.sub_departments.length > 0 && (
                              <div className="text-xs text-gray-500 mt-0.5">
                                {dept.sub_departments.length} role{dept.sub_departments.length !== 1 ? "s" : ""} available
                              </div>
                            )}
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">No departments available</div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Sub-Department */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Role / Sub-Department</label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => { if (selectedDepartment && !isSaving) { setIsSubDepartmentOpen(!isSubDepartmentOpen); setIsDepartmentOpen(false); } }}
                    disabled={!selectedDepartment || isSaving}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <span className={selectedSubDepartment ? "text-gray-900" : "text-gray-400"}>
                      {selectedSubDepartment
                        ? subDepartments.find((s) => s.id === selectedSubDepartment)?.name
                        : selectedDepartment ? "Select your role" : "Select department first"}
                    </span>
                    <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform ${isSubDepartmentOpen ? "rotate-180" : ""}`} />
                  </button>

                  {isSubDepartmentOpen && !isSaving && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {subDepartments.length > 0 ? (
                        subDepartments.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => { setSelectedSubDepartment(sub.id); setIsSubDepartmentOpen(false); setError(null); }}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors text-gray-700 hover:text-blue-600"
                          >
                            <div className="font-medium">{sub.name}</div>
                            {sub.description && <div className="text-xs text-gray-500 mt-0.5">{sub.description}</div>}
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">No roles available</div>
                      )}
                    </div>
                  )}
                </div>
                {selectedDepartment && subDepartments.length > 0 && (
                  <p className="mt-2 text-xs text-gray-500">
                    {subDepartments.length} role{subDepartments.length !== 1 ? "s" : ""} available in {selectedDeptObj?.name}
                  </p>
                )}
              </div>

              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={!selectedDepartment || !selectedSubDepartment || isSaving || !castCrewAccountTypeId}
                  className="w-1/2 px-4 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                      Saving...
                    </>
                  ) : (
                    "Complete the Profile"
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}