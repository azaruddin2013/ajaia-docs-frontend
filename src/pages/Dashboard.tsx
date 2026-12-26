
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, FileText, LogOut, Loader2 } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import type { DocumentItem } from '../types';

export default function Dashboard() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [documents, setDocuments] = useState<DocumentItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showCreate, setShowCreate] = useState(false);
  const [title, setTitle] = useState('');
  const [creating, setCreating] = useState(false);

  const fetchDocuments = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/documents');

      const data =
        response.data.documents ??
        response.data.data ??
        response.data;

      setDocuments(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to load documents.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  const handleCreateDocument = async (
    e: React.FormEvent<HTMLFormElement>
  ) => {
    e.preventDefault();

    if (!title.trim()) return;

    try {
      setCreating(true);

      const response = await api.post('/documents', {
        title: title.trim(),
        content: '',
      });

      setShowCreate(false);
      setTitle('');

      await fetchDocuments();

      const documentId = response.data.document.id;
      navigate(`/documents/${documentId}`);
    } catch (err: any) {
      setError(
        err.response?.data?.message ||
        'Unable to create document.'
      );
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const ownedDocuments = documents.filter(
    (doc) => doc.access_type === 'owned' || doc.user_id === user?.id
  );

  const sharedDocuments = documents.filter(
    (doc) => doc.access_type === 'shared' || doc.user_id !== user?.id
  );

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b bg-white px-6 py-4">
        <h1 className="text-2xl font-bold text-blue-600">
          Ajaia Docs
        </h1>

        <div className="flex items-center gap-4">
          <span className="text-sm text-gray-600">
            {user?.name}
          </span>

          <button
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-lg border px-3 py-2 text-sm hover:bg-gray-100"
          >
            <LogOut size={16} />
            Logout
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-10">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-3xl font-bold text-gray-800">
              My Documents
            </h2>
            <p className="mt-2 text-gray-500">
              Create, manage and collaborate on documents.
            </p>
          </div>

          <button
            onClick={() => setShowCreate(true)}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-medium text-white hover:bg-blue-700"
          >
            <Plus size={18} />
            New Document
          </button>
        </div>

        {error && (
          <div className="mb-5 rounded-lg bg-red-50 p-4 text-red-600">
            {error}
          </div>
        )}

        {loading ? (
          <div className="flex justify-center py-16">
            <Loader2 className="animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            <DocumentSection
              title="My Documents"
              documents={ownedDocuments}
              emptyMessage="You haven't created any documents yet."
              onOpen={(id) => navigate(`/documents/${id}`)}
            />

            <DocumentSection
              title="Shared with Me"
              documents={sharedDocuments}
              emptyMessage="No documents have been shared with you."
              onOpen={(id) => navigate(`/documents/${id}`)}
            />
          </>
        )}
      </main>

      {showCreate && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-4">
          <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
            <h3 className="mb-5 text-xl font-semibold">
              Create New Document
            </h3>

            <form onSubmit={handleCreateDocument}>
              <label className="mb-2 block text-sm font-medium">
                Document title
              </label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter document title"
                required
                maxLength={255}
                className="mb-5 w-full rounded-lg border px-4 py-3 outline-none focus:border-blue-500"
              />

              <div className="flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowCreate(false)}
                  className="rounded-lg border px-4 py-2"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-lg bg-blue-600 px-5 py-2 text-white disabled:opacity-60"
                >
                  {creating ? 'Creating...' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function DocumentSection({
  title,
  documents,
  emptyMessage,
  onOpen,
}: {
  title: string;
  documents: DocumentItem[];
  emptyMessage: string;
  onOpen: (id: number) => void;
}) {
  return (
    <section className="mb-10">
      <h3 className="mb-4 text-xl font-semibold text-gray-800">
        {title}
      </h3>

      {documents.length === 0 ? (
        <div className="rounded-xl border border-dashed bg-white p-8 text-center text-gray-500">
          {emptyMessage}
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {documents.map((doc) => (
            <button
              key={doc.id}
              onClick={() => onOpen(doc.id)}
              className="rounded-xl border bg-white p-5 text-left shadow-sm transition hover:border-blue-400 hover:shadow-md"
            >
              <div className="mb-4 flex items-center justify-between">
                <FileText className="text-blue-600" size={28} />

                <span className="rounded-full bg-blue-50 px-3 py-1 text-xs text-blue-700">
                  {doc.permission ?? 'owner'}
                </span>
              </div>

              <h4 className="truncate font-semibold text-gray-800">
                {doc.title}
              </h4>

              <p className="mt-2 text-xs text-gray-400">
                Updated: {new Date(doc.updated_at).toLocaleDateString()}
              </p>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
