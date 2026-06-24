import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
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

function isAdminBubble(role) {
  return String(role || '').toLowerCase() === 'admin';
}

export default function NurserySupportDetail() {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reply, setReply] = useState('');
  const [sending, setSending] = useState(false);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError('');
    try {
      const { data } = await api.get(`/api/nursery/support/${id}`);
      setTicket(data);
    } catch (e) {
      setError(
        e.response?.data?.message || e.message || 'Failed to load ticket.'
      );
      setTicket(null);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
  }, [load]);

  const thread = useMemo(() => {
    if (!ticket) return [];
    const initialMessage = pick(ticket, 'message', 'Message');
    const createdAt = pick(ticket, 'createdAt', 'CreatedAt');
    const replies = Array.isArray(ticket.replies)
      ? ticket.replies
      : Array.isArray(ticket.Replies)
        ? ticket.Replies
        : [];
    return [
      {
        id: 'initial',
        role: 'Admin',
        message: initialMessage,
        createdAt,
        label: 'Admin (initial)',
      },
      ...replies.map((r) => ({
        id: pick(r, 'id', 'Id'),
        role: pick(r, 'senderRole', 'SenderRole'),
        message: pick(r, 'message', 'Message'),
        createdAt: pick(r, 'createdAt', 'CreatedAt'),
        label: pick(r, 'senderRole', 'SenderRole'),
      })),
    ];
  }, [ticket]);

  async function sendReply(e) {
    e.preventDefault();
    if (!reply.trim()) return;
    setSending(true);
    try {
      const { data } = await api.post(`/api/nursery/support/${id}/reply`, {
        message: reply.trim(),
      });
      setTicket(data);
      setReply('');
    } catch (err) {
      const msg =
        err.response?.data?.message ||
        err.message ||
        'Could not send reply.';
      alert(String(msg));
    } finally {
      setSending(false);
    }
  }

  if (loading) {
    return (
      <div className="space-y-4">
        <Link
          to="/nursery/support"
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Back to support
        </Link>
        <p className="text-slate-600">Loading ticket…</p>
      </div>
    );
  }

  if (error || !ticket) {
    return (
      <div className="space-y-4">
        <Link
          to="/nursery/support"
          className="text-sm font-semibold text-primary hover:underline"
        >
          ← Back to support
        </Link>
        <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-800">
          {error || 'Ticket not found.'}
        </div>
      </div>
    );
  }

  const subject = pick(ticket, 'subject', 'Subject');
  const status = pick(ticket, 'status', 'Status');

  return (
    <div className="space-y-6">
      <Link
        to="/nursery/support"
        className="text-sm font-semibold text-primary hover:underline"
      >
        ← Back to support
      </Link>
      <div>
        <h1 className="text-2xl font-bold text-primary">{subject}</h1>
        <p className="mt-1 text-sm text-slate-600">
          <span
            className={`inline-flex rounded-full border px-2 py-0.5 text-xs font-semibold ${statusBadge(status)}`}
          >
            {status}
          </span>
        </p>
      </div>

      <div className="space-y-3 rounded-lg border border-primary/20 bg-white p-5 shadow-sm">
        <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
          Thread
        </h2>
        <div className="flex max-h-[min(50vh,480px)] flex-col gap-3 overflow-y-auto pr-1">
          {thread.map((m) => {
            const adminSide = isAdminBubble(m.role);
            return (
              <div
                key={m.id}
                className={`flex ${adminSide ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={[
                    'max-w-[88%] rounded-2xl border px-4 py-3 text-sm shadow-sm sm:max-w-[75%]',
                    adminSide
                      ? 'border-primary/30 bg-primary text-white'
                      : 'border-slate-200 bg-slate-50 text-slate-900',
                  ].join(' ')}
                >
                  <p
                    className={`text-xs font-semibold ${adminSide ? 'text-secondary' : 'text-slate-500'}`}
                  >
                    {m.label}
                    {m.createdAt
                      ? ` · ${new Date(m.createdAt).toLocaleString()}`
                      : ''}
                  </p>
                  <p className="mt-1 whitespace-pre-wrap">{m.message}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <form
        className="rounded-lg border border-primary/20 bg-white p-5 shadow-sm"
        onSubmit={sendReply}
      >
        <label className="text-sm font-medium text-slate-700">Your reply</label>
        <textarea
          className="mt-1 min-h-[100px] w-full rounded border border-primary/30 px-3 py-2 text-sm text-slate-900 outline-none focus:ring-2 focus:ring-primary/40"
          value={reply}
          onChange={(e) => setReply(e.target.value)}
          maxLength={4000}
          required
        />
        <button
          type="submit"
          disabled={sending}
          className="mt-3 rounded bg-primary px-4 py-2 text-sm font-semibold text-white hover:bg-primary/90 disabled:opacity-60"
        >
          {sending ? 'Sending…' : 'Send reply'}
        </button>
      </form>
    </div>
  );
}
