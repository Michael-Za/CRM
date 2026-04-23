"use client";

import React, { useState } from 'react';
import { X, Mail, Phone, MapPin, Linkedin, GraduationCap, Briefcase, Globe, FileText, Play, ExternalLink, Save } from 'lucide-react';
import { Application, ApplicationStatus } from '../types';
import { statusConfig } from './StatusBadge';

interface ApplicationDetailProps {
  application: Application | null;
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, notes: string) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
}

export function ApplicationDetail({ application, isOpen, onClose, onUpdate, onDelete }: ApplicationDetailProps) {
  const [internalNotes, setInternalNotes] = useState(application?.internalNotes || '');
  const [saving, setSaving] = useState(false);

  if (!isOpen || !application) return null;

  const handleSave = async () => {
    setSaving(true);
    await onUpdate(application.id, internalNotes);
    setSaving(false);
  };

  const InfoRow = ({ icon, label, value, href }: { icon: React.ReactNode; label: string; value?: string | null; href?: string }) => {
    if (!value) return null;
    return (
      <div className="flex items-start gap-3 py-2">
        <div className="text-gray-400 mt-0.5">{icon}</div>
        <div>
          <p className="text-xs text-gray-500">{label}</p>
          {href ? (
            <a href={href} target="_blank" rel="noopener noreferrer" className="text-sm text-blue-600 hover:underline">
              {value}
            </a>
          ) : (
            <p className="text-sm text-gray-900">{value}</p>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-full max-w-lg bg-white shadow-xl">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{application.fullName}</h2>
              <p className="text-sm text-gray-500">{application.email}</p>
            </div>
            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-lg">
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            {/* Status Badge */}
            <div className="mb-6">
              <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${statusConfig[application.status].bg} ${statusConfig[application.status].text}`}>
                {application.status}
              </span>
            </div>

            {/* Contact Info */}
            <div className="space-y-1 mb-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Contact</h3>
              <InfoRow icon={<Mail className="w-4 h-4" />} label="Email" value={application.email} href={`mailto:${application.email}`} />
              <InfoRow icon={<Phone className="w-4 h-4" />} label="Phone" value={application.phone} href={`tel:${application.phone}`} />
              <InfoRow icon={<MapPin className="w-4 h-4" />} label="City" value={application.city} />
              <InfoRow icon={<Linkedin className="w-4 h-4" />} label="LinkedIn" value={application.linkedin} href={application.linkedin?.startsWith('http') ? application.linkedin : undefined} />
            </div>

            {/* Background */}
            <div className="space-y-1 mb-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Background</h3>
              <InfoRow icon={<GraduationCap className="w-4 h-4" />} label="Education" value={application.education} />
              <InfoRow icon={<Briefcase className="w-4 h-4" />} label="Field" value={application.field} />
              <InfoRow icon={<Globe className="w-4 h-4" />} label="English Level" value={application.englishLevel} />
              <InfoRow icon={<FileText className="w-4 h-4" />} label="Current Status" value={application.currentStatus} />
            </div>

            {/* Experience */}
            {application.experience && (
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Experience</h3>
                <p className="text-sm text-gray-700 whitespace-pre-line">{application.experience}</p>
              </div>
            )}

            {/* Skills */}
            {application.skills && (
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Skills</h3>
                <div className="flex flex-wrap gap-2">
                  {application.skills.split(',').map((skill, idx) => (
                    <span key={idx} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                      {skill.trim()}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {/* Notes */}
            {application.notes && (
              <div className="mb-6">
                <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Cover Message</h3>
                <p className="text-sm text-gray-700 whitespace-pre-line">{application.notes}</p>
              </div>
            )}

            {/* Media */}
            <div className="mb-6">
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Media</h3>
              <div className="flex gap-3">
                {application.has_voice ? (
                  <a
                    href={`/api/hiring/${application.id}/voice`}
                    target="_blank"
                    className="flex items-center gap-2 px-3 py-2 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100"
                  >
                    <Play className="w-4 h-4" />
                    Voice Note
                  </a>
                ) : (
                  <span className="px-3 py-2 text-gray-400 text-sm">No voice note</span>
                )}
                {application.videoUrl ? (
                  <a
                    href={application.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-2 bg-purple-50 text-purple-600 rounded-lg hover:bg-purple-100"
                  >
                    <ExternalLink className="w-4 h-4" />
                    Video
                  </a>
                ) : (
                  <span className="px-3 py-2 text-gray-400 text-sm">No video</span>
                )}
              </div>
            </div>

            {/* Internal Notes */}
            <div>
              <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Internal Notes</h3>
              <textarea
                value={internalNotes}
                onChange={(e) => setInternalNotes(e.target.value)}
                placeholder="Add internal notes..."
                className="w-full px-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-black focus:border-transparent resize-none"
                rows={4}
              />
              <button
                onClick={handleSave}
                disabled={saving}
                className="mt-2 flex items-center gap-2 px-3 py-1.5 text-sm bg-black text-white rounded-lg hover:bg-gray-800 disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save Notes'}
              </button>
            </div>
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              Applied on {new Date(application.createdAt).toLocaleDateString('en-US', {
                year: 'numeric',
                month: 'long',
                day: 'numeric',
              })}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
