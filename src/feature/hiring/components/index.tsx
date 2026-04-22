"use client";

import React, { useEffect } from 'react';
import { useHiringStore } from '../stores/useHiringStore';
import { HiringHeader } from './HiringHeader';
import { StatsCards } from './StatsCards';
import { ApplicationsTable } from './ApplicationsTable';
import { ApplicationDetail } from './ApplicationDetail';

export default function Hiring() {
  const { selectedApplication, setSelectedApplication, fetchApplications, updateApplicationStatus, removeApplication } = useHiringStore();

  useEffect(() => {
    fetchApplications(1);
  }, [fetchApplications]);

  const handleUpdateNotes = async (id: string, notes: string) => {
    try {
      await fetch(`/api/hiring/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ internalNotes: notes }),
      });
    } catch (error) {
      console.error('Failed to update notes:', error);
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this application?')) {
      try {
        await fetch(`/api/hiring/${id}`, { method: 'DELETE' });
        removeApplication(id);
        setSelectedApplication(null);
      } catch (error) {
        console.error('Failed to delete:', error);
      }
    }
  };

  return (
    <div className="flex flex-col h-full bg-gray-50">
      <HiringHeader />
      <StatsCards />
      <ApplicationsTable />

      <ApplicationDetail
        application={selectedApplication}
        isOpen={!!selectedApplication}
        onClose={() => setSelectedApplication(null)}
        onUpdate={handleUpdateNotes}
        onDelete={handleDelete}
      />
    </div>
  );
}
