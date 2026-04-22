"use client";

import React from 'react';
import { useHiringStore } from '../stores/useHiringStore';
import { UserPlus, Eye, Video, CheckCircle, XCircle, Clock } from 'lucide-react';

export function StatsCards() {
  const { stats } = useHiringStore();

  const cards = [
    {
      label: 'Total',
      value: stats.total,
      icon: <UserPlus className="w-5 h-5" />,
      color: 'bg-gray-100 text-gray-600',
    },
    {
      label: 'New',
      value: stats.new_count,
      icon: <Clock className="w-5 h-5" />,
      color: 'bg-blue-100 text-blue-600',
    },
    {
      label: 'Reviewing',
      value: stats.reviewing_count,
      icon: <Eye className="w-5 h-5" />,
      color: 'bg-orange-100 text-orange-600',
    },
    {
      label: 'Interview',
      value: stats.interview_count,
      icon: <Video className="w-5 h-5" />,
      color: 'bg-purple-100 text-purple-600',
    },
    {
      label: 'Hired',
      value: stats.hired_count,
      icon: <CheckCircle className="w-5 h-5" />,
      color: 'bg-green-100 text-green-600',
    },
    {
      label: 'Rejected',
      value: stats.rejected_count,
      icon: <XCircle className="w-5 h-5" />,
      color: 'bg-red-100 text-red-600',
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 p-6">
      {cards.map((card) => (
        <div
          key={card.label}
          className="bg-white rounded-lg border border-gray-200 p-4"
        >
          <div className="flex items-center gap-2 mb-2">
            <div className={`p-2 rounded-lg ${card.color}`}>
              {card.icon}
            </div>
          </div>
          <p className="text-2xl font-bold text-gray-900">{card.value}</p>
          <p className="text-sm text-gray-500">{card.label}</p>
        </div>
      ))}
    </div>
  );
}
