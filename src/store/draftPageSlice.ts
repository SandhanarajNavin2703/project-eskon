import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { PageDefinition, Section } from "../lib/registry/sectionRegistry";

interface DraftPageState {
  page: PageDefinition | null;
  hasLocalChanges: boolean;
}

const initialState: DraftPageState = {
  page: null,
  hasLocalChanges: false,
};

// Helper to save draft to localStorage
const saveDraftToLocalStorage = (page: PageDefinition | null) => {
  if (typeof window !== "undefined" && page) {
    localStorage.setItem(`eshkon_draft_${page.slug}`, JSON.stringify(page));
  }
};

// Helper to load draft from localStorage
export const loadDraftFromLocalStorage = (slug: string): PageDefinition | null => {
  if (typeof window !== "undefined") {
    const saved = localStorage.getItem(`eshkon_draft_${slug}`);
    if (saved) {
      try {
        return JSON.parse(saved) as PageDefinition;
      } catch (e) {
        console.error("Failed to parse local draft from localStorage", e);
      }
    }
  }
  return null;
};

// Helper to clear draft from localStorage
export const clearDraftFromLocalStorage = (slug: string) => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(`eshkon_draft_${slug}`);
  }
};

export const draftPageSlice = createSlice({
  name: "draftPage",
  initialState,
  reducers: {
    setDraftPage: (state, action: PayloadAction<{ page: PageDefinition; force?: boolean }>) => {
      const { page, force } = action.payload;
      // If force is not set, try to load from localStorage first
      if (!force) {
        const localDraft = loadDraftFromLocalStorage(page.slug);
        if (localDraft) {
          state.page = localDraft;
          state.hasLocalChanges = true;
          return;
        }
      }
      state.page = page;
      state.hasLocalChanges = false;
      saveDraftToLocalStorage(page);
    },
    addSection: (state, action: PayloadAction<{ type: string; props: Record<string, any> }>) => {
      if (!state.page) return;
      const newSection: Section = {
        id: `sec-${action.payload.type}-${Math.random().toString(36).substring(7)}`,
        type: action.payload.type,
        props: action.payload.props,
      };
      state.page.sections.push(newSection);
      state.hasLocalChanges = true;
      saveDraftToLocalStorage(state.page);
    },
    removeSection: (state, action: PayloadAction<string>) => {
      if (!state.page) return;
      state.page.sections = state.page.sections.filter((s) => s.id !== action.payload);
      state.hasLocalChanges = true;
      saveDraftToLocalStorage(state.page);
    },
    reorderSections: (
      state,
      action: PayloadAction<{ fromIndex: number; toIndex: number }>
    ) => {
      if (!state.page) return;
      const { fromIndex, toIndex } = action.payload;
      if (
        fromIndex < 0 ||
        fromIndex >= state.page.sections.length ||
        toIndex < 0 ||
        toIndex >= state.page.sections.length
      ) {
        return;
      }
      const [movedSection] = state.page.sections.splice(fromIndex, 1);
      state.page.sections.splice(toIndex, 0, movedSection);
      state.hasLocalChanges = true;
      saveDraftToLocalStorage(state.page);
    },
    updateSectionProps: (
      state,
      action: PayloadAction<{ id: string; props: Record<string, any> }>
    ) => {
      if (!state.page) return;
      const { id, props } = action.payload;
      const section = state.page.sections.find((s) => s.id === id);
      if (section) {
        section.props = { ...section.props, ...props };
        state.hasLocalChanges = true;
        saveDraftToLocalStorage(state.page);
      }
    },
    discardChanges: (state, action: PayloadAction<string>) => {
      clearDraftFromLocalStorage(action.payload);
      state.hasLocalChanges = false;
      // Page gets re-fetched from server/Contentful in UI logic
    },
    markPublishDone: (state) => {
      state.hasLocalChanges = false;
      if (state.page) {
        clearDraftFromLocalStorage(state.page.slug);
      }
    },
  },
});

export const {
  setDraftPage,
  addSection,
  removeSection,
  reorderSections,
  updateSectionProps,
  discardChanges,
  markPublishDone,
} = draftPageSlice.actions;

export default draftPageSlice.reducer;
