    "use client";
    import { useState } from "react";

    type Props = {
        user?: { name?: string | null; email?: string | null } | null;
    };

    export default function SettingsForm({ user }: Props) {
        const [activeTab, setActiveTab] = useState("Edit Profile");
        const [form, setForm] = useState({
            name: user?.name ?? "",
            username: user?.name ? user.name.replace(/\s+/g, "").toLowerCase() : "",
            email: user?.email ?? "",
            password: "",
            department: "",
            sector: "",
            altPhone: "",
            address: "",
            city: "",
            postalCode: "",
            country: "",
        });

        const [saving, setSaving] = useState(false);
        const [message, setMessage] = useState<string | null>(null);

        const update = (k: string, v: string) => setForm((s) => ({ ...s, [k]: v }));

        const handleSave = async (e: React.FormEvent) => {
            e.preventDefault();
            setSaving(true);
            setMessage(null);
            try {
                const res = await fetch("/api/settings/save", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify(form),
                });
                if (!res.ok) throw new Error("Save failed");
                setMessage("Profile saved successfully.");
            } catch (err) {
                setMessage("Failed to save profile. Try again.");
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
                                        className={`px-3 py-2 rounded-md text-sm font-bold ${activeTab === t ? "text-blue-600 b-2 blue-400" : "text-gray-500"}`}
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
                                <input value={form.name} onChange={(e) => update("name", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">User Name</label>
                                <input value={form.username} onChange={(e) => update("username", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Email</label>
                                <input value={form.email} onChange={(e) => update("email", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Password</label>
                                <input value={form.password} onChange={(e) => update("password", e.target.value)} type="password" className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Department</label>
                                <input value={form.department} onChange={(e) => update("department", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Sector Name</label>
                                <input value={form.sector} onChange={(e) => update("sector", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Alternate Phone Number</label>
                                <input value={form.altPhone} onChange={(e) => update("altPhone", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Permanent Address</label>
                                <input value={form.address} onChange={(e) => update("address", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">City</label>
                                <input value={form.city} onChange={(e) => update("city", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Postal Code</label>
                                <input value={form.postalCode} onChange={(e) => update("postalCode", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
                            </div>

                            <div>
                                <label className="block text-sm text-gray-600 mb-1">Country</label>
                                <input value={form.country} onChange={(e) => update("country", e.target.value)} className="w-full rounded-xl px-4 py-2 text-sm bg-gray-50" />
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
