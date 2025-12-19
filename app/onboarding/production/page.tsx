// app/onboarding/production/page.tsx
'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ChevronRight, ChevronLeft, AlertCircle } from 'lucide-react';
import { accountServicesAPI, AccountService, ACCOUNT_TYPE_IDS } from '@/lib/api/accountServices';

export default function ProductionWorkflowPage() {
  const router = useRouter();
  
  // Data states
  const [services, setServices] = useState<AccountService[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  
  // Hover state
  const [hoveredType, setHoveredType] = useState<string | null>(null);

  // Fetch production services from API
  useEffect(() => {
    const fetchProductionServices = async () => {
      try {
        setIsLoading(true);
        setError(null);

        const response = await accountServicesAPI.getAccountServices(ACCOUNT_TYPE_IDS.PRODUCTION);

        if (response.status_code === 200 && response.data) {
          // Filter only active services
          const activeServices = response.data.filter((service) => service.is_active);
          setServices(activeServices);
        } else {
          throw new Error(response.message || 'Failed to fetch production services');
        }
      } catch (err) {
        console.error('Error fetching production services:', err);
        setError(err instanceof Error ? err.message : 'Failed to load production services');
      } finally {
        setIsLoading(false);
      }
    };

    fetchProductionServices();
  }, []);

  const handleServiceSelect = (service: AccountService) => {
    // Store selected service in sessionStorage
    sessionStorage.setItem('selectedProductionService', JSON.stringify(service));
    
    console.log('Selected production service:', service);
    router.push('/dashboard');
  };

  return (
    <div 
      className="min-h-screen flex items-center justify-center p-6 bg-cover bg-center bg-no-repeat"
      style={{ backgroundImage: 'url(/after-login/bg.png)' }}
    >
      <div className="w-full max-w-xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-white text-2xl font-semibold mb-2">
            Join the Production Workflow
          </h1>
          <p className="text-blue-100 text-sm flex items-start gap-2">
            Select the platform you work with.
            <span className="inline-flex items-center justify-center w-5 h-5 rounded-full bg-white/20 text-xs flex-shrink-0 mt-0.5">
              ?
            </span>
          </p>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="bg-white rounded-3xl p-12 shadow-2xl">
            <div className="flex flex-col items-center justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mb-4"></div>
              <p className="text-gray-600">Loading production services...</p>
            </div>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="bg-white rounded-3xl p-8 shadow-2xl">
            <div className="flex flex-col items-center justify-center text-center">
              <AlertCircle className="w-12 h-12 text-red-500 mb-4" />
              <h3 className="text-lg font-semibold text-gray-900 mb-2">
                Failed to Load Production Services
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

        {/* Cards */}
        {!isLoading && !error && (
          <>
            <div className="space-y-4 mb-8">
              {services.map((service) => (
                <button
                  key={service.id}
                  onClick={() => handleServiceSelect(service)}
                  onMouseEnter={() => setHoveredType(service.id)}
                  onMouseLeave={() => setHoveredType(null)}
                  className={`w-full flex items-center justify-between p-5 rounded-2xl border-2 transition-all duration-200 ${
                    hoveredType === service.id
                      ? 'bg-white border-white shadow-xl scale-[1.02]'
                      : 'bg-white/95 border-white/50 hover:border-white'
                  }`}
                >
                  <span className="text-gray-900 font-medium">{service.name}</span>
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                      hoveredType === service.id 
                        ? 'bg-blue-500' 
                        : 'bg-blue-50 border border-blue-200'
                    }`}
                  >
                    <ChevronRight
                      className={`w-5 h-5 transition-colors ${
                        hoveredType === service.id ? 'text-white' : 'text-blue-500'
                      }`}
                    />
                  </div>
                </button>
              ))}
            </div>

            {/* Empty State */}
            {services.length === 0 && (
              <div className="bg-white rounded-3xl p-12 shadow-2xl text-center">
                <p className="text-gray-600">No production services available</p>
              </div>
            )}

            {/* Navigation Buttons */}
            <div className="flex items-center justify-between">
              <button
                onClick={() => router.back()}
                className="px-6 py-2.5 bg-white/10 hover:bg-white/20 text-white rounded-xl font-medium transition-colors flex items-center gap-2"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={() => services.length > 0 && handleServiceSelect(services[0])}
                disabled={services.length === 0}
                className="px-6 py-2.5 bg-white hover:bg-gray-100 disabled:bg-white/50 disabled:cursor-not-allowed text-blue-600 rounded-xl font-medium transition-colors flex items-center gap-2"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}