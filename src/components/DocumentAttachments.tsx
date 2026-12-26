
import { useEffect, useState } from 'react';
import { FileText, Upload, Download, Trash2 } from 'lucide-react';
import api from '../api/axios';

interface Attachment {
  id: number;
  original_name: string;
  mime_type: string;
  file_size: number;
  created_at: string;
}

interface Props {
  documentId: number;
  canEdit: boolean;
}

export default function DocumentAttachments({
  documentId,
  canEdit,
}: Props) {
  const [files, setFiles] = useState<Attachment[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const loadFiles = async () => {
    try {
      const response = await api.get(
        `/documents/${documentId}/attachments`
      );

      const data =
        response.data.attachments ??
        response.data.data ??
        response.data;

      setFiles(Array.isArray(data) ? data : []);
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Unable to load attachments.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFiles();
  }, [documentId]);

  const uploadFile = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setError('');
    setMessage('');

    try {
      await api.post(
        `/documents/${documentId}/attachments`,
        formData
      );

      setMessage('File uploaded successfully.');
      await loadFiles();
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'File upload failed.'
      );
    } finally {
      setUploading(false);
      event.target.value = '';
    }
  };

  const downloadFile = async (attachment: Attachment) => {
    try {
      const response = await api.get(
        `/documents/${documentId}/attachments/${attachment.id}/download`,
        { responseType: 'blob' }
      );

      const url = window.URL.createObjectURL(
        new Blob([response.data])
      );

      const link = document.createElement('a');
      link.href = url;
      link.download = attachment.original_name;
      document.body.appendChild(link);
      link.click();
      link.remove();

      window.URL.revokeObjectURL(url);
    } catch (err) {
      setError('Unable to download file.');
    }
  };

  const deleteFile = async (attachmentId: number) => {
    if (!window.confirm('Delete this attachment?')) return;

    try {
      await api.delete(
        `/documents/${documentId}/attachments/${attachmentId}`
      );

      setMessage('Attachment deleted successfully.');
      await loadFiles();
    } catch (err: any) {
      setError(
        err.response?.data?.message || 'Unable to delete attachment.'
      );
    }
  };

  return (
    <section className="mb-6 rounded-lg border bg-white p-5 shadow-sm">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-lg font-semibold">
          <FileText size={20} />
          Attachments
        </h2>

        {canEdit && (
          <label className="flex cursor-pointer items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700">
            <Upload size={16} />
            {uploading ? 'Uploading...' : 'Upload File'}

            <input
              type="file"
              accept=".txt,.md,text/plain,text/markdown"
              className="hidden"
              disabled={uploading}
              onChange={uploadFile}
            />
          </label>
        )}
      </div>

      {message && (
        <p className="mb-3 text-sm text-green-700">{message}</p>
      )}

      {error && (
        <p className="mb-3 text-sm text-red-600">{error}</p>
      )}

      {loading ? (
        <p className="text-sm text-slate-500">Loading attachments...</p>
      ) : files.length === 0 ? (
        <p className="text-sm text-slate-500">
          No attachments uploaded yet.
        </p>
      ) : (
        <div className="divide-y">
          {files.map((file) => (
            <div
              key={file.id}
              className="flex flex-wrap items-center justify-between gap-3 py-3"
            >
              <div>
                <p className="font-medium">{file.original_name}</p>
                <p className="text-xs text-slate-500">
                  {(file.file_size / 1024).toFixed(1)} KB
                </p>
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => downloadFile(file)}
                  title="Download"
                  className="rounded p-2 text-blue-600 hover:bg-blue-50"
                >
                  <Download size={18} />
                </button>

                {canEdit && (
                  <button
                    onClick={() => deleteFile(file.id)}
                    title="Delete"
                    className="rounded p-2 text-red-600 hover:bg-red-50"
                  >
                    <Trash2 size={18} />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
