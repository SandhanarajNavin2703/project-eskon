"use client";

import React, { useEffect, useState } from "react";
import ReduxProvider from "../../store/ReduxProvider";
import { useAppDispatch, useAppSelector } from "../../store";
import { PageDefinition, Section, sectionRegistry } from "../../lib/registry/sectionRegistry";
import {
  setDraftPage,
  addSection,
  removeSection,
  reorderSections,
  updateSectionProps,
  discardChanges,
  markPublishDone,
} from "../../store/draftPageSlice";
import { setActiveRole, setSelectedSectionId, setStatusMessage, UserRole } from "../../store/uiSlice";
import { startPublish, publishSuccess, publishFailure, setReleasesList } from "../../store/publishSlice";
import { SectionRenderer } from "../sections/SectionRenderer";
import { Trash2, ArrowUp, ArrowDown, Plus, Layers, Eye, ShieldAlert, CheckCircle, RefreshCw } from "lucide-react";
import Link from "next/link";

interface StudioLayoutProps {
  initialPage: PageDefinition;
}

function StudioContent({ initialPage }: { initialPage: PageDefinition }) {
  const dispatch = useAppDispatch();
  const page = useAppSelector((state) => state.draftPage.page);
  const hasLocalChanges = useAppSelector((state) => state.draftPage.hasLocalChanges);
  
  const { activeRole, selectedSectionId, statusMessage, sidebarOpen } = useAppSelector(
    (state) => state.ui
  );
  
  const { status, currentVersion, releasesList, lastPublishError } = useAppSelector(
    (state) => state.publish
  );

  const [newSectionType, setNewSectionType] = useState("hero");

  // Load page into Redux and fetch release history
  useEffect(() => {
    dispatch(setDraftPage({ page: initialPage }));
    
    // Read the current cookie role and sync with Redux
    const matches = document.cookie.match(/(?:^|; )eshkon_role=([^;]*)/);
    const cookieRole = matches ? (matches[1] as UserRole) : "editor";
    dispatch(setActiveRole(cookieRole));

    // Fetch releases list
    fetch(`/api/publish?slug=${initialPage.slug}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.releases) {
          dispatch(setReleasesList(data.releases));
        }
      })
      .catch((err) => console.error("Failed to load releases", err));
  }, [initialPage, dispatch]);

  const handleRoleChange = (role: UserRole) => {
    // Set the cookie so the Next.js server-side middleware picks it up
    document.cookie = `eshkon_role=${role}; path=/; max-age=86400`;
    dispatch(setActiveRole(role));

    // If role is set to viewer, redirect to preview immediately to showcase server-side redirection
    if (role === "viewer") {
      window.location.href = `/preview/${initialPage.slug}?rbac_denied=true`;
    }
  };

  const handleAddSection = () => {
    let defaultProps = {};
    if (newSectionType === "hero") {
      defaultProps = { title: "New Hero Title", subtitle: "Enter subtitle copy", ctaText: "Learn More", ctaUrl: "https://google.com" };
    } else if (newSectionType === "featureGrid") {
      defaultProps = { title: "New Feature Grid", features: [{ title: "Feature 1", description: "Details go here" }] };
    } else if (newSectionType === "testimonial") {
      defaultProps = { quote: "This is a gorgeous testimonial quote.", author: "Jane Doe", authorRole: "Co-Founder" };
    } else if (newSectionType === "cta") {
      defaultProps = { title: "Call to Action", text: "Ready to proceed?", buttonLabel: "Click Me", buttonUrl: "https://google.com" };
    }

    dispatch(addSection({ type: newSectionType, props: defaultProps }));
    dispatch(setStatusMessage({ text: "Section added to the bottom.", type: "info" }));
  };

  const handlePublish = async () => {
    if (!page) return;
    dispatch(startPublish());
    dispatch(setStatusMessage(null));

    try {
      const response = await fetch("/api/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(page),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Failed to publish page.");
      }

      if (data.isIdempotent) {
        dispatch(publishSuccess({ version: data.version, release: data.release }));
        dispatch(
          setStatusMessage({
            text: `No changes detected. Page is already published at version ${data.version}.`,
            type: "info",
          })
        );
      } else {
        dispatch(publishSuccess({ version: data.version, release: data.release }));
        dispatch(markPublishDone());
        dispatch(
          setStatusMessage({
            text: `Successfully published version ${data.version}! Snapshot saved.`,
            type: "success",
          })
        );
      }
    } catch (err: any) {
      dispatch(publishFailure(err.message));
      dispatch(setStatusMessage({ text: err.message, type: "error" }));
    }
  };

  const activeSection = page?.sections.find((s) => s.id === selectedSectionId);

  return (
    <main className="min-h-screen flex flex-col bg-slate-950 text-white font-sans">
      {/* Editor top navigation bar */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex flex-wrap items-center justify-between gap-4 sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <div>
            <h1 className="text-xl font-black tracking-wider text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              ESHKON STUDIO
            </h1>
            <p className="text-xs text-slate-400">Editing: /{initialPage.slug}</p>
          </div>
          {hasLocalChanges && (
            <span className="text-[10px] bg-yellow-950 border border-yellow-800 text-yellow-300 font-bold px-2 py-0.5 rounded uppercase tracking-wider animate-pulse">
              Unpublished Changes
            </span>
          )}
        </div>

        {/* Status Announcements (Aria-live for accessibility) */}
        <div aria-live="polite" className="sr-only">
          {statusMessage ? statusMessage.text : ""}
        </div>

        {/* Permissions Sandbox Controller */}
        <div className="flex items-center gap-3 bg-slate-950 p-1.5 rounded-full border border-slate-800">
          <span className="text-xs font-semibold px-3 text-slate-400 uppercase tracking-wider">Role Sandbox:</span>
          {(["viewer", "editor", "publisher"] as UserRole[]).map((role) => (
            <button
              key={role}
              onClick={() => handleRoleChange(role)}
              className={`rounded-full px-4 py-1.5 text-xs font-bold transition-all focus:outline-none focus:ring-2 focus:ring-indigo-500 capitalize ${
                activeRole === role
                  ? "bg-indigo-600 text-white shadow-md"
                  : "text-slate-400 hover:bg-slate-800 hover:text-white"
              }`}
            >
              {role}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <Link
            href={`/preview/${initialPage.slug}`}
            className="rounded-full bg-slate-800 border border-slate-700 px-4 py-2 text-xs font-semibold hover:bg-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 flex items-center gap-2"
          >
            <Eye size={14} /> View Live Preview
          </Link>
          
          {activeRole === "publisher" ? (
            <button
              onClick={handlePublish}
              disabled={status === "publishing"}
              className="rounded-full bg-gradient-to-r from-indigo-600 to-purple-600 px-6 py-2 text-xs font-extrabold text-white hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 transition-all shadow-md focus:outline-none focus:ring-2 focus:ring-indigo-400"
            >
              {status === "publishing" ? "Publishing..." : "Publish Release"}
            </button>
          ) : (
            <div className="flex items-center gap-1.5 text-xs text-yellow-400 bg-yellow-950/40 border border-yellow-800/40 px-4 py-2 rounded-full">
              <ShieldAlert size={14} /> Publisher role required to version
            </div>
          )}
        </div>
      </header>

      {/* Main Layout Workspace */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Control Panel */}
        <aside className="w-80 border-r border-slate-800 bg-slate-900 overflow-y-auto flex flex-col p-6 gap-6">
          {/* Status Message Display */}
          {statusMessage && (
            <div
              className={`p-3 rounded-lg border text-xs flex items-center gap-2 ${
                statusMessage.type === "success"
                  ? "bg-emerald-950/40 border-emerald-500/30 text-emerald-200"
                  : statusMessage.type === "error"
                  ? "bg-red-950/40 border-red-500/30 text-red-200"
                  : "bg-slate-850 border-slate-750 text-slate-200"
              }`}
            >
              {statusMessage.type === "success" && <CheckCircle size={14} className="text-emerald-400 shrink-0" />}
              <span>{statusMessage.text}</span>
            </div>
          )}

          {/* Section 1: Add Component */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Plus size={14} /> Add New Section
            </h2>
            <div className="flex gap-2">
              <select
                value={newSectionType}
                onChange={(e) => setNewSectionType(e.target.value)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                aria-label="New section type selection"
              >
                <option value="hero">Hero Header</option>
                <option value="featureGrid">Feature Grid</option>
                <option value="testimonial">Customer Quote</option>
                <option value="cta">Call to Action</option>
              </select>
              <button
                onClick={handleAddSection}
                className="bg-indigo-600 hover:bg-indigo-500 rounded-lg p-2 transition-all focus:outline-none focus:ring-2 focus:ring-indigo-400"
                aria-label="Add selected section"
              >
                <Plus size={16} />
              </button>
            </div>
          </div>

          {/* Section 2: Sections Outline */}
          <div>
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center gap-2">
              <Layers size={14} /> Page Outline
            </h2>
            <div className="space-y-2">
              {page?.sections.map((sec, idx) => (
                <div
                  key={sec.id}
                  onClick={() => dispatch(setSelectedSectionId(sec.id))}
                  className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-all ${
                    selectedSectionId === sec.id
                      ? "bg-indigo-950/60 border-indigo-500 text-white"
                      : "bg-slate-950/40 border-slate-800 text-slate-300 hover:border-slate-700"
                  }`}
                  role="button"
                  tabIndex={0}
                  aria-selected={selectedSectionId === sec.id}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      dispatch(setSelectedSectionId(sec.id));
                    }
                  }}
                >
                  <div className="flex flex-col">
                    <span className="text-xs font-bold capitalize">{sec.type}</span>
                    <span className="text-[10px] text-slate-500 font-mono">{sec.id}</span>
                  </div>

                  <div className="flex items-center gap-1.5" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => dispatch(reorderSections({ fromIndex: idx, toIndex: idx - 1 }))}
                      disabled={idx === 0}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30"
                      aria-label="Move Section Up"
                    >
                      <ArrowUp size={12} />
                    </button>
                    <button
                      onClick={() => dispatch(reorderSections({ fromIndex: idx, toIndex: idx + 1 }))}
                      disabled={idx === (page.sections.length - 1)}
                      className="p-1 rounded bg-slate-800 text-slate-400 hover:text-white disabled:opacity-30"
                      aria-label="Move Section Down"
                    >
                      <ArrowDown size={12} />
                    </button>
                    <button
                      onClick={() => {
                        dispatch(removeSection(sec.id));
                        if (selectedSectionId === sec.id) dispatch(setSelectedSectionId(null));
                        dispatch(setStatusMessage({ text: "Section deleted.", type: "info" }));
                      }}
                      className="p-1 rounded bg-red-950/40 border border-red-900/40 text-red-400 hover:bg-red-900/60"
                      aria-label="Delete Section"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              ))}
              {(!page?.sections || page.sections.length === 0) && (
                <p className="text-xs text-slate-500 italic text-center py-4">No sections added yet.</p>
              )}
            </div>
          </div>

          {/* Section 3: Properties Editor panel */}
          {activeSection && (
            <div className="border-t border-slate-800 pt-6">
              <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-4">
                Properties: <span className="text-indigo-400 capitalize">{activeSection.type}</span>
              </h2>

              <div className="space-y-4">
                {activeSection.type === "hero" && (
                  <>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="hero-title" className="text-xs font-semibold text-slate-400">Hero Title</label>
                      <input
                        id="hero-title"
                        type="text"
                        value={activeSection.props.title || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { title: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="hero-subtitle" className="text-xs font-semibold text-slate-400">Subtitle</label>
                      <textarea
                        id="hero-subtitle"
                        value={activeSection.props.subtitle || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { subtitle: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white h-20 resize-none"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="hero-cta" className="text-xs font-semibold text-slate-400">CTA Label</label>
                      <input
                        id="hero-cta"
                        type="text"
                        value={activeSection.props.ctaText || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { ctaText: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="hero-url" className="text-xs font-semibold text-slate-400">CTA Destination URL</label>
                      <input
                        id="hero-url"
                        type="text"
                        value={activeSection.props.ctaUrl || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { ctaUrl: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                  </>
                )}

                {activeSection.type === "cta" && (
                  <>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="cta-title" className="text-xs font-semibold text-slate-400">CTA Title</label>
                      <input
                        id="cta-title"
                        type="text"
                        value={activeSection.props.title || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { title: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="cta-text" className="text-xs font-semibold text-slate-400">Description Text</label>
                      <input
                        id="cta-text"
                        type="text"
                        value={activeSection.props.text || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { text: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="cta-label" className="text-xs font-semibold text-slate-400">Button Text</label>
                      <input
                        id="cta-label"
                        type="text"
                        value={activeSection.props.buttonLabel || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { buttonLabel: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label htmlFor="cta-url" className="text-xs font-semibold text-slate-400">Button Action URL</label>
                      <input
                        id="cta-url"
                        type="text"
                        value={activeSection.props.buttonUrl || ""}
                        onChange={(e) =>
                          dispatch(updateSectionProps({ id: activeSection.id, props: { buttonUrl: e.target.value } }))
                        }
                        className="bg-slate-950 border border-slate-800 rounded-lg text-xs px-3 py-2 focus:outline-none focus:ring-2 focus:ring-indigo-500 text-white"
                      />
                    </div>
                  </>
                )}

                {activeSection.type !== "hero" && activeSection.type !== "cta" && (
                  <p className="text-xs text-slate-500 italic">Editing props for this section type is not supported in WYSIWYG-lite mode.</p>
                )}
              </div>
            </div>
          )}

          {/* Section 4: Release Logs list */}
          <div className="border-t border-slate-800 pt-6 mt-auto">
            <h2 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
              <span>Releases Log</span>
              {currentVersion && <span className="text-[10px] bg-indigo-950 border border-indigo-800 text-indigo-400 font-bold px-2 py-0.5 rounded-full">{currentVersion}</span>}
            </h2>
            <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
              {releasesList.map((rel, idx) => (
                <div key={idx} className="bg-slate-950/60 border border-slate-850 p-2.5 rounded-lg text-[11px] flex flex-col gap-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-indigo-400">v{rel.version}</span>
                    <span className="text-slate-500 text-[10px]">{new Date(rel.timestamp).toLocaleTimeString()}</span>
                  </div>
                  <p className="text-slate-400 italic line-clamp-1">{rel.changelog}</p>
                </div>
              ))}
              {releasesList.length === 0 && (
                <p className="text-xs text-slate-500 italic text-center py-2">No versions published.</p>
              )}
            </div>
          </div>
        </aside>

        {/* Right Preview Pane */}
        <section className="flex-1 overflow-y-auto bg-slate-950 relative flex flex-col">
          <div className="bg-slate-900 border-b border-slate-850 px-6 py-2.5 flex items-center justify-between text-xs text-slate-400 shrink-0">
            <span>WYSIWYG Interactive Preview Frame</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><Eye size={12} /> Responsive Desktop</span>
            </div>
          </div>

          <div className="flex-grow bg-slate-950">
            {page ? (
              <SectionRenderer sections={page.sections} />
            ) : (
              <div className="h-full flex items-center justify-center text-slate-400 italic">
                <RefreshCw className="animate-spin mr-2" size={16} /> Loading workspace draft...
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

export default function StudioLayout({ initialPage }: StudioLayoutProps) {
  return (
    <ReduxProvider>
      <StudioContent initialPage={initialPage} />
    </ReduxProvider>
  );
}
