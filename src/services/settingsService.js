import apiClient from './apiClient';
import {
  APPEARANCE_STORAGE_KEY,
  DEFAULT_APPEARANCE_SETTINGS,
  DEFAULT_GENERAL_SETTINGS,
  DEFAULT_NOTIFICATION_SETTINGS,
  DEFAULT_PROFILE_SETTINGS,
  DEFAULT_WORKSPACE_SETTINGS,
  MOCK_SECURITY_OVERVIEW,
} from '@/data/settingsData';

/**
 * Settings service layer (Phase 9B).
 * Only harmless appearance preferences (theme/density) touch localStorage.
 * No passwords, tokens, or sensitive values are ever persisted.
 */

let profileStore = { ...DEFAULT_PROFILE_SETTINGS };
let workspaceStore = { ...DEFAULT_WORKSPACE_SETTINGS };
let notificationStore = { ...DEFAULT_NOTIFICATION_SETTINGS };
let generalStore = { ...DEFAULT_GENERAL_SETTINGS };

function readAppearance() {
  try {
    const raw = localStorage.getItem(APPEARANCE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_APPEARANCE_SETTINGS };
    const parsed = JSON.parse(raw);
    return {
      theme: parsed.theme || DEFAULT_APPEARANCE_SETTINGS.theme,
      density: parsed.density || DEFAULT_APPEARANCE_SETTINGS.density,
    };
  } catch {
    return { ...DEFAULT_APPEARANCE_SETTINGS };
  }
}

export const settingsService = {
  client: apiClient,

  async getProfileSettings() {
    return { ...profileStore };
  },
  async updateProfileSettings(data) {
    profileStore = { ...profileStore, ...data };
    return { ...profileStore };
  },

  async getWorkspaceSettings() {
    return { ...workspaceStore };
  },
  async updateWorkspaceSettings(data) {
    workspaceStore = { ...workspaceStore, ...data };
    return { ...workspaceStore };
  },

  async getAppearanceSettings() {
    return readAppearance();
  },
  async updateAppearanceSettings(data) {
    const next = {
      theme: data.theme || DEFAULT_APPEARANCE_SETTINGS.theme,
      density: data.density || DEFAULT_APPEARANCE_SETTINGS.density,
    };
    try {
      localStorage.setItem(APPEARANCE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage access errors
    }
    return next;
  },

  async getNotificationSettings() {
    return { ...notificationStore };
  },
  async updateNotificationSettings(data) {
    notificationStore = { ...notificationStore, ...data };
    return { ...notificationStore };
  },

  async getGeneralSettings() {
    return { ...generalStore };
  },
  async updateGeneralSettings(data) {
    generalStore = { ...generalStore, ...data };
    return { ...generalStore };
  },

  async getSecurityOverview() {
    return JSON.parse(JSON.stringify(MOCK_SECURITY_OVERVIEW));
  },
};

export default settingsService;
