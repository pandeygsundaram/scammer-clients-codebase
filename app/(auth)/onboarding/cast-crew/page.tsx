// app/onboarding/cast-crew/page.tsx - PRODUCTION READY

"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "next-auth/react";
import { ChevronDown, AlertCircle } from "lucide-react";
import { departmentAPI, Department, SubDepartment } from "@/lib/api/department";
import { userProfileAPI } from "@/lib/api/userProfile";

export default function CastCrewPage() {
  const router = useRouter();
  const { data: session, update: updateSession } = useSession();

  // Data states
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [castCrewAccountTypeId, setCastCrewAccountTypeId] = useState<
    string | null
  >(null);

  // Selection states
  const [selectedDepartment, setSelectedDepartment] = useState("");
  const [selectedSubDepartment, setSelectedSubDepartment] = useState("");
  const [isDepartmentOpen, setIsDepartmentOpen] = useState(false);
  const [isSubDepartmentOpen, setIsSubDepartmentOpen] = useState(false);

  // Fetch Cast & Crew account type ID from sessionStorage
  useEffect(() => {
    const fetchCastCrewAccountTypeId = () => {
      try {
        const selectedAccountType = sessionStorage.getItem(
          "selectedAccountType",
        );

        if (selectedAccountType) {
          const accountType = JSON.parse(selectedAccountType);
          setCastCrewAccountTypeId(accountType.id);
          console.log("✅ Cast & Crew Account Type ID:", accountType.id);
        } else {
          console.warn("⚠️ No selectedAccountType in sessionStorage");
          setError("Account type not found. Please restart onboarding.");
        }
      } catch (err) {
        console.error("❌ Error getting Cast & Crew Account Type ID:", err);
        setError("Failed to load account type information");
      }
    };

    fetchCastCrewAccountTypeId();
  }, []);

  // Fetch departments from API using abstraction layer
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setIsLoading(true);
        setError(null);

        // ✅ Using API abstraction instead of direct fetch
        const activeDepartments = await departmentAPI.getActiveDepartments();

        setDepartments(activeDepartments);
        console.log("✅ Departments loaded:", activeDepartments.length);
      } catch (err) {
        console.error("❌ Error fetching departments:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load departments",
        );
      } finally {
        setIsLoading(false);
      }
    };

    fetchDepartments();
  }, []);

  // Get selected department object
  const selectedDeptObj = departments.find((d) => d.id === selectedDepartment);

  // Get sub-departments for selected department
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

    const selectedSub = subDepartments.find(
      (sub) => sub.id === selectedSubDepartment,
    );

    // Prepare onboarding data
    const onboardingData = {
      role: "cast-crew",
      account_type_id: castCrewAccountTypeId,
      department_id: selectedDepartment,
      department_name: selectedDeptObj?.name,
      sub_department_id: selectedSubDepartment,
      sub_department_name: selectedSub?.name,
    };

    console.log("📤 Submitting Cast & Crew onboarding data");

    // Store in sessionStorage
    sessionStorage.setItem("onboardingData", JSON.stringify(onboardingData));

    try {
      // Get authentication token
      const token = localStorage.getItem("cineartery_auth_token");

      if (!token) {
        console.error("❌ No auth token found");
        throw new Error("Authentication required. Please log in again.");
      }

      console.log("🔄 Saving Cast & Crew data to backend...");

      // 1. Send to backend API using abstraction layer
      const res: any = await userProfileAPI.updateCastCrewProfile(
        token,
        castCrewAccountTypeId,
        selectedDepartment,
        selectedSubDepartment,
      );

      console.log("✅ Backend save successful");
      const account_type = res.data.account_type[0].name;

      // 2. Fetch updated profile
      console.log("🔄 Fetching updated profile...");
      const updatedProfile = await userProfileAPI.getProfile(token);
      console.log("✅ Updated profile received");

      // 3. Update NextAuth session
      if (updateSession) {
        console.log("🔄 Updating session...");
        await updateSession({
          ...session,
          userProfile: updatedProfile.data,
        });
        console.log("✅ Session updated successfully");

        // Wait for session to persist
        await new Promise((resolve) => setTimeout(resolve, 500));
      } else {
        console.warn("⚠️ updateSession not available");
      }

      // 4. Mark onboarding as complete
      sessionStorage.setItem("onboardingCompleted", "true");
      sessionStorage.setItem("isNewUser", "false");

      console.log("✅ Onboarding complete, redirecting to dashboard");

      // 5. Redirect to dashboard
      // TODO: Handle different account types if needed
      const pricingRoute = `/pricing/crew`;
      router.push(pricingRoute);
    } catch (error) {
      console.error("❌ Error during onboarding:", error);
      setIsSaving(false);

      // Show user-friendly error message
      const errorMessage =
        error instanceof Error
          ? error.message
          : "Failed to save your selection. Please try again.";

      setError(errorMessage);

      // Scroll to top to show error
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  };

  return (
    <div
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: "url(/after-login/bg.png)" }}
    >
      <div className="w-full max-w-2xl">
        {/* Header - Outside Card */}
        <div className="mb-8">
          <h1 className="text-white text-2xl font-semibold mb-2">
            Choose your department
          </h1>
          <p className="text-blue-100 text-sm">
            Select your area of expertise to get started
          </p>
        </div>

        {/* Error Alert - Show above card */}
        {error && !isLoading && (
          <div className="mb-6 bg-red-50 border-2 border-red-200 rounded-2xl p-4 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <h4 className="font-semibold text-red-900 mb-1">Error</h4>
              <p className="text-sm text-red-700">{error}</p>
            </div>
            <button
              onClick={() => setError(null)}
              className="text-red-400 hover:text-red-600 transition-colors"
              aria-label="Close error message"
            >
              ✕
            </button>
          </div>
        )}

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading departments...</p>
            </div>
          </div>
        )}

        {/* Form Card */}
        {!isLoading && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Department Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Department Name
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      setIsDepartmentOpen(!isDepartmentOpen);
                      setIsSubDepartmentOpen(false);
                    }}
                    disabled={isSaving}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    aria-haspopup="listbox"
                    aria-expanded={isDepartmentOpen}
                  >
                    <span
                      className={
                        selectedDepartment ? "text-gray-900" : "text-gray-400"
                      }
                    >
                      {selectedDepartment
                        ? departments.find((d) => d.id === selectedDepartment)
                            ?.name
                        : "All Departments"}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isDepartmentOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Department Dropdown Menu */}
                  {isDepartmentOpen && !isSaving && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {departments.length > 0 ? (
                        departments.map((dept) => (
                          <button
                            key={dept.id}
                            type="button"
                            onClick={() => {
                              setSelectedDepartment(dept.id);
                              setSelectedSubDepartment("");
                              setIsDepartmentOpen(false);
                              setError(null);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors text-gray-700 hover:text-blue-600"
                          >
                            <div className="font-medium">{dept.name}</div>
                            {dept.sub_departments.length > 0 && (
                              <div className="text-xs text-gray-500 mt-0.5">
                                {dept.sub_departments.length} role
                                {dept.sub_departments.length !== 1
                                  ? "s"
                                  : ""}{" "}
                                available
                              </div>
                            )}
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">
                          No departments available
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Sub-Department Dropdown */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Role / Sub-Department
                </label>
                <div className="relative">
                  <button
                    type="button"
                    onClick={() => {
                      if (selectedDepartment && !isSaving) {
                        setIsSubDepartmentOpen(!isSubDepartmentOpen);
                        setIsDepartmentOpen(false);
                      }
                    }}
                    disabled={!selectedDepartment || isSaving}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                    aria-haspopup="listbox"
                    aria-expanded={isSubDepartmentOpen}
                  >
                    <span
                      className={
                        selectedSubDepartment
                          ? "text-gray-900"
                          : "text-gray-400"
                      }
                    >
                      {selectedSubDepartment
                        ? subDepartments.find(
                            (sub) => sub.id === selectedSubDepartment,
                          )?.name
                        : selectedDepartment
                          ? "Select your role"
                          : "Select department first"}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isSubDepartmentOpen ? "rotate-180" : ""
                      }`}
                    />
                  </button>

                  {/* Sub-Department Dropdown Menu */}
                  {isSubDepartmentOpen && !isSaving && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {subDepartments.length > 0 ? (
                        subDepartments.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              setSelectedSubDepartment(sub.id);
                              setIsSubDepartmentOpen(false);
                              setError(null);
                            }}
                            className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors text-gray-700 hover:text-blue-600"
                          >
                            <div className="font-medium">{sub.name}</div>
                            {sub.description && (
                              <div className="text-xs text-gray-500 mt-0.5">
                                {sub.description}
                              </div>
                            )}
                          </button>
                        ))
                      ) : (
                        <div className="px-4 py-3 text-sm text-gray-500 text-center">
                          No roles available
                        </div>
                      )}
                    </div>
                  )}
                </div>
                {selectedDepartment && subDepartments.length > 0 && (
                  <p className="mt-2 text-xs text-gray-500">
                    {subDepartments.length} role
                    {subDepartments.length !== 1 ? "s" : ""} available in{" "}
                    {selectedDeptObj?.name}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={
                    !selectedDepartment ||
                    !selectedSubDepartment ||
                    isSaving ||
                    !castCrewAccountTypeId
                  }
                  className="w-1/2 px-4 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors shadow-lg hover:shadow-xl flex items-center justify-center gap-2"
                >
                  {isSaving ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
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
