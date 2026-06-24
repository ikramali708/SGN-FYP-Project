import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../api/axios.js';

function pick(obj, camel, pascal) {
  return obj?.[camel] ?? obj?.[pascal];
}

function statusBadge(status) {
  const s = String(status || '').toLowerCase();
  if (s === 'resolved')
    return 'border-emerald-200 bg-emerald-50 text-emerald-900';
  if (s === 'inprogress')
    return 'border-amber-200 bg-amber-50 text-amber-900';
  return 'border-primary/30 bg-white text-primary';
}

export default function NurserySupport() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadTickets = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get('/api/nursery/support');
      setTickets(Array.isArray(data) ? data : []);
    } catch (e) {
      setError(
        e.response?.data?.message || e.message || 'Failed to load tickets.'
      );
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTickets();
  }, [loadTickets]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-primary">Support from admin</h1>
        <p className="text-slate-600">
          Messages opened by the platform admin for your nursery appear here.
          Open a ticket to read the full thread and reply.
        </p>
      </div>
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-red-700">
          {error}
        </div>
      )}
      {loading ? (
        <p className="text-slate-600">Loading…</p>
      ) : !tickets.length ? (
        <p className="text-slate-600">You have no admin messages yet.</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-primary/20 bg-white shadow-sm">
          {tickets.map((t) => {
            const id = pick(t, 'id', 'Id');
            const subj = pick(t, 'subject', 'Subject');
            const st = pick(t, 'status', 'Status');
            const created = pick(t, 'createdAt', 'CreatedAt');
            return (
              <li key={id} className="px-4 py-4">
                <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <Link
                      to={`/nursery/support/${id}`}
                      className="font-semibold text-primary hover:underline"
                    >
                      {subj}
                    </Link>
                    <p className="text-xs text-slate-500">
                      {created ? new Date(created).toLocaleString() : '—'}
                    </p>
                  </div>
                  <span
                    className={`inline-flex w-fit rounded-full border px-3 py-1 text-xs font-semibold ${statusBadge(st)}`}
                  >
                    {st}
                  </span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
