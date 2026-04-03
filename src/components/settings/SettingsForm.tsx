"use client";
import { userAccountAPI, type UserAccountData } from "@/lib/api/userAccountAPI";
import { useEffect, useMemo, useState } from "react";

type Props = {
  account?: UserAccountData | null;
};

export default function SettingsForm({ account }: Props) {
  const [activeTab, setActiveTab] = useState("Edit Profile");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [dirty, setDirty] = useState(false);

  // ✅ single source of truth for "what the form should look like from account"
  const initialFromAccount = useMemo(() => {
    const fullName =
      account?.user?.full_name ??
      account?.contact_person ??
      "";

    return {
      name: fullName,
      username: fullName ? fullName.replace(/\s+/g, "").toLowerCase() : "",
      email:
        account?.user?.email ??
        account?.contact_person_email ??
        "",
      phone:
        account?.user?.mobile ??
        account?.contact_person_phone ??
        "",

      password: "",
      department: "",
      sector: "",
      altPhone: "",
      address: account?.address ?? "",
      city: account?.city ?? "",
      postalCode: account?.pincode ?? "",
      country: "",
    };
  }, [account]);

  const [form, setForm] = useState(initialFromAccount);

  // ✅ hydrate/re-hydrate when account changes (but don’t overwrite user edits)
  useEffect(() => {
    if (!account) return;
    if (dirty) return; // don't clobber user typing
    setForm(initialFromAccount);
  }, [account, initialFromAccount, dirty]);

  const update = (k: keyof typeof form, v: string) => {
    setDirty(true);
    setForm((s) => ({ ...s, [k]: v }));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    try {
      await userAccountAPI.updateProfile({
        contact_person: form.name,
        contact_person_email: form.email,
        contact_person_phone: form.phone,
        address: form.address,
        city: form.city,
        pincode: form.postalCode,
        user: {
          full_name: form.name,
          email: form.email,
          mobile: form.phone,
        },
      });

      setMessage("Profile saved successfully.");

      // ✅ after save, consider form “clean”
      setDirty(false);

      // optional: if you want password cleared always
      setForm((s) => ({ ...s, password: "" }));
    } catch (err) {
      setMessage(
        err instanceof Error ? err.message : "Failed to save profile. Try again."
      );
    } finally {
      setSaving(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  return (
    <div className="col-span-full bg-white rounded-2xl p-6 shadow-sm m-4">
      <div className="flex items-start gap-6">
        <div>
          <div className="relative w-28 h-28 rounded-full bg-gray-100 flex items-center justify-center">
            {/* avatar */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="w-20 h-20 text-pink-400"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M12 12a5 5 0 100-10 5 5 0 000 10zM2 20a10 10 0 0120 0H2z" />
            </svg>
            <button
              type="button"
              className="absolute -bottom-1 -right-1 bg-blue-500 text-white p-2 rounded-full shadow-md"
              aria-label="edit avatar"
            >
              <svg xmlns="http://www.w3.org/2000/svg" className="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <path strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" d="M15 5l4 4L7 21H3v-4L15 5z" />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1">
          <div className="flex items-center justify-between">
            <div className="flex space-x-6">
              {["Edit Profile", "Security", "Notifications", "Invoice"].map((t) => (
                <button
                  key={t}
                  onClick={() => setActiveTab(t)}
                  className={`px-3 py-2 rounded-md text-sm font-bold ${
                    activeTab === t ? "text-blue-600 b-2 blue-400" : "text-gray-500"
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <div />
          </div>

          <form onSubmit={handleSave} className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-gray-600 mb-1">Your Name</label>
              <input
                value={form.name}
                onChange={(e) => update("name", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">User Name</label>
              <input
                value={form.username}
                onChange={(e) => update("username", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Email</label>
              <input
                value={form.email}
                onChange={(e) => update("email", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Phone</label>
              <input
                value={form.phone}
                onChange={(e) => update("phone", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Password</label>
              <input
                value={form.password}
                onChange={(e) => update("password", e.target.value)}
                type="password"
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Department</label>
              <input
                value={form.department}
                onChange={(e) => update("department", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Sector Name</label>
              <input
                value={form.sector}
                onChange={(e) => update("sector", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Alternate Phone Number</label>
              <input
                value={form.altPhone}
                onChange={(e) => update("altPhone", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Permanent Address</label>
              <input
                value={form.address}
                onChange={(e) => update("address", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">City</label>
              <input
                value={form.city}
                onChange={(e) => update("city", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Postal Code</label>
              <input
                value={form.postalCode}
                onChange={(e) => update("postalCode", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div>
              <label className="block text-sm text-gray-600 mb-1">Country</label>
              <input
                value={form.country}
                onChange={(e) => update("country", e.target.value)}
                className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50"
              />
            </div>

            <div className="lg:col-span-2 flex items-center justify-end mt-4">
              {message && <div className="text-sm mr-4 text-green-600">{message}</div>}
              <button
                type="submit"
                disabled={saving}
                className="bg-[#4880FF] cursor-pointer w-[14%] text-white px-6 py-2 rounded-xl hover:bg-blue-600 disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save"}
              </button>
            </div>
          </form>

        </div>
      </div>
    </div>
  );
}
