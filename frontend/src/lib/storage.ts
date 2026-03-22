import type { User, EmergencyContact, AppSettings } from '@/types';

const STORAGE_KEYS = {
  USER: 'vyoma_user',
  CONTACTS: 'vyoma_contacts',
  SETTINGS: 'vyoma_settings',
  IS_LOGGED_IN: 'vyoma_logged_in',
  FIRST_LAUNCH: 'vyoma_first_launch',
} as const;

// Default settings
const defaultSettings: AppSettings = {
  alertsEnabled: true,
  soundEnabled: true,
  vibrationEnabled: true,
  autoShareLocation: true,
  theme: 'light',
};

// User storage
export const saveUser = (user: User): void => {
  localStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(user));
  localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
};

export const getUser = (): User | null => {
  const data = localStorage.getItem(STORAGE_KEYS.USER);
  return data ? JSON.parse(data) : null;
};

export const removeUser = (): void => {
  localStorage.removeItem(STORAGE_KEYS.USER);
  localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
};

export const isLoggedIn = (): boolean => {
  return localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true';
};

// Emergency contacts storage
export const saveContacts = (contacts: EmergencyContact[]): void => {
  localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
};

export const getContacts = (): EmergencyContact[] => {
  const data = localStorage.getItem(STORAGE_KEYS.CONTACTS);
  return data ? JSON.parse(data) : [];
};

export const addContact = (contact: EmergencyContact): void => {
  const contacts = getContacts();
  contacts.push(contact);
  saveContacts(contacts);
};

export const updateContact = (id: string, updates: Partial<EmergencyContact>): void => {
  const contacts = getContacts();
  const index = contacts.findIndex((c) => c.id === id);
  if (index !== -1) {
    contacts[index] = { ...contacts[index], ...updates };
    saveContacts(contacts);
  }
};

export const deleteContact = (id: string): void => {
  const contacts = getContacts().filter((c) => c.id !== id);
  saveContacts(contacts);
};

// Settings storage
export const saveSettings = (settings: AppSettings): void => {
  localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
};

export const getSettings = (): AppSettings => {
  const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
  return data ? JSON.parse(data) : defaultSettings;
};

// First launch check
export const isFirstLaunch = (): boolean => {
  return localStorage.getItem(STORAGE_KEYS.FIRST_LAUNCH) !== 'false';
};

export const setFirstLaunchComplete = (): void => {
  localStorage.setItem(STORAGE_KEYS.FIRST_LAUNCH, 'false');
};
