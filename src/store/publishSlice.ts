import { createSlice, PayloadAction } from "@reduxjs/toolkit";

interface ReleaseRecord {
  version: string;
  timestamp: string;
  changelog: string;
  snapshotUrl: string;
}

export type PublishStatus = "idle" | "diffing" | "publishing" | "success" | "error";

interface PublishState {
  status: PublishStatus;
  currentVersion: string | null;
  pendingDiff: string[] | null;
  lastPublishError: string | null;
  releasesList: ReleaseRecord[];
}

const initialState: PublishState = {
  status: "idle",
  currentVersion: null,
  pendingDiff: null,
  lastPublishError: null,
  releasesList: [],
};

export const publishSlice = createSlice({
  name: "publish",
  initialState,
  reducers: {
    setStatus: (state, action: PayloadAction<PublishStatus>) => {
      state.status = action.payload;
    },
    setPendingDiff: (state, action: PayloadAction<string[] | null>) => {
      state.pendingDiff = action.payload;
    },
    startPublish: (state) => {
      state.status = "publishing";
      state.lastPublishError = null;
    },
    publishSuccess: (state, action: PayloadAction<{ version: string; release: ReleaseRecord }>) => {
      state.status = "success";
      state.currentVersion = action.payload.version;
      state.releasesList.unshift(action.payload.release);
      state.pendingDiff = null;
    },
    publishFailure: (state, action: PayloadAction<string>) => {
      state.status = "error";
      state.lastPublishError = action.payload;
    },
    setReleasesList: (state, action: PayloadAction<ReleaseRecord[]>) => {
      state.releasesList = action.payload;
      if (action.payload.length > 0) {
        state.currentVersion = action.payload[0].version;
      }
    },
  },
});

export const { setStatus, setPendingDiff, startPublish, publishSuccess, publishFailure, setReleasesList } =
  publishSlice.actions;

export default publishSlice.reducer;
