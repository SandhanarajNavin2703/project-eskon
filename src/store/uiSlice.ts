import { createSlice, PayloadAction } from "@reduxjs/toolkit";

export type UserRole = "viewer" | "editor" | "publisher";

interface UIState {
  activeRole: UserRole;
  selectedSectionId: string | null;
  sidebarOpen: boolean;
  statusMessage: {
    text: string;
    type: "info" | "success" | "error";
  } | null;
}

const initialState: UIState = {
  activeRole: "viewer", // default role is viewer
  selectedSectionId: null,
  sidebarOpen: true,
  statusMessage: null,
};

export const uiSlice = createSlice({
  name: "ui",
  initialState,
  reducers: {
    setActiveRole: (state, action: PayloadAction<UserRole>) => {
      state.activeRole = action.payload;
      // Clear selected section if role becomes viewer
      if (action.payload === "viewer") {
        state.selectedSectionId = null;
      }
    },
    setSelectedSectionId: (state, action: PayloadAction<string | null>) => {
      state.selectedSectionId = action.payload;
    },
    toggleSidebar: (state) => {
      state.sidebarOpen = !state.sidebarOpen;
    },
    setStatusMessage: (
      state,
      action: PayloadAction<{ text: string; type: "info" | "success" | "error" } | null>
    ) => {
      state.statusMessage = action.payload;
    },
  },
});

export const { setActiveRole, setSelectedSectionId, toggleSidebar, setStatusMessage } =
  uiSlice.actions;

export default uiSlice.reducer;
