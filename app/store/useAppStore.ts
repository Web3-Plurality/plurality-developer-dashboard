"use client";
import { create } from "zustand";
import { persist } from "zustand/middleware";

interface Logos {
  dark: string;
  light: string;
}

interface Authentication {
  email: boolean;
  gmail: boolean;
  wallet: boolean;
}

interface OnboardingConfig {
  questions: any[];
  customOnboarding: boolean;
}

interface AppData {
  id: string;
  streamId: string;
  appName: string;
  logos: Logos;
  authentication: Authentication;
  onboardingConfig: OnboardingConfig;
  links: string;
  domains: string[];
  incentiveType: string;
  appType: string;
  clientAppSecret: string;
  showRoulette: boolean;
  profileName: string;
  profileDescription: string;
}

interface AppStore {
  app: AppData | null;
  setApp: (appData: AppData) => void;
}

export const useAppStore = create<AppStore>()(
  persist(
    (set) => ({
      app: null,
      setApp: (appData: AppData) => set({ app: appData }),
    }),
    {
      name: "app-store",
      version: 1, // optional: bump when structure changes
      onRehydrateStorage: (state) => {
        console.log("rehydrating state from localStorage...");
      },
    }
  )
);
