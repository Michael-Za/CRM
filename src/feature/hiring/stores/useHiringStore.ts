import { create } from 'zustand';
import { Application, HiringStats, Pagination } from '../types';

interface HiringState {
  applications: Application[];
  stats: HiringStats;
  pagination: Pagination;
  loading: boolean;
  selectedApplication: Application | null;
  searchQuery: string;
  statusFilter: string;

  // Actions
  setApplications: (applications: Application[]) => void;
  setStats: (stats: HiringStats) => void;
  setPagination: (pagination: Pagination) => void;
  setLoading: (loading: boolean) => void;
  setSelectedApplication: (application: Application | null) => void;
  setSearchQuery: (query: string) => void;
  setStatusFilter: (status: string) => void;
  updateApplicationStatus: (id: string, status: Application['status']) => void;
  removeApplication: (id: string) => void;
  fetchApplications: (page?: number) => Promise<void>;
}

export const useHiringStore = create<HiringState>((set, get) => ({
  applications: [],
  stats: {
    total: 0,
    new_count: 0,
    reviewing_count: 0,
    interview_count: 0,
    hired_count: 0,
    rejected_count: 0,
  },
  pagination: {
    page: 1,
    limit: 25,
    total: 0,
    totalPages: 0,
  },
  loading: true,
  selectedApplication: null,
  searchQuery: '',
  statusFilter: 'all',

  setApplications: (applications) => set({ applications }),
  setStats: (stats) => set({ stats }),
  setPagination: (pagination) => set({ pagination }),
  setLoading: (loading) => set({ loading }),
  setSelectedApplication: (application) => set({ selectedApplication: application }),
  setSearchQuery: (query) => set({ searchQuery: query }),
  setStatusFilter: (status) => set({ statusFilter: status }),

  updateApplicationStatus: (id, status) => {
    set((state) => ({
      applications: state.applications.map((app) =>
        app.id === id ? { ...app, status } : app
      ),
    }));
  },

  removeApplication: (id) => {
    set((state) => ({
      applications: state.applications.filter((app) => app.id !== id),
    }));
  },

  fetchApplications: async (page = 1) => {
    set({ loading: true });
    try {
      const res = await fetch(`/api/hiring?page=${page}`);
      if (res.ok) {
        const data = await res.json();
        set({
          applications: data.applications,
          stats: data.stats,
          pagination: data.pagination,
        });
      }
    } catch (error) {
      console.error('Failed to fetch applications:', error);
    } finally {
      set({ loading: false });
    }
  },
}));
