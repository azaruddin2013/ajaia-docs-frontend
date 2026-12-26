
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import DocumentSharing from '../components/DocumentSharing';
import DocumentAttachments from '../components/DocumentAttachments';
import {
  ArrowLeft,
  Bold,
  Italic,
  Underline as UnderlineIcon,
  List,
  ListOrdered,
  Heading1,
  Heading2,
  Save,
} from 'lucide-react';
import api from '../api/axios';

interface DocumentData {
  id: number;
  title: string;
  content: string | null;
  permission?: string;
}

export default function DocumentEditor() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [document, setDocument] = useState<DocumentData | null>(null);
  const [title, setTitle] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const isReadOnly = document?.permission === 'viewer';

  const editor = useEditor({
    extensions: [
      StarterKit,
      Underline,
    ],
    content: '',
    editable: !isReadOnly,
    onUpdate: () => {
      setMessage('Unsaved changes');
    },
  });

  useEffect(() => {
    if (!id) return;

    const loadDocument = async () => {
      try {
        const response = await api.get(`/documents/${id}`);
const data = response.data.document ?? response.data;

const documentData = {
  ...data,
  permission: response.data.permission ?? data.permission,
};

setDocument(documentData);
setTitle(documentData.title);

editor?.commands.setContent(documentData.content || '');

      } catch (error) {
        console.error(error);
        setMessage('Unable to load document.');
      } finally {
        setLoading(false);
      }
    };

    if (editor) {
      loadDocument();
    }
  }, [id, editor]);

  useEffect(() => {
    if (editor) {
      editor.setEditable(!isReadOnly);
    }
  }, [editor, isReadOnly]);

  const saveDocument = async () => {
    if (!document || isReadOnly || !editor) return;

    setSaving(true);
    setMessage('');

    try {
      await api.put(`/documents/${document.id}`, {
        title,
        content: editor.getHTML(),
      });

      setMessage('All changes saved successfully.');
    } catch (error) {
      console.error(error);
      setMessage('Unable to save changes.');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="p-8">Loading document...</div>;
  }

  if (!document) {
    return <div className="p-8">Document not found.</div>;
  }

/*  const toolbarButton = (
    label: string,
    action: () => void,
    active = false
  ) => (
    <button
      type="button"
      title={label}
      onClick={action}
      className={`rounded p-2 hover:bg-slate-200 ${
        active ? 'bg-slate-200' : ''
      }`}
    >
      {label}
    </button>
  );*/

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex flex-wrap items-center justify-between gap-3 border-b bg-white px-6 py-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/dashboard')}
            className="rounded p-2 hover:bg-slate-100"
          >
            <ArrowLeft size={20} />
          </button>

          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            disabled={isReadOnly}
            className="w-full max-w-md rounded border px-3 py-2 font-semibold disabled:bg-slate-100"
            placeholder="Document title"
          />
        </div>

        <div className="flex items-center gap-3">
          {isReadOnly && (
            <span className="text-sm text-amber-700">
              View only
            </span>
          )}

          {!isReadOnly && (
            <button
              onClick={saveDocument}
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700 disabled:opacity-50"
            >
              <Save size={16} />
              {saving ? 'Saving...' : 'Save'}
            </button>
          )}
        </div>
      </header>

      <main className="mx-auto max-w-5xl px-4 py-8">
      {document.permission === 'owner' && (
  <DocumentSharing documentId={document.id} />
)}  
        <DocumentAttachments
    documentId={document.id}
    canEdit={document.permission !== 'viewer'}
  />
        {editor && !isReadOnly && (
          <div className="mb-3 flex flex-wrap gap-2 rounded-lg border bg-white p-3">
            <button
              onClick={() => editor.chain().focus().toggleBold().run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Bold"
            >
              <Bold size={18} />
            </button>

            <button
              onClick={() => editor.chain().focus().toggleItalic().run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Italic"
            >
              <Italic size={18} />
            </button>

            <button
              onClick={() => editor.chain().focus().toggleUnderline().run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Underline"
            >
              <UnderlineIcon size={18} />
            </button>

            <button
              onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Heading 1"
            >
              <Heading1 size={18} />
            </button>

            <button
              onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Heading 2"
            >
              <Heading2 size={18} />
            </button>

            <button
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Bullet list"
            >
              <List size={18} />
            </button>

            <button
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              className="rounded p-2 hover:bg-slate-100"
              title="Numbered list"
            >
              <ListOrdered size={18} />
            </button>
          </div>
        )}

        <div className="min-h-[600px] rounded-lg border bg-white p-8 shadow-sm">
          <EditorContent editor={editor} />
        </div>

        {message && (
          <p className="mt-3 text-sm text-slate-600">{message}</p>
        )}
      </main>
    </div>
  );
}
