import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api.js';
import Spinner from '../../components/Spinner.jsx';
import { useAuth } from '../../auth/AuthContext.jsx';
import { useShopToast } from '../../contexts/ShopToastContext.jsx';

function extractErrorMessage(err) {
  const d = err.response?.data;
  if (typeof d === 'string' && d.trim()) return d;
  if (d?.message) return String(d.message);
  if (d?.title) return String(d.title);
  return err.message || 'Something went wrong.';
}

export default function AdminAccountSettings() {
  const toast = useShopToast();
  const { logout } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [currentEmail, setCurrentEmail] = useState('');
  const [form, setForm] = useState({
    currentPassword: '',
    newEmail: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const { data } = await api.get('/api/admin/account');
        if (!cancelled) {
          const email = data?.email ?? data?.Email ?? '';
          setCurrentEmail(typeof email === 'string' ? email : '');
        }
      } catch (e) {
        if (!cancelled) {
          toast.error(extractErrorMessage(e));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- load once on mount
  }, []);

  function updateField(key, value) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const newEmailTrim = form.newEmail.trim();
    const hasNewEmail =
      newEmailTrim.length > 0 &&
      newEmailTrim.toLowerCase() !== currentEmail.toLowerCase();
    const hasNewPassword = form.newPassword.trim().length > 0;

    if (!hasNewEmail && !hasNewPassword) {
      toast.error('Enter a new email or new password to update.');
      return;
    }

    if (!form.currentPassword) {
      toast.error('Current password is required.');
      return;
    }

    if (hasNewPassword) {
      if (form.newPassword.length < 6) {
        toast.error('New password must be at least 6 characters.');
        return;
      }
      if (form.newPassword !== form.confirmPassword) {
        toast.error('New password and confirm password do not match.');
        return;
      }
    }

    setSaving(true);
    try {
      const payload = {
        currentPassword: form.currentPassword,
        newEmail: hasNewEmail ? newEmailTrim : null,
        newPassword: hasNewPassword ? form.newPassword : null,
        confirmPassword: hasNewPassword ? form.confirmPassword : null,
      };
      const { data } = await api.put('/api/admin/account', payload);
      toast.success(data?.message || 'Account updated successfully.');

      if (data?.mustReLogin ?? data?.MustReLogin) {
        logout();
        navigate('/login', { replace: true });
        return;
      }

      setForm({
        currentPassword: '',
        newEmail: '',
        newPassword: '',
        confirmPassword: '',
      });
      const refreshed = await api.get('/api/admin/account');
      const email = refreshed.data?.email ?? refreshed.data?.Email ?? '';
      setCurrentEmail(typeof email === 'string' ? email : '');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <Spinner />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-primary">Account Settings</h1>
        <p className="text-slate-600">
          Update your admin sign-in email or password. You must enter your current
          password to save changes.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-5 rounded-xl border-2 border-primary/20 bg-white p-6 shadow-sm"
      >
        <div>
          <label
            htmlFor="admin-current-email"
            className="block text-sm font-semibold text-slate-700"
          >
            Current email
          </label>
          <input
            id="admin-current-email"
            type="email"
            readOnly
            value={currentEmail}
            className="mt-1 w-full cursor-not-allowed rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-slate-700"
          />
        </div>

        <div>
          <label
            htmlFor="admin-current-password"
            className="block text-sm font-semibold text-slate-700"
          >
            Current password
          </label>
          <input
            id="admin-current-password"
            type="password"
            autoComplete="current-password"
            required
            value={form.currentPassword}
            onChange={(e) => updateField('currentPassword', e.target.value)}
            className="mt-1 w-full rounded-lg border-2 border-primary/25 px-3 py-2.5 outline-none ring-primary focus:border-primary focus:ring-2"
          />
        </div>

        <div>
          <label
            htmlFor="admin-new-email"
            className="block text-sm font-semibold text-slate-700"
          >
            New email
          </label>
          <input
            id="admin-new-email"
            type="email"
            autoComplete="email"
            value={form.newEmail}
            onChange={(e) => updateField('newEmail', e.target.value)}
            placeholder="Leave blank to keep current email"
            className="mt-1 w-full rounded-lg border-2 border-primary/25 px-3 py-2.5 outline-none ring-primary focus:border-primary focus:ring-2"
          />
        </div>

        <div>
          <label
            htmlFor="admin-new-password"
            className="block text-sm font-semibold text-slate-700"
          >
            New password
          </label>
          <input
            id="admin-new-password"
            type="password"
            autoComplete="new-password"
            value={form.newPassword}
            onChange={(e) => updateField('newPassword', e.target.value)}
            placeholder="Leave blank to keep current password"
            className="mt-1 w-full rounded-lg border-2 border-primary/25 px-3 py-2.5 outline-none ring-primary focus:border-primary focus:ring-2"
          />
        </div>

        <div>
          <label
            htmlFor="admin-confirm-password"
            className="block text-sm font-semibold text-slate-700"
          >
            Confirm new password
          </label>
          <input
            id="admin-confirm-password"
            type="password"
            autoComplete="new-password"
            value={form.confirmPassword}
            onChange={(e) => updateField('confirmPassword', e.target.value)}
            className="mt-1 w-full rounded-lg border-2 border-primary/25 px-3 py-2.5 outline-none ring-primary focus:border-primary focus:ring-2"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="w-full rounded-lg bg-primary py-3 text-sm font-bold text-white shadow transition hover:bg-primary-light disabled:opacity-60"
        >
          {saving ? 'Saving…' : 'Save changes'}
        </button>
      </form>
    </div>
  );
}
