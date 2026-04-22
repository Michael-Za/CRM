"use client";

import React, { useEffect, useCallback, useState } from 'react';
import { useHiringStore } from '../stores/useHiringStore';
import { Application, ApplicationStatus } from '../types';
import { Play, Trash2, ExternalLink, ChevronLeft, ChevronRight, MoreVertical } from 'lucide-react';
import { Table, TableColumn, Badge } from '@/components/ui/Table';
import Loading from '@/components/ui/Loading';

const statusConfig: Record<ApplicationStatus, { bg: string; text: string }> = {
  New: { bg: 'bg-blue-100', text: 'text-blue-700' },
  Reviewing: { bg: 'bg-orange-100', text: 'text-orange-700' },
  Interview: { bg: 'bg-purple-100', text: 'text-purple-700' },
  Offered: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  Hired: { bg: 'bg-green-100', text: 'text-green-700' },
  Rejected: { bg: 'bg-red-100', text: 'text-red-700' },
  Archived: { bg: 'bg-gray-100', text: 'text-gray-700' },
};

export function ApplicationsTable() {
  const {
    applications,
    loading,
    pagination,
    searchQuery,
    statusFilter,
    fetchApplications,
    updateApplicationStatus,
    removeApplication,
    setSelectedApplication,
  } = useHiringStore();

  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchApplications(1);
  }, [fetchApplications]);

  const filteredApplications = applications.filter((app) => {
    const matchesSearch =
      !searchQuery ||
      app.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      app.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (app.field && app.field.toLowerCase().includes(searchQuery.toLowerCase()));
    const matchesStatus = statusFilter === 'all' || app.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const handleStatusChange = async (id: string, status: ApplicationStatus) => {
    setUpdatingId(id);
    try {
      const res = await fetch(`/api/hiring/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (res.ok) {
        updateApplicationStatus(id, status);
        fetchApplications(pagination.page);
      }
    } catch (error) {
      console.error('Failed to update status:', error);
    } finally {
      setUpdatingId(null);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this application?')) return;
    setDeletingId(id);
    try {
      const res = await fetch(`/api/hiring/${id}`, { method: 'DELETE' });
      if (res.ok) {
        removeApplication(id);
        fetchApplications(pagination.page);
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    } finally {
      setDeletingId(null);
    }
  };

  const columns: TableColumn<Application>[] = [
    {
      key: 'fullName',
      title: 'Applicant',
      dataIndex: 'fullName',
      sortable: true,
      render: (name, record) => (
        <div>
          <div className="font-medium text-gray-900">{name}</div>
          <div className="text-xs text-gray-500">{record.expertiseLevel || 'No level'}</div>
        </div>
      ),
    },
    {
      key: 'email',
      title: 'Email',
      dataIndex: 'email',
      render: (email) => (
        <a href={`mailto:${email}`} className="text-blue-600 hover:underline text-sm">
          {email}
        </a>
      ),
    },
    {
      key: 'phone',
      title: 'Phone',
      dataIndex: 'phone',
      render: (phone) => phone || '—',
    },
    {
      key: 'city',
      title: 'City',
      dataIndex: 'city',
      render: (city) => city || '—',
    },
    {
      key: 'field',
      title: 'Field',
      dataIndex: 'field',
      render: (field) => (
        <span className="px-2 py-1 bg-gray-100 rounded text-xs">{field || '—'}</span>
      ),
    },
    {
      key: 'media',
      title: 'Media',
      render: (_, record) => (
        <div className="flex items-center gap-2">
          {record.has_voice ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                window.open(`/api/hiring/${record.id}/voice`, '_blank');
              }}
              className="p-1.5 bg-blue-100 text-blue-600 rounded hover:bg-blue-200"
              title="Play voice note"
            >
              <Play className="w-3 h-3" />
            </button>
          ) : (
            <span className="p-1.5 text-gray-300">—</span>
          )}
          {record.videoUrl ? (
            <a
              href={record.videoUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
              className="p-1.5 bg-purple-100 text-purple-600 rounded hover:bg-purple-200"
              title="Watch video"
            >
              <ExternalLink className="w-3 h-3" />
            </a>
          ) : (
            <span className="p-1.5 text-gray-300">—</span>
          )}
        </div>
      ),
    },
    {
      key: 'status',
      title: 'Status',
      dataIndex: 'status',
      render: (status, record) => {
        const config = statusConfig[status];
        return (
          <select
            value={status}
            onChange={(e) => handleStatusChange(record.id, e.target.value as ApplicationStatus)}
            disabled={updatingId === record.id}
            className={`text-xs px-2 py-1 rounded-full border-0 cursor-pointer ${config.bg} ${config.text} focus:ring-2 focus:ring-black`}
            onClick={(e) => e.stopPropagation()}
          >
            <option value="New">New</option>
            <option value="Reviewing">Reviewing</option>
            <option value="Interview">Interview</option>
            <option value="Offered">Offered</option>
            <option value="Hired">Hired</option>
            <option value="Rejected">Rejected</option>
            <option value="Archived">Archived</option>
          </select>
        );
      },
    },
    {
      key: 'createdAt',
      title: 'Applied',
      dataIndex: 'createdAt',
      render: (date) => new Date(date).toLocaleDateString(),
    },
    {
      key: 'actions',
      title: '',
      render: (_, record) => (
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleDelete(record.id);
          }}
          disabled={deletingId === record.id}
          className="p-1.5 text-red-500 hover:bg-red-50 rounded disabled:opacity-50"
          title="Delete"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      ),
    },
  ];

  if (loading) {
    return <Loading label="Loading applications..." />;
  }

  return (
    <div className="px-6 pb-6">
      <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
        <Table
          columns={columns}
          data={filteredApplications}
          onRowClick={(record) => setSelectedApplication(record as Application)}
        />

        {filteredApplications.length === 0 && (
          <div className="text-center py-12 text-gray-500">
            No applications found
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div className="px-4 py-3 border-t border-gray-200 flex items-center justify-between">
            <p className="text-sm text-gray-500">
              Showing {((pagination.page - 1) * pagination.limit) + 1}–
              {Math.min(pagination.page * pagination.limit, pagination.total)} of{' '}
              {pagination.total} applications
            </p>
            <div className="flex gap-2">
              <button
                onClick={() => fetchApplications(pagination.page - 1)}
                disabled={pagination.page === 1}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <ChevronLeft className="w-4 h-4" />
                Previous
              </button>
              <button
                onClick={() => fetchApplications(pagination.page + 1)}
                disabled={pagination.page === pagination.totalPages}
                className="flex items-center gap-1 px-3 py-1.5 text-sm border border-gray-300 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Next
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
