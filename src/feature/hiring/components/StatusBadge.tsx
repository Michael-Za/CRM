"use client";

import { ApplicationStatus } from '../types';

export const statusConfig: Record<ApplicationStatus, { bg: string; text: string }> = {
  New: { bg: 'bg-blue-100', text: 'text-blue-700' },
  Reviewing: { bg: 'bg-orange-100', text: 'text-orange-700' },
  Interview: { bg: 'bg-purple-100', text: 'text-purple-700' },
  Offered: { bg: 'bg-yellow-100', text: 'text-yellow-700' },
  Hired: { bg: 'bg-green-100', text: 'text-green-700' },
  Rejected: { bg: 'bg-red-100', text: 'text-red-700' },
  Archived: { bg: 'bg-gray-100', text: 'text-gray-700' },
};

interface StatusBadgeProps {
  status: ApplicationStatus;
}

export function StatusBadge({ status }: StatusBadgeProps) {
  const config = statusConfig[status];
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
      {status}
    </span>
  );
}
