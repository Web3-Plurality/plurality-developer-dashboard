"use client";
import { create } from "zustand";

interface AppData {
  logo: string | null;
  profileName: string;
  profileDescription: string;
  domains: string[];
  streamId: string;
  clientAppId: string;
  clientAppSecret?: string;
  appName: string;
}

interface AppStore {
  app: AppData | null;
  setApp: (appData: AppData) => void;
}

export const useAppStore = create<AppStore>((set) => ({
  app: null,
  setApp: (appData: AppData) => set({ app: appData }),
}));
