import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';
import { useSession } from '../../utils/session';

function PatientNotes() {
  const state = useApiData('/notes/shared');
  const notes = state.data?.notes || [];
  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Shared therapist notes">
        Session summaries and takeaways your counsellor chose to share with you.
      </PageHeading>
      <DataState
        {...state}
        empty={!state.loading && !state.error && !notes.length}
        emptyMessage="No therapist notes have been shared with you yet."
      >
        <div className="space-y-4">
          {notes.map((note) => (
            <article
              key={note.id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-base font-semibold text-[#131B17]">{note.title}</h2>
                <span className="text-xs text-[#526058] tabular-nums">
                  {note.created_at ? new Date(note.created_at).toLocaleDateString() : ''}
                </span>
              </div>
              {note.counsellor_name && (
                <p className="text-xs font-medium text-[#1A4232]">{note.counsellor_name}</p>
              )}
              <p className="text-sm text-[#131B17] whitespace-pre-wrap leading-relaxed">
                {note.content}
              </p>
            </article>
          ))}
        </div>
      </DataState>
    </section>
  );
}

function CounsellorNotes() {
  const state = useApiData('/notes/counsellor');
  const [userId, setUserId] = useState('');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [isShared, setIsShared] = useState(true);
  const [saving, setSaving] = useState(false);

  const notes = state.data?.notes || [];

  const createNote = async (e) => {
    e.preventDefault();
    if (saving || !userId.trim() || !title.trim() || !content.trim()) return;
    setSaving(true);
    try {
      await axiosInstance.post('/notes', {
        user_id: userId.trim(),
        title: title.trim(),
        content: content.trim(),
        is_shared: isShared,
      });
      setTitle('');
      setContent('');
      toast.success('Session note saved.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not save session note.');
    } finally {
      setSaving(false);
    }
  };

  const toggleShare = async (note) => {
    try {
      await axiosInstance.patch(`/notes/${encodeURIComponent(note.id)}`, {
        is_shared: !note.is_shared,
      });
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not update note visibility.');
    }
  };

  const remove = async (id) => {
    try {
      await axiosInstance.delete(`/notes/${encodeURIComponent(id)}`);
      toast.success('Note deleted.');
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not delete note.');
    }
  };

  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Session notes">
        Write private drafts or share clear session takeaways directly with patients in your
        appointment history.
      </PageHeading>

      <form
        onSubmit={createNote}
        className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <div className="grid sm:grid-cols-2 gap-4">
          <label className="space-y-1 text-xs font-medium text-[#131B17]">
            Patient User ID
            <input
              required
              className="input-field h-10"
              placeholder="NUSER-…"
              value={userId}
              onChange={(e) => setUserId(e.target.value)}
            />
          </label>
          <label className="space-y-1 text-xs font-medium text-[#131B17]">
            Note title
            <input
              required
              maxLength={200}
              className="input-field h-10"
              placeholder="e.g. Session summary & grounding steps"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
            />
          </label>
        </div>
        <label className="block space-y-1 text-xs font-medium text-[#131B17]">
          Content
          <textarea
            required
            rows={4}
            className="input-field resize-none"
            placeholder="Write key points, homework, or private draft notes…"
            value={content}
            onChange={(e) => setContent(e.target.value)}
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-[#131B17]">
          <input
            type="checkbox"
            checked={isShared}
            onChange={(e) => setIsShared(e.target.checked)}
          />
          Share with patient
        </label>
        <button type="submit" disabled={saving} className="btn-forest px-6 py-2.5">
          {saving ? 'Saving…' : 'Save note'}
        </button>
      </form>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !notes.length}
        emptyMessage="No session notes created yet."
      >
        <div className="space-y-3">
          {notes.map((note) => (
            <article
              key={note.id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-semibold text-[#131B17]">{note.title}</h2>
                  <p className="text-xs text-[#526058] font-mono">{note.user_id}</p>
                </div>
                <span className="pill-badge pill-badge-sage">
                  {note.is_shared ? 'Shared' : 'Private draft'}
                </span>
              </div>
              <p className="text-sm text-[#131B17] whitespace-pre-wrap">{note.content}</p>
              <div className="flex items-center gap-4 pt-2 border-t border-[#E9EDE7] text-xs font-medium">
                <button
                  type="button"
                  onClick={() => toggleShare(note)}
                  className="text-[#153227] hover:underline"
                >
                  {note.is_shared ? 'Make private' : 'Share with patient'}
                </button>
                <button
                  type="button"
                  onClick={() => remove(note.id)}
                  className="text-[#8A2424] hover:underline"
                >
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      </DataState>
    </section>
  );
}

export default function TherapistNotes() {
  const userType = useSession()?.userType;
  return userType === 'counsellor' ? <CounsellorNotes /> : <PatientNotes />;
}
