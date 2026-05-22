import { LedgerEvent } from './types';

type Props = {
  auditEvents: LedgerEvent[];
};

export function AuditLog({ auditEvents }: Props) {
  return (
    <div className="rounded-3xl border border-white/10 bg-slate-950/80 p-6">
      <h3 className="text-xl font-semibold text-white">Audit event log</h3>
      <div className="mt-5 space-y-3 max-h-[28rem] overflow-y-auto pr-2">
        {auditEvents.length > 0 ? (
          auditEvents.map((event) => (
            <div key={event.id} className="rounded-3xl border border-white/10 bg-slate-900/80 p-4">
              <p className="text-sm text-slate-400">{new Date(event.timestamp).toLocaleString()}</p>
              <p className="mt-2 text-sm text-white">{event.message}</p>
            </div>
          ))
        ) : (
          <p className="text-slate-400">Actions will appear here as you create, tag, or sync transactions.</p>
        )}
      </div>
    </div>
  );
}
