
import { useEffect, useState } from 'react';
import { UserPlus, Trash2, Users, Loader2 } from 'lucide-react';
import api from '../api/axios';

interface SharedUser {
  id: number;
  permission: 'viewer' | 'editor';
  user: {
    id: number;
    name: string;
    email: string;
  };
}

interface Props {
  documentId: number;
}

export default function DocumentSharing({ documentId }: Props) {
  const [shares, setShares] = useState<SharedUser[]>([]);
  const [email, setEmail] = useState('');
  const [permission, setPermission] = useState<'viewer' | 'editor'>('viewer');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadShares = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await api.get(`/documents/${documentId}/shares`);
      const data = response.data.shares ?? response.data.data ?? response.data;
      setShares(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to load shared users.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadShares();
  }, [documentId]);

  const shareDocument = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!email.trim()) {
      setError('Please enter an email address.');
      return;
    }

    setSubmitting(true);
    setError('');
    setMessage('');

    try {
      await api.post(`/documents/${documentId}/shares`, {
        email: email.trim(),
        permission,
      });

      setEmail('');
      setMessage('Document shared successfully.');
      await loadShares();
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to share document. Check the email address.'
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updatePermission = async (
    shareId: number,
    newPermission: 'viewer' | 'editor'
  ) => {
    setError('');
    setMessage('');

    try {
      await api.put(`/documents/${documentId}/shares/${shareId}`, {
        permission: newPermission,
      });

      setMessage('Permission updated successfully.');
      await loadShares();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to update permission.');
    }
  };

  const removeShare = async (shareId: number) => {
    if (!window.confirm('Remove this user’s access to the document?')) {
      return;
    }

    setError('');
    setMessage('');

    try {
      await api.delete(`/documents/${documentId}/shares/${shareId}`);
      setMessage('Access removed successfully.');
      await loadShares();
    } catch (err: any) {
      setError(err.response?.data?.message || 'Unable to remove access.');
    }
  };

  return (
    <section className="mb-6 rounded-lg border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center gap-2">
        <Users size={20} />
        <h2 className="text-lg font-semibold">Share document</h2>
      </div>

      <form
        onSubmit={shareDocument}
        className="flex flex-col gap-3 sm:flex-row"
      >
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Enter user's email address"
          className="min-w-0 flex-1 rounded-lg border px-3 py-2"
        />

        <select
          value={permission}
          onChange={(e) =>
            setPermission(e.target.value as 'viewer' | 'editor')
          }
          className="rounded-lg border px-3 py-2"
        >
          <option value="viewer">Viewer</option>
          <option value="editor">Editor</option>
        </select>

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
        >
          {submitting ? (
            <Loader2 size={16} className="animate-spin" />
          ) : (
            <UserPlus size={16} />
          )}
          Share
        </button>
      </form>

      {message && (
        <p className="mt-3 text-sm text-green-700">{message}</p>
      )}

      {error && (
        <p className="mt-3 text-sm text-red-600">{error}</p>
      )}

      <div className="mt-6">
        <h3 className="mb-3 font-medium">People with access</h3>

        {loading ? (
          <p className="text-sm text-slate-500">Loading users...</p>
        ) : shares.length === 0 ? (
          <p className="text-sm text-slate-500">
            This document has not been shared yet.
          </p>
        ) : (
          <div className="divide-y">
            {shares.map((share) => (
              <div
                key={share.id}
                className="flex flex-wrap items-center justify-between gap-3 py-3"
              >
                <div>
                  <p className="font-medium">
                    {share.user?.name || 'Shared user'}
                  </p>
                  <p className="text-sm text-slate-500">
                    {share.user?.email || 'Email unavailable'}
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={share.permission}
                    onChange={(e) =>
                      updatePermission(
                        share.id,
                        e.target.value as 'viewer' | 'editor'
                      )
                    }
                    className="rounded border px-2 py-2 text-sm"
                  >
                    <option value="viewer">Viewer</option>
                    <option value="editor">Editor</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => removeShare(share.id)}
                    title="Remove access"
                    className="rounded p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
