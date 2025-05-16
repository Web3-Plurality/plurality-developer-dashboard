"use client";
import { create } from "zustand";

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

export const useAppStore = create<AppStore>((set) => ({
  app: null,
  setApp: (appData: AppData) => set({ app: appData }),
}));
