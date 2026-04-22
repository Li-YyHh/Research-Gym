import { DEFAULT_SETTINGS, STORAGE_KEYS } from './constants.js';

function readJson(key, fallback) {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJson(key, value) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function loadData() {
  return {
    papers: readJson(STORAGE_KEYS.papers, []),
    logs: readJson(STORAGE_KEYS.logs, []),
    settings: {
      ...DEFAULT_SETTINGS,
      ...readJson(STORAGE_KEYS.settings, {}),
    },
  };
}

export function saveData(data) {
  writeJson(STORAGE_KEYS.papers, data.papers);
  writeJson(STORAGE_KEYS.logs, data.logs);
  writeJson(STORAGE_KEYS.settings, data.settings);
}

export function clearData() {
  Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
}

export function createExportPayload(data) {
  return {
    app: 'Research Gym',
    version: 1,
    exportedAt: new Date().toISOString(),
    data,
  };
}

export function normalizeImportedData(payload) {
  const source = payload?.data ?? payload;
  return {
    papers: Array.isArray(source?.papers) ? source.papers : [],
    logs: Array.isArray(source?.logs) ? source.logs : [],
    settings: {
      ...DEFAULT_SETTINGS,
      ...(source?.settings ?? {}),
    },
  };
}
