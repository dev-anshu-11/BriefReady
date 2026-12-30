import { useEffect, useState } from 'react';
import { BookOpen, Check, Lock, Trash2 } from 'lucide-react';
import type { MemoryItemRecord } from '../../types/domain';
import { briefApi } from '../../services/briefApi';
import { ModuleGuidance } from './ui';

export function MemoryView({
  activeProjectId,
  onToast,
}: {
  activeProjectId?: string;
  onToast: (msg: string, tone?: 'confirmed' | 'unclear' | 'destructive' | 'primary') => void;
}) {
  const [orgMemory, setOrgMemory] = useState<MemoryItemRecord[]>([]);
  const [projMemory, setProjMemory] = useState<MemoryItemRecord[]>([]);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [scope, setScope] = useState<'project' | 'organization'>('project');
  const [redactionChecked, setRedactionChecked] = useState(false);

  const load = async () => {
    const res = await briefApi.getMemory(activeProjectId);
    setOrgMemory(res.organizationMemory);
    setProjMemory(res.projectMemory);
  };

  useEffect(() => {
    load().catch(() => {});
  }, [activeProjectId]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    await briefApi.addMemory({
      scope,
      projectId: scope === 'project' ? activeProjectId : undefined,
      title: title.trim(),
      content: content.trim(),
      category: scope === 'organization' ? 'lesson' : 'project_fact',
      redactionChecked: scope === 'organization' ? redactionChecked : false,
    });
    setTitle('');
    setContent('');
    setRedactionChecked(false);
    await load();
    onToast(
      scope === 'organization'
        ? 'Proposed to Organization Memory (awaiting admin approval).'
        : 'Added to private Project Memory.',
      'confirmed'
    );
  };

  const handleApprove = async (id: string) => {
    await briefApi.approveMemory(id);
    await load();
    onToast('Approved for Organization Memory.', 'confirmed');
  };

  const handleDelete = async (id: string) => {
    await briefApi.deleteMemory(id);
    await load();
    onToast('Memory entry removed.', 'primary');
  };

  return (
    <div className="space-y-6">
      <ModuleGuidance
        title="Memory & Knowledge Governance"
        what="Keeps private project facts strictly separated from approved organization-wide standards and lessons."
        why="Nothing from a private client project enters shared organization memory automatically — redaction and human approval are required."
        next="Review existing entries or propose a reusable lesson below."
      />

      <form onSubmit={handleAdd} className="rounded-xl border border-outline bg-surface p-5 space-y-3">
        <h2 className="font-headline text-[15px] font-semibold text-on-surface">Add memory entry</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Title (e.g., Refund Policy Pattern)"
            className="sm:col-span-2 h-9 rounded-lg border border-outline bg-background px-3 text-[13px] text-on-surface"
          />
          <select
            value={scope}
            onChange={(e) => setScope(e.target.value as 'project' | 'organization')}
            className="h-9 rounded-lg border border-outline bg-background px-2 text-[13px] text-on-surface"
          >
            <option value="project">Project-private memory</option>
            <option value="organization">Organization shared (needs approval)</option>
          </select>
        </div>
        <textarea
          rows={2}
          required
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Concise knowledge note or lesson learned..."
          className="w-full rounded-lg border border-outline bg-background p-2.5 text-[13px] text-on-surface"
        />
        {scope === 'organization' && (
          <label className="flex items-center gap-2 text-[12px] text-on-surface-secondary">
            <input type="checkbox" checked={redactionChecked} onChange={(e) => setRedactionChecked(e.target.checked)} />
            <span>I confirmed no private client-identifying details remain in this shared entry.</span>
          </label>
        )}
        <button type="submit" className="h-9 rounded-lg bg-primary px-4 text-[13px] font-medium text-on-primary">
          Save memory entry
        </button>
      </form>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface flex items-center gap-2">
            <Lock className="w-4 h-4 text-primary" />
            Private Project Memory ({projMemory.length})
          </h2>
          {projMemory.length === 0 ? (
            <p className="text-[13px] text-on-surface-muted">Select a project or add a private project note above.</p>
          ) : (
            projMemory.map((m) => (
              <div key={m.id} className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-1 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-on-surface">{m.title}</span>
                  <button type="button" onClick={() => handleDelete(m.id)} aria-label="Delete memory" className="text-on-surface-muted hover:text-destructive">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-on-surface-secondary">{m.content}</p>
              </div>
            ))
          )}
        </section>

        <section className="rounded-xl border border-outline bg-surface p-5 space-y-3">
          <h2 className="font-headline text-[16px] font-semibold text-on-surface flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-confirmed" />
            Organization Shared Memory ({orgMemory.length})
          </h2>
          {orgMemory.length === 0 ? (
            <p className="text-[13px] text-on-surface-muted">No shared knowledge entries yet.</p>
          ) : (
            orgMemory.map((m) => (
              <div key={m.id} className="rounded-lg border border-outline bg-surface-subtle p-3 space-y-1.5 text-[13px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-on-surface">{m.title}</span>
                  <span className={`rounded px-2 py-0.5 text-[11px] font-medium capitalize ${
                    m.status === 'approved' ? 'bg-confirmed-container text-on-confirmed-container' : 'bg-unclear-container text-on-unclear-container'
                  }`}>
                    {m.status}
                  </span>
                </div>
                <p className="text-on-surface-secondary">{m.content}</p>
                {m.status === 'proposed' && (
                  <button type="button" onClick={() => handleApprove(m.id)} className="inline-flex items-center gap-1 rounded bg-confirmed px-2.5 py-1 text-[12px] font-medium text-white">
                    <Check className="w-3 h-3" /> Approve for Org Reuse
                  </button>
                )}
              </div>
            ))
          )}
        </section>
      </div>
    </div>
  );
}
