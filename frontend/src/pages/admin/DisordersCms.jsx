import { useState } from 'react';
import { toast } from 'react-toastify';
import { DataState, PageHeading } from '../../components/common/DataState';
import useApiData from '../../hooks/useApiData';
import axiosInstance from '../../utils/axiosInstance';

const splitLines = (value) =>
  value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

export default function DisordersCms() {
  const state = useApiData('/admin/disorders');
  const [form, setForm] = useState({
    disorder_title: '',
    disorder_description: '',
    symptoms: '',
    preventions: '',
    treatments: '',
    best_advice: '',
  });
  const [editingId, setEditingId] = useState(null);
  const [saving, setSaving] = useState(false);

  const disorders = state.data?.disorders || [];

  const reset = () => {
    setEditingId(null);
    setForm({
      disorder_title: '',
      disorder_description: '',
      symptoms: '',
      preventions: '',
      treatments: '',
      best_advice: '',
    });
  };

  const editItem = (item) => {
    setEditingId(item.disorder_id);
    setForm({
      disorder_title: item.disorder_title || '',
      disorder_description: item.disorder_description || '',
      symptoms: (item.symptoms || []).join('\n'),
      preventions: (item.preventions || []).join('\n'),
      treatments: (item.treatments || []).join('\n'),
      best_advice: item.best_advice || '',
    });
  };

  const submit = async (e) => {
    e.preventDefault();
    if (saving) return;
    setSaving(true);
    const payload = {
      disorder_title: form.disorder_title.trim(),
      disorder_description: form.disorder_description.trim(),
      symptoms: splitLines(form.symptoms),
      preventions: splitLines(form.preventions),
      treatments: splitLines(form.treatments),
      best_advice: form.best_advice.trim(),
    };
    try {
      if (editingId != null) {
        await axiosInstance.patch(`/admin/disorders/${editingId}`, payload);
        toast.success('Condition guide updated.');
      } else {
        await axiosInstance.post('/admin/disorders', payload);
        toast.success('Condition guide added.');
      }
      reset();
      state.retry();
    } catch (err) {
      toast.error(err.userMessage || 'Could not save condition guide.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="space-y-6 pb-10">
      <PageHeading title="Condition guides CMS">
        Create and update educational condition guides published across web and mobile.
      </PageHeading>

      <form
        onSubmit={submit}
        className="bg-white border border-[#DCE2DA] rounded-2xl p-6 shadow-subtle space-y-4"
      >
        <h2 className="text-base font-semibold text-[#131B17]">
          {editingId != null ? `Edit guide #${editingId}` : 'Add new condition guide'}
        </h2>
        <label className="block space-y-1 text-xs font-medium text-[#131B17]">
          Title
          <input
            required
            className="input-field h-10"
            value={form.disorder_title}
            onChange={(e) => setForm({ ...form, disorder_title: e.target.value })}
          />
        </label>
        <label className="block space-y-1 text-xs font-medium text-[#131B17]">
          Description
          <textarea
            required
            rows={3}
            className="input-field resize-none"
            value={form.disorder_description}
            onChange={(e) => setForm({ ...form, disorder_description: e.target.value })}
          />
        </label>
        <div className="grid sm:grid-cols-3 gap-4">
          <label className="block space-y-1 text-xs font-medium text-[#131B17]">
            Symptoms (one per line)
            <textarea
              rows={3}
              className="input-field resize-none"
              value={form.symptoms}
              onChange={(e) => setForm({ ...form, symptoms: e.target.value })}
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-[#131B17]">
            Preventions (one per line)
            <textarea
              rows={3}
              className="input-field resize-none"
              value={form.preventions}
              onChange={(e) => setForm({ ...form, preventions: e.target.value })}
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-[#131B17]">
            Treatments (one per line)
            <textarea
              rows={3}
              className="input-field resize-none"
              value={form.treatments}
              onChange={(e) => setForm({ ...form, treatments: e.target.value })}
            />
          </label>
        </div>
        <label className="block space-y-1 text-xs font-medium text-[#131B17]">
          Key advice
          <input
            required
            className="input-field h-10"
            value={form.best_advice}
            onChange={(e) => setForm({ ...form, best_advice: e.target.value })}
          />
        </label>
        <div className="flex flex-wrap gap-2">
          <button type="submit" disabled={saving} className="btn-forest px-6 py-2">
            {saving ? 'Saving…' : editingId != null ? 'Update guide' : 'Publish guide'}
          </button>
          {editingId != null && (
            <button type="button" onClick={reset} className="btn-secondary px-5 py-2">
              Cancel edit
            </button>
          )}
        </div>
      </form>

      <DataState
        {...state}
        empty={!state.loading && !state.error && !disorders.length}
        emptyMessage="No condition guides created yet."
      >
        <ul className="grid sm:grid-cols-2 gap-4">
          {disorders.map((item) => (
            <li
              key={item.disorder_id}
              className="bg-white border border-[#DCE2DA] rounded-2xl p-5 shadow-subtle space-y-2"
            >
              <h3 className="text-sm font-semibold text-[#131B17]">{item.disorder_title}</h3>
              <p className="text-xs text-[#526058] line-clamp-3">{item.disorder_description}</p>
              <button
                type="button"
                onClick={() => editItem(item)}
                className="text-xs font-semibold text-[#153227] hover:underline"
              >
                Edit guide
              </button>
            </li>
          ))}
        </ul>
      </DataState>
    </section>
  );
}
