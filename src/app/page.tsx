"use client";

import React, { useState } from "react";
import { Shield, Eye, Edit3, Award, MousePointerClick } from "lucide-react";

export default function Home() {
  const [selectedRole, setSelectedRole] = useState<"viewer" | "editor" | "publisher">("editor");

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Set the cookie matching the selected role
    document.cookie = `eshkon_role=${selectedRole}; path=/; max-age=86400`;

    // Redirect to the appropriate workspace route
    if (selectedRole === "viewer") {
      window.location.href = "/preview/home";
    } else {
      window.location.href = "/studio/home";
    }
  };

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 text-white flex justify-center items-center p-6 relative overflow-hidden">
      {/* Decorative Blur Backgrounds */}
      <div className="absolute inset-0 -z-10 opacity-15 mix-blend-screen">
        <div className="absolute top-1/3 left-1/4 h-96 w-96 rounded-full bg-indigo-500 blur-3xl animate-pulse" />
        <div className="absolute bottom-1/3 right-1/4 h-96 w-96 rounded-full bg-purple-500 blur-3xl animate-pulse" />
      </div>

      <div className="max-w-md w-full bg-slate-900/80 backdrop-blur-md border border-slate-800 rounded-3xl p-8 shadow-2xl flex flex-col gap-8">
        <div className="text-center space-y-2">
          <div className="mx-auto h-12 w-12 rounded-2xl bg-indigo-600/20 border border-indigo-500/30 flex items-center justify-center text-indigo-400 mb-4">
            <Shield size={24} />
          </div>
          <h1 className="text-3xl font-black tracking-tight">Eshkon Page Studio</h1>
          <p className="text-sm text-slate-400">Select a security profile to enter the workspace</p>
        </div>

        <form onSubmit={handleLogin} className="flex flex-col gap-6">
          <div className="space-y-3" role="radiogroup" aria-label="Role selection">
            {/* Viewer Option */}
            <button
              type="button"
              onClick={() => setSelectedRole("viewer")}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
                selectedRole === "viewer"
                  ? "bg-indigo-950/40 border-indigo-500 text-white"
                  : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
              role="radio"
              aria-checked={selectedRole === "viewer"}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${selectedRole === "viewer" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-500"}`}>
                  <Eye size={18} />
                </div>
                <div>
                  <span className="block text-sm font-bold">Viewer Profile</span>
                  <span className="block text-xs text-slate-400 mt-0.5">Read-only preview. Access to Studio is restricted.</span>
                </div>
              </div>
            </button>

            {/* Editor Option */}
            <button
              type="button"
              onClick={() => setSelectedRole("editor")}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
                selectedRole === "editor"
                  ? "bg-indigo-950/40 border-indigo-500 text-white"
                  : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
              role="radio"
              aria-checked={selectedRole === "editor"}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${selectedRole === "editor" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-500"}`}>
                  <Edit3 size={18} />
                </div>
                <div>
                  <span className="block text-sm font-bold">Editor Profile</span>
                  <span className="block text-xs text-slate-400 mt-0.5">Modify content & page section layouts. Publish disabled.</span>
                </div>
              </div>
            </button>

            {/* Publisher Option */}
            <button
              type="button"
              onClick={() => setSelectedRole("publisher")}
              className={`w-full flex items-center justify-between p-4 rounded-2xl border transition-all text-left focus-visible:ring-2 focus-visible:ring-indigo-500 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 ${
                selectedRole === "publisher"
                  ? "bg-indigo-950/40 border-indigo-500 text-white"
                  : "bg-slate-950/40 border-slate-850 text-slate-400 hover:border-slate-800"
              }`}
              role="radio"
              aria-checked={selectedRole === "publisher"}
            >
              <div className="flex items-center gap-3">
                <div className={`p-2.5 rounded-xl ${selectedRole === "publisher" ? "bg-indigo-600 text-white" : "bg-slate-900 text-slate-500"}`}>
                  <Award size={18} />
                </div>
                <div>
                  <span className="block text-sm font-bold">Publisher Profile</span>
                  <span className="block text-xs text-slate-400 mt-0.5">Full write access. Draft changes & version releases.</span>
                </div>
              </div>
            </button>
          </div>

          <button
            type="submit"
            className="w-full rounded-2xl bg-indigo-600 px-6 py-4 text-sm font-bold text-white shadow-lg hover:bg-indigo-500 transition-all flex items-center justify-center gap-2 focus-visible:ring-2 focus-visible:ring-indigo-500"
          >
            Authenticate & Enter <MousePointerClick size={16} />
          </button>
        </form>
      </div>
    </main>
  );
}
