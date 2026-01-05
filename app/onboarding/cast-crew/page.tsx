// app/onboarding/cast-crew/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronDown, AlertCircle } from 'lucide-react';

interface SubDepartment {
  id: string;
  name: string;
  description: string;
}

interface Department {
  id: string;
  name: string;
  description: string;
  is_active: boolean;
  sub_departments: SubDepartment[];
}

interface ApiResponse {
  status_code: number;
  data: Department[];
  message: string;
  pagination_data: {
    total_count: number;
    current_page_number: number;
    next_page: string | null;
    previous_page: string | null;
  };
}

export default function CastCrewPage() {
  const router = useRouter();
  
  // Data states
  const [departments, setDepartments] = useState<Department[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Selection states
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedSubDepartment, setSelectedSubDepartment] = useState('');
  const [isDepartmentOpen, setIsDepartmentOpen] = useState(false);
  const [isSubDepartmentOpen, setIsSubDepartmentOpen] = useState(false);

  // Fetch departments from API
  useEffect(() => {
    const fetchDepartments = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await fetch(
          'https://django-backend-to6oqnny4a-el.a.run.app/api/department',
          {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data: ApiResponse = await response.json();

        if (data.status_code === 200 && data.data) {
          // Filter only active departments
          const activeDepartments = data.data.filter((dept) => dept.is_active);
          setDepartments(activeDepartments);
        } else {
          throw new Error(data.message || 'Failed to fetch departments');
        }
      } catch (err) {
        console.error('Error fetching departments:', err);
        setError(err instanceof Error ? err.message : 'Failed to load departments');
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
    
    if (selectedDepartment && selectedSubDepartment) {
      const selectedSub = subDepartments.find(
        (sub) => sub.id === selectedSubDepartment
      );

      // Prepare onboarding data
      const onboardingData = {
        role: 'cast-crew',
        department_id: selectedDepartment,
        department_name: selectedDeptObj?.name,
        sub_department_id: selectedSubDepartment,
        sub_department_name: selectedSub?.name,
      };

      console.log('Submitting onboarding data:', onboardingData);

      // Store in sessionStorage
      sessionStorage.setItem('onboardingData', JSON.stringify(onboardingData));
      
      // Mark onboarding as complete
      sessionStorage.setItem('onboardingCompleted', 'true');
      sessionStorage.setItem('isNewUser', 'false'); // User is no longer "new"

      // TODO: Send to your API
      // try {
      //   const response = await fetch('/api/onboarding', {
      //     method: 'POST',
      //     headers: {
      //       'Content-Type': 'application/json',
      //     },
      //     body: JSON.stringify(onboardingData),
      //   });
      //   
      //   if (response.ok) {
      //     router.push('/');
      //   }
      // } catch (error) {
      //   console.error('Error submitting:', error);
      // }

      // Redirect to dashboard
      console.log('Onboarding complete, redirecting to dashboard');
      router.push('/');
    }
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'url(/after-login/bg.png)' }}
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

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading departments...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to Load Departments
              </h3>
              <p className="text-gray-600 mb-6">{error}</p>
              <button
                onClick={() => window.location.reload()}
                className="px-6 py-2.5 bg-blue-600 text-white rounded-xl font-medium hover:bg-blue-700 transition-colors"
              >
                Try Again
              </button>
            </div>
          </div>
        )}

        {/* Form Card */}
        {!isLoading && !error && (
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
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                  >
                    <span className={selectedDepartment ? 'text-gray-900' : 'text-gray-400'}>
                      {selectedDepartment
                        ? departments.find((d) => d.id === selectedDepartment)?.name
                        : 'All Departments'}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isDepartmentOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Department Dropdown Menu */}
                  {isDepartmentOpen && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {departments.map((dept) => (
                        <button
                          key={dept.id}
                          type="button"
                          onClick={() => {
                            setSelectedDepartment(dept.id);
                            setSelectedSubDepartment(''); // Reset sub-department
                            setIsDepartmentOpen(false);
                          }}
                          className="w-full px-4 py-3 text-left hover:bg-blue-50 transition-colors text-gray-700 hover:text-blue-600"
                        >
                          <div className="font-medium">{dept.name}</div>
                          {dept.sub_departments.length > 0 && (
                            <div className="text-xs text-gray-500 mt-0.5">
                              {dept.sub_departments.length} role
                              {dept.sub_departments.length !== 1 ? 's' : ''} available
                            </div>
                          )}
                        </button>
                      ))}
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
                      if (selectedDepartment) {
                        setIsSubDepartmentOpen(!isSubDepartmentOpen);
                        setIsDepartmentOpen(false);
                      }
                    }}
                    disabled={!selectedDepartment}
                    className="w-full flex items-center justify-between px-4 py-3.5 bg-gray-50 border border-gray-200 rounded-xl text-left focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all disabled:bg-gray-100 disabled:cursor-not-allowed"
                  >
                    <span
                      className={
                        selectedSubDepartment ? 'text-gray-900' : 'text-gray-400'
                      }
                    >
                      {selectedSubDepartment
                        ? subDepartments.find((sub) => sub.id === selectedSubDepartment)
                            ?.name
                        : selectedDepartment
                        ? 'Select your role'
                        : 'Select department first'}
                    </span>
                    <ChevronDown
                      className={`w-5 h-5 text-gray-400 transition-transform ${
                        isSubDepartmentOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>

                  {/* Sub-Department Dropdown Menu */}
                  {isSubDepartmentOpen && (
                    <div className="absolute z-10 w-full mt-2 bg-white border border-gray-200 rounded-xl shadow-lg max-h-60 overflow-y-auto">
                      {subDepartments.length > 0 ? (
                        subDepartments.map((sub) => (
                          <button
                            key={sub.id}
                            type="button"
                            onClick={() => {
                              setSelectedSubDepartment(sub.id);
                              setIsSubDepartmentOpen(false);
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
                    {subDepartments.length !== 1 ? 's' : ''} available in{' '}
                    {selectedDeptObj?.name}
                  </p>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex justify-center pt-2">
                <button
                  type="submit"
                  disabled={!selectedDepartment || !selectedSubDepartment}
                  className="w-1/2 px-4 py-3.5 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl transition-colors shadow-lg hover:shadow-xl"
                >
                  Complete the Profile
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}