import { useState } from "react";
import { User, Mail, Save, Trash2 } from "lucide-react";
import toast from "react-hot-toast";
import { useAuth } from "../context/AuthContext";
import PageHeader from "../components/ui/PageHeader";
import Card from "../components/ui/Card";
import Button from "../components/ui/Button";
import { storage } from "../utils/storage";

export default function Profile() {
  const { user, updateProfile, logout } = useAuth();
  const [form, setForm] = useState({ name: user?.name || "", email: user?.email || "" });

  const handleSave = () => {
    if (!form.name.trim()) return toast.error("Name required");
    updateProfile(form);
    toast.success("Profile updated!");
  };

  const handleClearData = () => {
    if (!confirm("Delete all your resumes & history? This cannot be undone.")) return;
    ["resumes", "analyses", "ats", "coverLetters", "careers", "skillGaps", "roadmaps", "interviews", "chats"].forEach((t) =>
      storage.set(user, t, [])
    );
    toast.success("All data cleared!");
  };

  const stats = {
    resumes: storage.get(user, "resumes").length,
    analyses: storage.get(user, "analyses").length,
    ats: storage.get(user, "ats").length,
    coverLetters: storage.get(user, "coverLetters").length,
  };

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader title="Profile" subtitle="Manage your account" icon={User} />

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="md:col-span-2">
          <h3 className="text-lg font-semibold mb-4">Personal Info</h3>
          <div className="flex items-center gap-4 mb-6">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-3xl font-bold">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <h4 className="text-xl font-bold">{user?.name}</h4>
              <p className="text-sm text-gray-600 dark:text-gray-400">{user?.email}</p>
            </div>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-1">Name</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-50 dark:bg-slate-800"
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium mb-1">Email</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  value={form.email}
                  disabled
                  className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-300 dark:border-slate-600 bg-gray-100 dark:bg-slate-800 text-gray-500"
                />
              </div>
            </div>
            <Button onClick={handleSave}><Save className="w-4 h-4 inline mr-2" />Save Changes</Button>
          </div>
        </Card>

        <Card>
          <h3 className="text-lg font-semibold mb-4">Your Stats</h3>
          <div className="space-y-3">
            <StatRow label="Resumes" value={stats.resumes} />
            <StatRow label="AI Analyses" value={stats.analyses} />
            <StatRow label="ATS Reports" value={stats.ats} />
            <StatRow label="Cover Letters" value={stats.coverLetters} />
          </div>
        </Card>

        <Card className="md:col-span-3 border-red-200 dark:border-red-900">
          <h3 className="text-lg font-semibold mb-2 text-red-600">Danger Zone</h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
            This will permanently delete all your resumes and history.
          </p>
          <Button variant="danger" onClick={handleClearData}>
            <Trash2 className="w-4 h-4 inline mr-2" /> Clear All Data
          </Button>
        </Card>
      </div>
    </div>
  );
}

function StatRow({ label, value }) {
  return (
    <div className="flex justify-between items-center p-3 bg-gray-50 dark:bg-slate-800 rounded-lg">
      <span className="text-sm">{label}</span>
      <span className="font-bold text-blue-600">{value}</span>
    </div>
  );
}