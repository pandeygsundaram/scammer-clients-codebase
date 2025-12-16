"use client";

import { useState } from "react";
import { newspapersAPI } from "@/lib/api/newspapers";

export default function ApiTestPanel() {
  const [results, setResults] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [newspaperId, setNewspaperId] = useState("");
  const [newspapersData, setNewspapersData] = useState<any>(null);

  const token =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzcxMjE3NDAxLCJpYXQiOjE3NjM0NDE0MDEsImp0aSI6IjE1MjZmY2M5NjljODQ0ZDlhN2RjYTY3MmJhYjA0NDcwIiwidXNlcl9pZCI6IjgyZGFjZmJjLWNiZmUtNGJhNi1hY2I1LTAxNmYzZGQ2NmJjYSJ9.RHyeYMV4LKQb_1nzYWW8oGYxGC-4Olgt9kqp9BOjVBw";

  const fetchNewspapers = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        "https://api.dev.cineartery.com/api/newspaper/",
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      const data = await response.json();
      console.log("📰 NEWSPAPERS RESPONSE:");
      console.log(JSON.stringify(data, null, 2));

      setNewspapersData(data);

      // Try to extract first newspaper ID
      let firstId = null;
      if (data?.data?.results && data.data.results.length > 0) {
        firstId = data.data.results[0].id;
      } else if (data?.results && data.results.length > 0) {
        firstId = data.results[0].id;
      } else if (Array.isArray(data?.data) && data.data.length > 0) {
        firstId = data.data[0].id;
      } else if (Array.isArray(data) && data.length > 0) {
        firstId = data[0].id;
      }

      if (firstId) {
        setNewspaperId(firstId);
        localStorage.setItem("cineartery_newspaper_id", firstId);
        alert(
          `Found newspapers!\nFirst newspaper ID: ${firstId}\n\nThis has been auto-filled and saved. Click "Test All Endpoints" now.`
        );
      } else {
        alert("No newspapers found in response. Check console.");
      }
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const testEndpoints = async () => {
    if (!newspaperId) {
      alert(
        "Please fetch newspapers first to get the newspaper_id, or enter it manually."
      );
      return;
    }

    setLoading(true);

    const tests = [
      {
        name: "With newspaper_id",
        url: `https://api.dev.cineartery.com/api/newspaper/ad-format/?newspaper_id=${newspaperId}`,
      },
      {
        name: "With newspaper",
        url: `https://api.dev.cineartery.com/api/newspaper/ad-format/?newspaper=${newspaperId}`,
      },
      {
        name: "With newspaper_id + page_size",
        url: `https://api.dev.cineartery.com/api/newspaper/ad-format/?newspaper_id=${newspaperId}&page_size=100`,
      },
      {
        name: "With newspaper + page_size",
        url: `https://api.dev.cineartery.com/api/newspaper/ad-format/?newspaper=${newspaperId}&page_size=100`,
      },
      {
        name: "Default (no newspaper)",
        url: "https://api.dev.cineartery.com/api/newspaper/ad-format/",
      },
    ];

    const testResults = [];

    for (const test of tests) {
      try {
        const response = await fetch(test.url, {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        });

        const data = await response.json();
        testResults.push({
          name: test.name,
          url: test.url,
          status: response.status,
          count: data?.data?.count || data?.count || 0,
          total_count: data?.data?.total_count || data?.total_count || 0,
          results_length:
            data?.data?.results?.length || data?.results?.length || 0,
          first_result: data?.data?.results?.[0] || data?.results?.[0] || null,
          full_response: data,
        });
      } catch (error: any) {
        testResults.push({
          name: test.name,
          url: test.url,
          error: error.message,
        });
      }
    }

    setResults(testResults);
    setLoading(false);
  };

  const createTestFormat = async () => {
    try {
      const formData = new FormData();
      formData.append("name", "Test Format");
      formData.append("category", "251b0de6-b60d-4c93-a2a0-531c1e85d8ce");
      formData.append("dimensions", "10*10");
      formData.append("area_sq_cm", "100");
      formData.append("price", "1000");
      formData.append("format_type", "standard");
      formData.append("media_type", "newspaper");

      const response = await fetch(
        "https://api.dev.cineartery.com/api/newspaper/ad-format/",
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          body: formData,
        }
      );

      const data = await response.json();
      console.log("Created format response:", data);
      alert(
        "✅ Test format created! Check console for response.\n\nNow click 'Fetch Newspapers' to get the newspaper_id."
      );
    } catch (error: any) {
      alert(`Error: ${error.message}`);
    }
  };

  return (
    <div className="bg-white dark:bg-gray-900 rounded-lg border-2 border-gray-200 dark:border-gray-800 p-6">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
        🔬 API Testing Panel
      </h2>

      <div className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
            Newspaper ID:
          </label>
          <input
            type="text"
            value={newspaperId}
            onChange={(e) => setNewspaperId(e.target.value)}
            placeholder="Will be auto-filled after fetching newspapers"
            className="w-full px-4 py-2 border-2 border-gray-300 dark:border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <button
            onClick={fetchNewspapers}
            disabled={loading}
            className="bg-purple-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-purple-700 disabled:opacity-50"
          >
            {loading ? "Loading..." : "📰 1. Fetch Newspapers"}
          </button>

          <button
            onClick={testEndpoints}
            disabled={loading || !newspaperId}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? "Testing..." : "🧪 2. Test All Endpoints"}
          </button>

          <button
            onClick={createTestFormat}
            disabled={loading}
            className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? "Creating..." : "➕ Create Test Format"}
          </button>
        </div>
      </div>

      {newspapersData && (
        <div className="mb-6 bg-purple-50 dark:bg-purple-900/20 border-2 border-purple-200 dark:border-purple-800 rounded-lg p-4">
          <h3 className="font-bold text-purple-900 dark:text-purple-400 mb-2">
            📰 Newspapers Response:
          </h3>
          <details>
            <summary className="cursor-pointer text-sm font-semibold text-purple-600 dark:text-purple-400 hover:underline">
              View Full Response
            </summary>
            <pre className="mt-2 text-xs bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto max-h-64">
              {JSON.stringify(newspapersData, null, 2)}
            </pre>
          </details>
        </div>
      )}

      {results && (
        <div className="space-y-4">
          <h3 className="text-xl font-bold text-gray-900 dark:text-white">
            Test Results:
          </h3>

          {results.map((result: any, index: number) => (
            <div
              key={index}
              className={`rounded-lg p-4 border-2 ${
                result.results_length > 0
                  ? "bg-green-50 dark:bg-green-900/20 border-green-300 dark:border-green-800"
                  : "bg-gray-50 dark:bg-gray-800 border-gray-200 dark:border-gray-700"
              }`}
            >
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-bold text-lg text-gray-900 dark:text-white">
                  {result.name}
                </h3>
                {result.results_length > 0 && (
                  <span className="px-3 py-1 bg-green-600 text-white text-xs font-bold rounded-lg">
                    ✅ SUCCESS!
                  </span>
                )}
              </div>

              {result.error ? (
                <div className="text-red-600 dark:text-red-400">
                  ❌ Error: {result.error}
                </div>
              ) : (
                <>
                  <div className="mb-2">
                    <code className="text-xs text-blue-600 dark:text-blue-400 break-all">
                      {result.url}
                    </code>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Status
                      </div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white">
                        {result.status}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Count
                      </div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white">
                        {result.count}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Total Count
                      </div>
                      <div className="text-lg font-bold text-gray-900 dark:text-white">
                        {result.total_count}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        Results Length
                      </div>
                      <div
                        className={`text-lg font-bold ${
                          result.results_length > 0
                            ? "text-green-600 dark:text-green-400"
                            : "text-red-600 dark:text-red-400"
                        }`}
                      >
                        {result.results_length}
                      </div>
                    </div>
                  </div>

                  {result.first_result && (
                    <details className="mb-2">
                      <summary className="cursor-pointer text-sm font-semibold text-green-600 dark:text-green-400 hover:underline">
                        ✅ View First Result
                      </summary>
                      <pre className="mt-2 text-xs bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto max-h-64">
                        {JSON.stringify(result.first_result, null, 2)}
                      </pre>
                    </details>
                  )}

                  <details>
                    <summary className="cursor-pointer text-sm font-semibold text-blue-600 dark:text-blue-400 hover:underline">
                      View Full Response
                    </summary>
                    <pre className="mt-2 text-xs bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto max-h-96">
                      {JSON.stringify(result.full_response, null, 2)}
                    </pre>
                  </details>
                </>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg">
        <h3 className="font-bold text-yellow-900 dark:text-yellow-400 mb-2">
          💡 Testing Steps:
        </h3>
        <ol className="text-sm text-yellow-800 dark:text-yellow-300 space-y-1 list-decimal list-inside">
          <li>
            Click <strong>&quot;📰 1. Fetch Newspapers&quot;</strong> to get available
            newspapers and extract the ID
          </li>
          <li>
            The newspaper_id will auto-fill in the input above and be saved to
            localStorage
          </li>
          <li>
            Click <strong>&quot;🧪 2. Test All Endpoints&quot;</strong> to test which URL
            returns formats
          </li>
          <li>Look for the endpoint with green &quot;✅ SUCCESS!&quot; badge</li>
          <li>
            Once working, go back to the &quot;Manage Settings&quot; tab and create a
            format
          </li>
        </ol>
      </div>
    </div>
  );
}
