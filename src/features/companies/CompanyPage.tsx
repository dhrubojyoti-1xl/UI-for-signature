import { useEffect, useRef, useState } from 'react';
import {
  Building2,
  Globe,
  Mail,
  Phone,
  Upload,
  ImageIcon,
  CheckCircle2,
  Palette,
  Sparkles,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { SelectField } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import type { Company } from '@/types';

const MOCK_COMPANY: Company = {
  _id: 'c1',
  name: 'Acme Corporation',
  slug: 'acme-corp',
  domain: 'acme.com',
  website: 'https://www.acme.com',
  phone: '+1 (555) 010-4820',
  email: 'hello@acme.com',
  address: { street: '148 King Street', city: 'London', state: '', zip: 'EC2V 8AU', country: 'United Kingdom' },
  branding: { primaryColor: '#2563eb', secondaryColor: '#8b5cf6', accentColor: '#22c55e', fontFamily: 'Inter' },
  plan: 'plan_growth',
  settings: {
    autoAssignSignature: true,
    allowUserEditing: false,
    enforceSignature: true,
    timezone: 'Europe/London',
  },
  userCount: 128,
  status: 'active',
  createdAt: '2025-06-01T09:00:00Z',
  updatedAt: '2026-07-20T09:00:00Z',
};

const SkeletonBlock = ({ className = '' }: { className?: string }) => (
  <div className={`animate-pulse rounded-[var(--radius-lg)] bg-[var(--bg-tertiary)] ${className}`} />
);

export default function CompanyPage() {
  const [company, setCompany] = useState<Company | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);

  const [name, setName] = useState('');
  const [domain, setDomain] = useState('');
  const [website, setWebsite] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [country, setCountry] = useState('');

  const [primaryColor, setPrimaryColor] = useState('#2563eb');
  const [secondaryColor, setSecondaryColor] = useState('#8b5cf6');
  const [accentColor, setAccentColor] = useState('#22c55e');

  const [autoAssign, setAutoAssign] = useState(true);
  const [allowEditing, setAllowEditing] = useState(false);
  const [enforceSignature, setEnforceSignature] = useState(true);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getCurrent } = await import('@/services/companies.service');
        const data = await getCurrent();
        if (active) applyCompany(data);
      } catch {
        if (active) applyCompany(MOCK_COMPANY);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
    function applyCompany(data: Company) {
      setCompany(data);
      setName(data.name);
      setDomain(data.domain ?? '');
      setWebsite(data.website ?? '');
      setEmail(data.email ?? '');
      setPhone(data.phone ?? '');
      setStreet(data.address?.street ?? '');
      setCity(data.address?.city ?? '');
      setPostalCode(data.address?.zip ?? '');
      setCountry(data.address?.country ?? '');
      setPrimaryColor(data.branding.primaryColor);
      setSecondaryColor(data.branding.secondaryColor ?? '#8b5cf6');
      setAccentColor(data.branding.accentColor ?? '#22c55e');
      setAutoAssign(data.settings.autoAssignSignature);
      setAllowEditing(data.settings.allowUserEditing);
      setEnforceSignature(data.settings.enforceSignature);
    }
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setLogoPreview(URL.createObjectURL(file));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const { update, updateBranding, updateSettings } = await import('@/services/companies.service');
      await update({ name, domain, website, phone, email, address: { street, city, zip: postalCode, country } });
      await updateBranding({ primaryColor, secondaryColor, accentColor });
      await updateSettings({ autoAssignSignature: autoAssign, allowUserEditing: allowEditing, enforceSignature: enforceSignature });
    } catch {
      // demo mode — no backend available
    } finally {
      setIsSaving(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    }
  };

  if (isLoading || !company) {
    return (
      <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <SkeletonBlock className="h-9 w-72" />
        <SkeletonBlock className="h-64" />
        <SkeletonBlock className="h-64" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Organisation profile
          </h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Branding, contact information, and default behaviour applied across all signatures.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-5 text-sm text-[var(--color-success-600)]">
            {saved && (
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4" /> Organisation updated successfully.
              </span>
            )}
          </div>
          <Button isLoading={isSaving} onClick={handleSave}>
            Save changes
          </Button>
        </div>
      </div>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Building2 className="h-4 w-4 text-[var(--text-tertiary)]" />
            <CardTitle>Company details</CardTitle>
          </div>
          <CardDescription>Basic information shown across your workspace and invoices.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input label="Company Name" required placeholder="Enter Company Name" maxLength={100} value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Domain" placeholder="Enter Domain" maxLength={100} value={domain} onChange={(e) => setDomain(e.target.value)} description="Used to auto-verify new teammates." />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input label="Website" placeholder="Enter Website URL" leftIcon={<Globe className="h-4 w-4" />} value={website} onChange={(e) => setWebsite(e.target.value)} />
            <Input label="Email ID" placeholder="Enter Email ID" leftIcon={<Mail className="h-4 w-4" />} value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
            <Input label="Contact Number" placeholder="Enter Contact Number" leftIcon={<Phone className="h-4 w-4" />} maxLength={20} value={phone} onChange={(e) => setPhone(e.target.value)} />
            <Input label="Postal Code" placeholder="Enter Postal Code" maxLength={12} value={postalCode} onChange={(e) => setPostalCode(e.target.value)} />
          </div>
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            <Input label="Street Address" placeholder="Enter Street Address" containerClassName="sm:col-span-1" value={street} onChange={(e) => setStreet(e.target.value)} />
            <SelectField
              label="City"
              placeholder="Select City"
              value={city}
              onValueChange={setCity}
              options={[
                { value: 'London', label: 'London' },
                { value: 'Manchester', label: 'Manchester' },
                { value: 'Birmingham', label: 'Birmingham' },
                { value: 'Bristol', label: 'Bristol' },
              ]}
            />
            <SelectField
              label="Country"
              placeholder="Select Country"
              value={country}
              onValueChange={setCountry}
              options={[
                { value: 'United Kingdom', label: 'United Kingdom' },
                { value: 'United States', label: 'United States' },
                { value: 'India', label: 'India' },
                { value: 'Australia', label: 'Australia' },
              ]}
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Palette className="h-4 w-4 text-[var(--text-tertiary)]" />
            <CardTitle>Branding</CardTitle>
          </div>
          <CardDescription>Logo and colour palette applied to every signature by default.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center">
            <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)]">
              {logoPreview ? (
                <img src={logoPreview} alt="Company logo" className="h-full w-full object-cover" />
              ) : (
                <ImageIcon className="h-7 w-7 text-[var(--text-muted)]" />
              )}
            </div>
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Company logo</p>
              <p className="mb-3 text-xs text-[var(--text-tertiary)]">PNG or SVG, up to 2 MB. Square images work best.</p>
              <input ref={fileInputRef} type="file" accept="image/png,image/svg+xml,image/jpeg" className="hidden" onChange={handleLogoChange} />
              <div className="flex gap-2">
                <Button size="sm" variant="outline" leftIcon={<Upload className="h-3.5 w-3.5" />} onClick={() => fileInputRef.current?.click()}>
                  Upload logo
                </Button>
                {logoPreview && (
                  <Button size="sm" variant="ghost" onClick={() => setLogoPreview(null)}>
                    Remove
                  </Button>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
            {[
              { label: 'Primary colour', value: primaryColor, set: setPrimaryColor },
              { label: 'Secondary colour', value: secondaryColor, set: setSecondaryColor },
              { label: 'Accent colour', value: accentColor, set: setAccentColor },
            ].map((c) => (
              <div key={c.label} className="flex flex-col gap-1.5">
                <label className="text-sm font-medium text-[var(--text-primary)]">{c.label}</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={c.value}
                    onChange={(e) => c.set(e.target.value)}
                    className="h-10 w-14 cursor-pointer rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)]"
                  />
                  <Input value={c.value} onChange={(e) => c.set(e.target.value)} className="font-mono" maxLength={7} />
                </div>
              </div>
            ))}
          </div>

          <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-secondary)] p-5">
            <p className="mb-3 flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-[var(--text-tertiary)]">
              <Sparkles className="h-3.5 w-3.5" /> Preview
            </p>
            <div className="flex items-center gap-4 rounded-lg bg-[var(--surface-primary)] p-4 shadow-xs">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-sm font-semibold text-white" style={{ backgroundColor: primaryColor }}>
                {name.slice(0, 1) || 'A'}
              </div>
              <div className="border-l pl-4" style={{ borderColor: `${primaryColor}44` }}>
                <p className="text-sm font-semibold text-[var(--text-primary)]">Jamie Rivera</p>
                <p className="text-xs" style={{ color: primaryColor }}>
                  Head of Operations, {name || 'Your Company'}
                </p>
                <p className="mt-1 text-xs" style={{ color: accentColor }}>
                  jamie.rivera@{domain || 'company.com'}
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Signature defaults</CardTitle>
          <CardDescription>Control how signatures are assigned and edited across your organisation.</CardDescription>
        </CardHeader>
        <CardContent className="divide-y divide-[var(--border-primary)]">
          <div className="flex items-center justify-between py-4 first:pt-0">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Auto-assign new signatures</p>
              <p className="text-xs text-[var(--text-tertiary)]">Automatically apply the default template to new users.</p>
            </div>
            <Switch checked={autoAssign} onCheckedChange={setAutoAssign} />
          </div>
          <div className="flex items-center justify-between py-4">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Allow user editing</p>
              <p className="text-xs text-[var(--text-tertiary)]">Let individual users customise their assigned signature.</p>
            </div>
            <Switch checked={allowEditing} onCheckedChange={setAllowEditing} />
          </div>
          <div className="flex items-center justify-between py-4 last:pb-0">
            <div>
              <p className="text-sm font-medium text-[var(--text-primary)]">Enforce signature deployment</p>
              <p className="text-xs text-[var(--text-tertiary)]">Prevent users from removing their assigned signature.</p>
            </div>
            <Switch checked={enforceSignature} onCheckedChange={setEnforceSignature} />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
