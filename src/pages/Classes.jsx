import { useCallback, useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../contexts/AuthContext';
import { useToast } from '../contexts/ToastContext';
import RecordModal from '../components/RecordModal';

const SUBTITLE = {
  super_admin: 'All classes across your organization',
  admin: 'All classes across your organization',
  teacher: 'Classes assigned to you',
  student: 'Your class',
  parent: "Your child's class",
};

export default function Classes() {
  const { profile } = useAuth();
  const { toast } = useToast();
  const subtitle = useMemo(() => SUBTITLE[profile?.role] || 'Classes', [profile?.role]);
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [form, setForm] = useState({ grade: '', section: '' });
  const [saving, setSaving] = useState(false);
  const canAdd = profile && (profile.role === 'admin' || profile.role === 'super_admin');

  const load = useCallback(async () => {
    try {
      setRows(await api.get('/api/classes'));
    }
    catch (e) {
      toast(e.message, 'error');
    }
    finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    (async () => {
      try {
        setRows(await api.get('/api/classes'));
      }
      catch (e) {
        toast(e.message, 'error');
      }
      finally {
        setLoading(false);
      }
    })();
  }, [toast]);

  const addClass = async (e) => {
    e.preventDefault();
    const grade = form.grade.trim();
    const section = form.section.trim();
    if (!grade || !section) {
      toast('Grade and section are required', 'error');
      return;
    }
    setSaving(true);
    try {
      await api.post('/api/classes', { grade, section });
      toast('Class added');
      setAddOpen(false);
      setForm({ grade: '', section: '' });
      setLoading(true);
      await load();
    }
    catch (e) {
      toast(e.message, 'error');
    }
    finally {
      setSaving(false);
    }
  };

  return (<div className="p-4 lg:p-6">
    <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
      <div><h2 className="font-display font-extrabold text-xl">Classes</h2><p className="text-sm text-slate-500">{subtitle}</p></div>
      {canAdd && <button type="button" onClick={() => setAddOpen(true)} className="h-10 px-5 rounded-xl bg-[#2563EB] text-white text-sm font-bold flex items-center gap-2"><i className="fa-solid fa-plus"></i> Add Class</button>}
    </div>
    <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {loading && <div className="col-span-full text-center text-slate-400 py-8">Loading...</div>}
      {!loading && rows.length === 0 && <div className="col-span-full text-center text-slate-400 py-8 bg-white rounded-2xl border border-slate-200">No classes yet.</div>}
      {rows.map((c) => (<div key={c.id} className="bg-white rounded-2xl border border-slate-200 p-5">
        <div className="flex items-center justify-between mb-3">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-extrabold flex items-center justify-center">{c.grade}{c.section}</div>
          <span className="px-2.5 py-1 rounded-full bg-blue-50 text-[#2563EB] text-xs font-bold">{c.student_count} students</span>
        </div>
        <div className="font-bold">Class {c.grade}-{c.section}</div>
        <div className="text-xs text-slate-500 mt-1">Teacher: {c.teacher_name || <span className="text-slate-400">Unassigned</span>}</div>
        <div className="mt-4 flex gap-3 text-xs text-slate-500"><span><i className="fa-solid fa-book mr-1"></i>{c.subjects || 'All subjects'}</span></div>
      </div>))}
    </div>
    <RecordModal
      open={addOpen}
      onClose={() => { if (!saving) setAddOpen(false); }}
      title="Add Class"
      footer={<div className="flex justify-end gap-3">
        <button type="button" disabled={saving} onClick={() => setAddOpen(false)} className="h-10 px-5 rounded-xl border border-slate-200 font-semibold text-sm disabled:opacity-60">Cancel</button>
        <button type="submit" form="add-class-form" disabled={saving} className="h-10 px-6 rounded-xl bg-[#2563EB] text-white font-bold text-sm disabled:opacity-70">{saving ? 'Saving...' : 'Save Class'}</button>
      </div>}
    >
      <form id="add-class-form" onSubmit={addClass} className="grid grid-cols-2 gap-4">
        <div>
          <label htmlFor="class-grade" className="text-xs font-bold text-slate-600">Grade <span className="text-red-500">*</span></label>
          <input id="class-grade" required value={form.grade} onChange={e => setForm({ ...form, grade: e.target.value })} placeholder="e.g. 10" className="mt-1.5 w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"/>
        </div>
        <div>
          <label htmlFor="class-section" className="text-xs font-bold text-slate-600">Section <span className="text-red-500">*</span></label>
          <input id="class-section" required value={form.section} onChange={e => setForm({ ...form, section: e.target.value })} placeholder="e.g. A" className="mt-1.5 w-full h-11 px-3 rounded-xl border border-slate-200 text-sm"/>
        </div>
      </form>
    </RecordModal>
  </div>);
}
