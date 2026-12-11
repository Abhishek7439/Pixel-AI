import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, Trash2, User, Loader2, Image as ImageIcon, Sparkles, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';
import Modal from '../components/Modal';
import { useAuth } from '../hooks/useAuth';
import api from '../services/api';

export default function Profile() {
  const { user, logout, deleteAccount } = useAuth();
  const navigate = useNavigate();

  const [stats, setStats] = useState({ imagesEdited: 0, creditsUsed: 0, memberSince: null });
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [confirmText, setConfirmText] = useState('');
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    api
      .get('/auth/stats')
      .then((res) => {
        if (res.data?.data) setStats(res.data.data);
      })
      .catch(() => {});
  }, []);

  const handleLogout = async () => {
    await logout();
    toast.success('Logged out');
    navigate('/');
  };

  const handleDeleteAccount = async () => {
    if (confirmText !== 'DELETE') return;
    setDeleting(true);
    try {
      await deleteAccount();
      toast.success('Account deleted');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to delete account');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <h1 className="mb-6 font-display text-headline-md font-bold text-on-surface">Profile</h1>

          {/* User Info Card */}
          <div className="mb-8 flex flex-col items-start justify-between gap-6 rounded-xl border border-white/[0.08] bg-surface-container/80 p-6 backdrop-blur-xl sm:flex-row sm:items-center">
            <div className="flex items-center gap-4">
              {user?.avatar ? (
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="h-16 w-16 rounded-full border border-primary/40 object-cover"
                />
              ) : (
                <div className="flex h-16 w-16 items-center justify-center rounded-full border border-outline bg-surface-container-high">
                  <User className="h-7 w-7 text-on-surface-variant" />
                </div>
              )}
              <div>
                <h2 className="font-display text-title-lg font-semibold text-on-surface">{user?.name}</h2>
                <p className="text-body-md text-on-surface-variant">{user?.email}</p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-md border border-outline bg-surface-container-high px-4 py-2 text-label-lg font-semibold text-on-surface hover:border-primary/50"
            >
              <LogOut className="h-4 w-4" />
              <span>Log Out</span>
            </button>
          </div>

          {/* Stats */}
          <div className="mb-10 grid gap-5 sm:grid-cols-3">
            <div className="rounded-lg border border-white/[0.08] bg-surface-container/75 p-5">
              <div className="flex items-center gap-2 text-label-md text-on-surface-variant">
                <ImageIcon className="h-4 w-4 text-gradient-cyan" />
                <span>Images Edited</span>
              </div>
              <p className="mt-2 font-display text-headline-md font-bold text-on-surface">{stats.imagesEdited}</p>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-surface-container/75 p-5">
              <div className="flex items-center gap-2 text-label-md text-on-surface-variant">
                <Sparkles className="h-4 w-4 text-primary" />
                <span>Credits Used</span>
              </div>
              <p className="mt-2 font-display text-headline-md font-bold text-on-surface">{stats.creditsUsed}</p>
            </div>

            <div className="rounded-lg border border-white/[0.08] bg-surface-container/75 p-5">
              <div className="flex items-center gap-2 text-label-md text-on-surface-variant">
                <Calendar className="h-4 w-4 text-accent" />
                <span>Member Since</span>
              </div>
              <p className="mt-2 font-display text-title-lg font-bold text-on-surface">
                {stats.memberSince ? new Date(stats.memberSince).toLocaleDateString() : '—'}
              </p>
            </div>
          </div>

          {/* Danger Zone */}
          <div className="rounded-xl border border-error/30 bg-error/5 p-6">
            <h3 className="font-display text-title-lg font-semibold text-error">Danger Zone</h3>
            <p className="mt-1 text-body-md text-on-surface-variant">
              Permanently delete your account, all uploaded &amp; processed images, and transaction history.
            </p>
            <button
              type="button"
              onClick={() => setDeleteModalOpen(true)}
              className="mt-4 inline-flex items-center gap-2 rounded-md border border-error/40 bg-error/15 px-4 py-2 text-label-lg font-semibold text-error hover:bg-error/25"
            >
              <Trash2 className="h-4 w-4" />
              <span>Delete Account</span>
            </button>
          </div>

      {/* Type-to-confirm Delete Account Modal */}
      <Modal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setConfirmText('');
        }}
        title="Delete Account Permanently"
      >
        <p className="text-body-md text-on-surface-variant">
          This action cannot be undone. Type <span className="font-bold text-white">DELETE</span> below to confirm.
        </p>
        <input
          type="text"
          value={confirmText}
          onChange={(e) => setConfirmText(e.target.value)}
          placeholder="Type DELETE"
          className="mt-4 w-full rounded-sm border border-outline bg-surface-container-low px-3.5 py-2.5 text-body-md text-on-surface focus:border-error focus:outline-none"
        />
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => {
              setDeleteModalOpen(false);
              setConfirmText('');
            }}
            className="rounded-md border border-outline bg-surface-container-high px-4 py-2 text-label-lg text-on-surface"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={confirmText !== 'DELETE' || deleting}
            onClick={handleDeleteAccount}
            className="inline-flex items-center gap-2 rounded-md bg-error px-4 py-2 text-label-lg font-semibold text-white disabled:opacity-50"
          >
            {deleting && <Loader2 className="h-4 w-4 animate-spin" />}
            <span>{deleting ? 'Deleting...' : 'Delete Permanently'}</span>
          </button>
        </div>
      </Modal>
    </>
  );
}
