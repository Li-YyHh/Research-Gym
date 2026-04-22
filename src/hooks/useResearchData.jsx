import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { DEFAULT_SETTINGS } from '../lib/constants.js';
import { clearData, loadData, normalizeImportedData, saveData } from '../lib/storage.js';
import { isSupabaseConfigured, supabase } from '../lib/supabaseClient.js';
import { useAuth } from './useAuth.jsx';

const ResearchDataContext = createContext(null);

function createId(prefix) {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

function sortByUpdatedAt(items) {
  return [...items].sort((a, b) => String(b.updatedAt || b.createdAt).localeCompare(String(a.updatedAt || a.createdAt)));
}

function emptyData() {
  return { papers: [], logs: [], settings: DEFAULT_SETTINGS };
}

function withDefaultPaper(input) {
  const now = new Date().toISOString();
  return {
    id: createId('paper'),
    title: '',
    authors: '',
    year: '',
    venue: '',
    url: '',
    tags: [],
    status: '待读',
    importance: '普通',
    template: {
      problem: '',
      method: '',
      evidence: '',
      limitations: '',
      unresolved: [],
    },
    stillConfused: [],
    mentorQuestions: [],
    presentation: {
      hook: '',
      problem: '',
      method: '',
      result: '',
      takeaway: '',
    },
    createdAt: now,
    updatedAt: now,
    ...input,
  };
}

function withDefaultLog(input) {
  const now = new Date().toISOString();
  return {
    id: createId('log'),
    date: '',
    paperId: '',
    minutes: 25,
    type: '精读',
    notes: '',
    questions: '',
    createdAt: now,
    updatedAt: now,
    ...input,
  };
}

export function ResearchDataProvider({ children }) {
  const { user, loading: authLoading, isConfigured } = useAuth();
  const [data, setData] = useState(() => (isSupabaseConfigured ? emptyData() : loadData()));
  const [loading, setLoading] = useState(isSupabaseConfigured);
  const [syncError, setSyncError] = useState('');
  const remoteEnabled = isConfigured && Boolean(user);

  useEffect(() => {
    if (authLoading) return;

    if (!isConfigured) {
      setData(loadData());
      setLoading(false);
      return;
    }

    if (!user) {
      setData(emptyData());
      setLoading(false);
      return;
    }

    let active = true;

    async function loadRemoteData() {
      setLoading(true);
      setSyncError('');

      const [papersResult, logsResult, settingsResult] = await Promise.all([
        supabase.from('papers').select('id, data, updated_at').eq('user_id', user.id).order('updated_at', { ascending: false }),
        supabase.from('daily_logs').select('id, data, log_date, updated_at').eq('user_id', user.id).order('log_date', { ascending: false }),
        supabase.from('user_settings').select('data').eq('user_id', user.id).maybeSingle(),
      ]);

      if (!active) return;

      const firstError = papersResult.error || logsResult.error || settingsResult.error;
      if (firstError) {
        setSyncError(firstError.message);
        setLoading(false);
        return;
      }

      setData({
        papers: (papersResult.data || []).map((row) => ({ id: row.id, ...(row.data || {}) })),
        logs: (logsResult.data || []).map((row) => ({ id: row.id, ...(row.data || {}) })),
        settings: {
          ...DEFAULT_SETTINGS,
          ...(settingsResult.data?.data || {}),
        },
      });
      setLoading(false);
    }

    loadRemoteData();

    return () => {
      active = false;
    };
  }, [authLoading, isConfigured, user]);

  function commitLocal(updater) {
    setData((current) => {
      const next = typeof updater === 'function' ? updater(current) : updater;
      saveData(next);
      return next;
    });
  }

  function commitState(updater) {
    if (remoteEnabled) {
      setData(updater);
      return;
    }
    commitLocal(updater);
  }

  async function runRemote(action) {
    if (!remoteEnabled) return;
    setSyncError('');
    const { error } = await action();
    if (error) {
      setSyncError(error.message);
      throw error;
    }
  }

  async function upsertPaper(paper) {
    await runRemote(() =>
      supabase.from('papers').upsert(
        {
          id: paper.id,
          user_id: user.id,
          data: paper,
          updated_at: paper.updatedAt || new Date().toISOString(),
        },
        { onConflict: 'id' },
      ),
    );
  }

  async function upsertLog(log) {
    await runRemote(() =>
      supabase.from('daily_logs').upsert(
        {
          id: log.id,
          user_id: user.id,
          paper_id: log.paperId || null,
          log_date: log.date || null,
          data: log,
          updated_at: log.updatedAt || new Date().toISOString(),
        },
        { onConflict: 'id' },
      ),
    );
  }

  async function upsertSettings(settings) {
    await runRemote(() =>
      supabase.from('user_settings').upsert(
        {
          user_id: user.id,
          data: settings,
          updated_at: new Date().toISOString(),
        },
        { onConflict: 'user_id' },
      ),
    );
  }

  const value = useMemo(
    () => ({
      papers: sortByUpdatedAt(data.papers),
      logs: [...data.logs].sort((a, b) => String(b.date).localeCompare(String(a.date))),
      settings: data.settings,
      rawData: data,
      loading,
      syncError,
      isRemote: remoteEnabled,
      async addPaper(input) {
        const paper = withDefaultPaper(input);
        commitState((current) => ({ ...current, papers: [paper, ...current.papers] }));
        await upsertPaper(paper);
        return paper.id;
      },
      async updatePaper(id, input) {
        const existing = data.papers.find((paper) => paper.id === id);
        if (!existing) return;
        const nextPaper = { ...existing, ...input, updatedAt: new Date().toISOString() };
        commitState((current) => ({
          ...current,
          papers: current.papers.map((paper) => (paper.id === id ? nextPaper : paper)),
        }));
        await upsertPaper(nextPaper);
      },
      async deletePaper(id) {
        commitState((current) => ({
          ...current,
          papers: current.papers.filter((paper) => paper.id !== id),
          logs: current.logs.filter((log) => log.paperId !== id),
        }));
        await runRemote(() => supabase.from('papers').delete().eq('id', id));
        await runRemote(() => supabase.from('daily_logs').delete().eq('paper_id', id));
      },
      async addLog(input) {
        const log = withDefaultLog(input);
        commitState((current) => ({ ...current, logs: [log, ...current.logs] }));
        await upsertLog(log);
        return log.id;
      },
      async updateLog(id, input) {
        const existing = data.logs.find((log) => log.id === id);
        if (!existing) return;
        const nextLog = { ...existing, ...input, updatedAt: new Date().toISOString() };
        commitState((current) => ({
          ...current,
          logs: current.logs.map((log) => (log.id === id ? nextLog : log)),
        }));
        await upsertLog(nextLog);
      },
      async deleteLog(id) {
        commitState((current) => ({
          ...current,
          logs: current.logs.filter((log) => log.id !== id),
        }));
        await runRemote(() => supabase.from('daily_logs').delete().eq('id', id));
      },
      async updateSettings(input) {
        const nextSettings = { ...data.settings, ...input };
        commitState((current) => ({
          ...current,
          settings: nextSettings,
        }));
        await upsertSettings(nextSettings);
      },
      async importData(payload) {
        const next = normalizeImportedData(payload);
        commitState(next);
        if (remoteEnabled) {
          await Promise.all([
            ...next.papers.map((paper) => upsertPaper(paper)),
            ...next.logs.map((log) => upsertLog(log)),
            upsertSettings(next.settings),
          ]);
        }
      },
      async resetData() {
        clearData();
        commitState(emptyData());
        if (remoteEnabled) {
          await Promise.all([
            runRemote(() => supabase.from('papers').delete().eq('user_id', user.id)),
            runRemote(() => supabase.from('daily_logs').delete().eq('user_id', user.id)),
            runRemote(() => supabase.from('user_settings').delete().eq('user_id', user.id)),
          ]);
        }
      },
    }),
    [data, loading, remoteEnabled, syncError],
  );

  return <ResearchDataContext.Provider value={value}>{children}</ResearchDataContext.Provider>;
}

export function useResearchData() {
  const context = useContext(ResearchDataContext);
  if (!context) {
    throw new Error('useResearchData must be used within ResearchDataProvider');
  }
  return context;
}
