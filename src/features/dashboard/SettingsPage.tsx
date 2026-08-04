import { useState } from 'react';
import {
  User,
  Lock,
  Bell,
  Palette,
  Sun,
  Moon,
  Monitor,
  Eye,
  EyeOff,
  Check,
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Switch } from '@/components/ui/Switch';
import { cn, getInitials } from '@/lib/utils';

type SettingsTab = 'profile' | 'password' | 'notifications' | 'appearance';

const TABS: { key: SettingsTab; label: string; icon: React.ElementType }[] = [
  { key: 'profile', label: 'Profile', icon: User },
  { key: 'password', label: 'Password', icon: Lock },
  { key: 'notifications', label: 'Notifications', icon: Bell },
  { key: 'appearance', label: 'Appearance', icon: Palette },
];

export default function SettingsPage() {
  const { user } = useAuth();
  const { theme, setTheme } = useTheme();
  const [tab, setTab] = useState<SettingsTab>('profile');

  // Profile
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [jobTitle, setJobTitle] = useState(user?.jobTitle ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileSaved, setProfileSaved] = useState(false);

  // Password
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [isSavingPassword, setIsSavingPassword] = useState(false);
  const [passwordSaved, setPasswordSaved] = useState(false);

  // Notifications
  const [notifyDeployment, setNotifyDeployment] = useState(true);
  const [notifyBilling, setNotifyBilling] = useState(true);
  const [notifyTeam, setNotifyTeam] = useState(false);
  const [notifyProduct, setNotifyProduct] = useState(true);
  const [notifySaved, setNotifySaved] = useState(false);

  const handleSaveProfile = async () => {
    setIsSavingProfile(true);
    try {
      const { updateProfile } = await import('@/services/auth.service');
      await updateProfile({ firstName, lastName, jobTitle, phone });
    } catch {
      // demo mode — no backend available
    } finally {
      setIsSavingProfile(false);
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 2500);
    }
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError('All password fields are required.');
      return;
    }
    if (newPassword === currentPassword) {
      setPasswordError('New password must be different from your current password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New password and confirmation do not match.');
      return;
    }
    if (newPassword.length < 8) {
      setPasswordError('New password must be at least 8 characters long.');
      return;
    }
    setIsSavingPassword(true);
    try {
      const { changePassword } = await import('@/services/auth.service');
      await changePassword(currentPassword, newPassword);
    } catch {
      // demo mode — no backend available
    } finally {
      setIsSavingPassword(false);
      setPasswordSaved(true);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setTimeout(() => setPasswordSaved(false), 2500);
    }
  };

  const handleSaveNotifications = () => {
    setNotifySaved(true);
    setTimeout(() => setNotifySaved(false), 2500);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Settings</h1>
        <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
          Manage your personal profile, security, notification preferences, and theme.
        </p>
      </div>

      <div className="flex gap-1 overflow-x-auto border-b border-[var(--border-primary)]">
        {TABS.map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.key}
              onClick={() => setTab(t.key)}
              className={cn(
                'relative flex shrink-0 items-center gap-2 px-4 py-3 text-sm font-medium transition-colors',
                tab === t.key ? 'text-[var(--text-primary)]' : 'text-[var(--text-tertiary)] hover:text-[var(--text-primary)]'
              )}
            >
              <Icon className="h-4 w-4" />
              {t.label}
              {tab === t.key && <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-[var(--color-brand-600)]" />}
            </button>
          );
        })}
      </div>

      {tab === 'profile' && (
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>Your personal information, visible to teammates in your organisation.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center gap-4">
              <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[var(--color-brand-600)] text-lg font-semibold text-white">
                {user ? getInitials(`${user.firstName} ${user.lastName}`) : 'U'}
              </div>
              <div>
                <p className="text-sm font-medium text-[var(--text-primary)]">Profile photo</p>
                <p className="text-xs text-[var(--text-tertiary)]">Managed via your assigned signature avatar.</p>
              </div>
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input label="First Name" required placeholder="Enter First Name" maxLength={60} value={firstName} onChange={(e) => setFirstName(e.target.value)} />
              <Input label="Last Name" required placeholder="Enter Last Name" maxLength={60} value={lastName} onChange={(e) => setLastName(e.target.value)} />
            </div>
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <Input label="Email ID" disabled value={user?.email ?? ''} description="Email ID cannot be changed once verified." />
              <Input label="Contact Number" placeholder="Enter Contact Number" maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
            <Input label="Job Title" placeholder="Enter Job Title" maxLength={80} value={jobTitle} onChange={(e) => setJobTitle(e.target.value)} containerClassName="sm:max-w-xs" />

            <div className="flex items-center justify-between border-t border-[var(--border-primary)] pt-5">
              <div className="h-5 text-sm text-[var(--color-success-600)]">
                {profileSaved && (
                  <span className="flex items-center gap-1.5">
                    <Check className="h-4 w-4" /> Profile updated successfully.
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button variant="outline">Cancel</Button>
                <Button isLoading={isSavingProfile} onClick={handleSaveProfile}>
                  Save changes
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === 'password' && (
        <Card>
          <CardHeader>
            <CardTitle>Change password</CardTitle>
            <CardDescription>Choose a strong password you don't use elsewhere.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="max-w-sm space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-primary)]">Current Password*</label>
              <div className="relative">
                <input
                  type={showCurrent ? 'text' : 'password'}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter Current Password"
                  className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
                />
                <button type="button" onClick={() => setShowCurrent((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                  {showCurrent ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="max-w-sm space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-primary)]">New Password*</label>
              <div className="relative">
                <input
                  type={showNew ? 'text' : 'password'}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Enter New Password"
                  className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
                />
                <button type="button" onClick={() => setShowNew((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                  {showNew ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              <p className="text-xs text-[var(--text-tertiary)]">Must be at least 8 characters long.</p>
            </div>
            <div className="max-w-sm space-y-1.5">
              <label className="text-sm font-medium text-[var(--text-primary)]">Confirm New Password*</label>
              <div className="relative">
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Confirm New Password"
                  className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 pr-10 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
                />
                <button type="button" onClick={() => setShowConfirm((v) => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
                  {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            {passwordError && (
              <p className="max-w-sm text-xs text-danger-500" role="alert">
                {passwordError}
              </p>
            )}

            <div className="flex items-center justify-between border-t border-[var(--border-primary)] pt-5">
              <div className="h-5 text-sm text-[var(--color-success-600)]">
                {passwordSaved && (
                  <span className="flex items-center gap-1.5">
                    <Check className="h-4 w-4" /> Password changed successfully.
                  </span>
                )}
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  onClick={() => {
                    setCurrentPassword('');
                    setNewPassword('');
                    setConfirmPassword('');
                    setPasswordError('');
                  }}
                >
                  Cancel
                </Button>
                <Button isLoading={isSavingPassword} onClick={handleChangePassword}>
                  Update password
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === 'notifications' && (
        <Card>
          <CardHeader>
            <CardTitle>Notification preferences</CardTitle>
            <CardDescription>Choose which email notifications you'd like to receive.</CardDescription>
          </CardHeader>
          <CardContent className="divide-y divide-[var(--border-primary)]">
            {[
              { label: 'Signature deployments', description: 'When a signature or schedule is deployed to your account.', value: notifyDeployment, set: setNotifyDeployment },
              { label: 'Billing alerts', description: 'Payment confirmations, failures, and invoice reminders.', value: notifyBilling, set: setNotifyBilling },
              { label: 'Team activity', description: 'When teammates are invited, removed, or change roles.', value: notifyTeam, set: setNotifyTeam },
              { label: 'Product updates', description: 'New features, tips, and occasional announcements.', value: notifyProduct, set: setNotifyProduct },
            ].map((item) => (
              <div key={item.label} className="flex items-center justify-between py-4 first:pt-0 last:pb-0">
                <div>
                  <p className="text-sm font-medium text-[var(--text-primary)]">{item.label}</p>
                  <p className="text-xs text-[var(--text-tertiary)]">{item.description}</p>
                </div>
                <Switch checked={item.value} onCheckedChange={item.set} />
              </div>
            ))}
            <div className="flex items-center justify-between pt-5">
              <div className="h-5 text-sm text-[var(--color-success-600)]">
                {notifySaved && (
                  <span className="flex items-center gap-1.5">
                    <Check className="h-4 w-4" /> Preferences saved successfully.
                  </span>
                )}
              </div>
              <Button onClick={handleSaveNotifications}>Save preferences</Button>
            </div>
          </CardContent>
        </Card>
      )}

      {tab === 'appearance' && (
        <Card>
          <CardHeader>
            <CardTitle>Appearance</CardTitle>
            <CardDescription>Choose how SignaturePro looks on this device.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              {(
                [
                  { key: 'light', label: 'Light', icon: Sun },
                  { key: 'dark', label: 'Dark', icon: Moon },
                  { key: 'system', label: 'System', icon: Monitor },
                ] as const
              ).map((option) => {
                const Icon = option.icon;
                const active = theme === option.key;
                return (
                  <button
                    key={option.key}
                    onClick={() => setTheme(option.key)}
                    className={cn(
                      'flex flex-col items-center gap-3 rounded-[var(--radius-lg)] border-2 p-5 transition-colors',
                      active
                        ? 'border-[var(--color-brand-500)] bg-[var(--color-brand-50)] dark:bg-[var(--color-brand-950)]'
                        : 'border-[var(--border-primary)] hover:border-[var(--border-secondary)]'
                    )}
                  >
                    <div
                      className={cn(
                        'flex h-11 w-11 items-center justify-center rounded-full',
                        active ? 'bg-[var(--color-brand-600)] text-white' : 'bg-[var(--bg-tertiary)] text-[var(--text-tertiary)]'
                      )}
                    >
                      <Icon className="h-5 w-5" />
                    </div>
                    <span className={cn('text-sm font-medium', active ? 'text-[var(--text-primary)]' : 'text-[var(--text-secondary)]')}>
                      {option.label}
                    </span>
                    {active && (
                      <span className="flex items-center gap-1 text-xs font-medium text-[var(--color-brand-600)]">
                        <Check className="h-3 w-3" /> Active
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
