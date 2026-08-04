import { useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Save,
  Rocket,
  Copy,
  Monitor,
  Smartphone,
  Sun,
  Moon,
  Eye,
  Type,
  Palette,
  Layout,
  User,
  Building2,
  Phone,
  Globe,
  Image,
  Link2,
  Shield,
  Trash2,
  Plus,
  ChevronDown,
  ChevronRight,
  Check,
  AlertCircle,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { SignatureFields, SignatureStyling, SocialLink } from '@/types';

type PreviewMode = 'desktop' | 'mobile';
type PreviewTheme = 'light' | 'dark';
type EditorTab = 'content' | 'design' | 'layout';

const defaultFields: SignatureFields = {
  firstName: 'Sarah',
  lastName: 'Chen',
  fullName: 'Sarah Chen',
  jobTitle: 'Head of Marketing',
  department: 'Marketing',
  company: 'Acme Corporation',
  email: 'sarah.chen@acme.com',
  phone: '+1 (555) 123-4567',
  mobile: '+1 (555) 987-6543',
  website: 'www.acme.com',
  address: '123 Business Ave, San Francisco, CA 94105',
  disclaimer: 'This email and any attachments are confidential.',
  socialLinks: [
    { platform: 'linkedin', url: 'https://linkedin.com/in/sarahchen' },
    { platform: 'twitter', url: 'https://twitter.com/sarahchen' },
  ],
};

const defaultStyling: SignatureStyling = {
  layout: 'horizontal',
  fontFamily: 'Arial, sans-serif',
  fontSize: 13,
  primaryColor: '#2563eb',
  secondaryColor: '#64748b',
  textColor: '#1e293b',
  linkColor: '#2563eb',
  separatorStyle: 'solid',
  separatorColor: '#e2e8f0',
  imageShape: 'circle',
  imageSize: 80,
  spacing: 'normal',
  showIcons: true,
  iconStyle: 'filled',
};

const SocialIcon = ({ platform, className }: { platform: string; className?: string }) => {
  const cls = className || 'h-4 w-4';
  switch (platform) {
    case 'linkedin': return <svg className={cls} viewBox="0 0 24 24" fill="currentColor"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>;
    case 'twitter': return <svg className={cls} viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;
    case 'instagram': return <svg className={cls} viewBox="0 0 24 24" fill="currentColor"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z"/></svg>;
    case 'facebook': return <svg className={cls} viewBox="0 0 24 24" fill="currentColor"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>;
    case 'github': return <svg className={cls} viewBox="0 0 24 24" fill="currentColor"><path d="M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12"/></svg>;
    default: return <Globe className={cls} />;
  }
};

const fontOptions = [
  { label: 'Arial', value: 'Arial, sans-serif' },
  { label: 'Georgia', value: 'Georgia, serif' },
  { label: 'Verdana', value: 'Verdana, sans-serif' },
  { label: 'Trebuchet MS', value: "'Trebuchet MS', sans-serif" },
  { label: 'Times New Roman', value: "'Times New Roman', serif" },
  { label: 'Courier New', value: "'Courier New', monospace" },
  { label: 'Tahoma', value: 'Tahoma, sans-serif' },
];

function SignaturePreview({
  fields,
  styling,
  previewTheme,
}: {
  fields: SignatureFields;
  styling: SignatureStyling;
  previewTheme: PreviewTheme;
}) {
  const bgColor = previewTheme === 'dark' ? '#1a1a2e' : '#ffffff';
  const borderColor = previewTheme === 'dark' ? '#333' : styling.separatorColor;

  const spacingMap = { compact: '8px', normal: '12px', relaxed: '16px' };
  const padding = spacingMap[styling.spacing];

  return (
    <div
      style={{
        fontFamily: styling.fontFamily,
        fontSize: `${styling.fontSize}px`,
        color: previewTheme === 'dark' ? '#e2e8f0' : styling.textColor,
        backgroundColor: bgColor,
        padding: '20px',
        borderRadius: '8px',
      }}
    >
      <table cellPadding="0" cellSpacing="0" style={{ borderCollapse: 'collapse' }}>
        <tbody>
          <tr>
            {fields.profilePhoto && (
              <td style={{ paddingRight: padding, verticalAlign: 'top' }}>
                <img
                  src={fields.profilePhoto}
                  alt=""
                  style={{
                    width: `${styling.imageSize}px`,
                    height: `${styling.imageSize}px`,
                    borderRadius: styling.imageShape === 'circle' ? '50%' : styling.imageShape === 'rounded' ? '8px' : '0',
                    objectFit: 'cover',
                  }}
                />
              </td>
            )}
            {!fields.profilePhoto && (
              <td style={{ paddingRight: padding, verticalAlign: 'top' }}>
                <div
                  style={{
                    width: `${styling.imageSize}px`,
                    height: `${styling.imageSize}px`,
                    borderRadius: styling.imageShape === 'circle' ? '50%' : styling.imageShape === 'rounded' ? '8px' : '0',
                    backgroundColor: styling.primaryColor,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: '#ffffff',
                    fontSize: `${styling.imageSize * 0.35}px`,
                    fontWeight: 'bold',
                  }}
                >
                  {(fields.firstName?.[0] || '') + (fields.lastName?.[0] || '')}
                </div>
              </td>
            )}
            {styling.separatorStyle !== 'none' && (
              <td style={{ paddingRight: padding }}>
                <div
                  style={{
                    width: '2px',
                    height: '80px',
                    borderLeft: `2px ${styling.separatorStyle} ${borderColor}`,
                  }}
                />
              </td>
            )}
            <td style={{ verticalAlign: 'top' }}>
              <div style={{ lineHeight: 1.4 }}>
                <div style={{ fontWeight: 700, fontSize: `${styling.fontSize + 2}px`, color: previewTheme === 'dark' ? '#f1f5f9' : styling.textColor }}>
                  {fields.fullName || `${fields.firstName || ''} ${fields.lastName || ''}`}
                </div>
                {fields.jobTitle && (
                  <div style={{ color: styling.primaryColor, fontWeight: 500, marginTop: '2px' }}>
                    {fields.jobTitle}
                    {fields.department && <span style={{ color: previewTheme === 'dark' ? '#94a3b8' : styling.secondaryColor }}> | {fields.department}</span>}
                  </div>
                )}
                {fields.company && (
                  <div style={{ fontWeight: 600, marginTop: '2px', color: previewTheme === 'dark' ? '#cbd5e1' : styling.textColor }}>
                    {fields.company}
                  </div>
                )}

                <div style={{ marginTop: padding, paddingTop: padding, borderTop: `1px solid ${borderColor}` }}>
                  <table cellPadding="0" cellSpacing="0" style={{ fontSize: `${styling.fontSize - 1}px` }}>
                    <tbody>
                      {fields.phone && (
                        <tr>
                          <td style={{ paddingBottom: '3px', paddingRight: '8px', color: previewTheme === 'dark' ? '#94a3b8' : styling.secondaryColor }}>
                            {styling.showIcons ? 'P:' : 'Phone:'}
                          </td>
                          <td style={{ paddingBottom: '3px' }}>
                            <a href={`tel:${fields.phone}`} style={{ color: previewTheme === 'dark' ? '#e2e8f0' : styling.textColor, textDecoration: 'none' }}>
                              {fields.phone}
                            </a>
                          </td>
                        </tr>
                      )}
                      {fields.email && (
                        <tr>
                          <td style={{ paddingBottom: '3px', paddingRight: '8px', color: previewTheme === 'dark' ? '#94a3b8' : styling.secondaryColor }}>
                            {styling.showIcons ? 'E:' : 'Email:'}
                          </td>
                          <td style={{ paddingBottom: '3px' }}>
                            <a href={`mailto:${fields.email}`} style={{ color: styling.linkColor, textDecoration: 'none' }}>
                              {fields.email}
                            </a>
                          </td>
                        </tr>
                      )}
                      {fields.website && (
                        <tr>
                          <td style={{ paddingBottom: '3px', paddingRight: '8px', color: previewTheme === 'dark' ? '#94a3b8' : styling.secondaryColor }}>
                            {styling.showIcons ? 'W:' : 'Web:'}
                          </td>
                          <td style={{ paddingBottom: '3px' }}>
                            <a href={`https://${fields.website}`} style={{ color: styling.linkColor, textDecoration: 'none' }}>
                              {fields.website}
                            </a>
                          </td>
                        </tr>
                      )}
                      {fields.address && (
                        <tr>
                          <td style={{ paddingBottom: '3px', paddingRight: '8px', color: previewTheme === 'dark' ? '#94a3b8' : styling.secondaryColor }}>
                            {styling.showIcons ? 'A:' : 'Address:'}
                          </td>
                          <td style={{ paddingBottom: '3px', color: previewTheme === 'dark' ? '#cbd5e1' : styling.secondaryColor }}>
                            {fields.address}
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                {fields.socialLinks && fields.socialLinks.length > 0 && (
                  <div style={{ marginTop: '8px', display: 'flex', gap: '8px' }}>
                    {fields.socialLinks.map((link, i) => (
                      <a
                        key={i}
                        href={link.url}
                        style={{
                          display: 'inline-block',
                          width: '24px',
                          height: '24px',
                          borderRadius: '4px',
                          backgroundColor: styling.primaryColor,
                          textAlign: 'center',
                          lineHeight: '24px',
                          color: '#fff',
                          fontSize: '12px',
                          textDecoration: 'none',
                          fontWeight: 'bold',
                        }}
                      >
                        {link.platform[0].toUpperCase()}
                      </a>
                    ))}
                  </div>
                )}

                {fields.disclaimer && (
                  <div style={{ marginTop: padding, fontSize: `${styling.fontSize - 3}px`, color: previewTheme === 'dark' ? '#64748b' : '#94a3af', lineHeight: 1.4 }}>
                    {fields.disclaimer}
                  </div>
                )}
              </div>
            </td>
          </tr>
        </tbody>
      </table>

      {fields.bannerImage && (
        <div style={{ marginTop: padding }}>
          <img
            src={fields.bannerImage}
            alt=""
            style={{ maxWidth: '500px', borderRadius: '4px', width: '100%' }}
          />
        </div>
      )}
    </div>
  );
}

interface SectionProps {
  title: string;
  icon: React.ElementType;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function EditorSection({ title, icon: Icon, defaultOpen = true, children }: SectionProps) {
  const [isOpen, setIsOpen] = useState(defaultOpen);
  return (
    <div className="border-b border-[var(--border-primary)] last:border-0">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center gap-2.5 px-5 py-3.5 text-left hover:bg-[var(--bg-secondary)] transition-colors"
      >
        <Icon className="h-4 w-4 text-[var(--text-tertiary)]" />
        <span className="flex-1 text-sm font-medium text-[var(--text-primary)]">{title}</span>
        {isOpen ? <ChevronDown className="h-4 w-4 text-[var(--text-muted)]" /> : <ChevronRight className="h-4 w-4 text-[var(--text-muted)]" />}
      </button>
      {isOpen && <div className="px-5 pb-4 space-y-3">{children}</div>}
    </div>
  );
}

function FieldInput({
  label,
  value,
  onChange,
  placeholder,
  type = 'text',
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">{label}</label>
      <input
        type={type}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/20"
      />
    </div>
  );
}

export default function SignatureBuilderPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditing = Boolean(id);

  const [fields, setFields] = useState<SignatureFields>(defaultFields);
  const [styling, setStyling] = useState<SignatureStyling>(defaultStyling);
  const [activeTab, setActiveTab] = useState<EditorTab>('content');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop');
  const [previewTheme, setPreviewTheme] = useState<PreviewTheme>('light');
  const [isSaving, setIsSaving] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'saved' | 'unsaved' | 'saving'>('saved');
  const [signatureName, setSignatureName] = useState(isEditing ? 'Primary Signature' : '');

  const updateField = useCallback((key: keyof SignatureFields, value: unknown) => {
    setFields((prev) => ({ ...prev, [key]: value }));
    setSaveStatus('unsaved');
  }, []);

  const updateStyling = useCallback((key: keyof SignatureStyling, value: unknown) => {
    setStyling((prev) => ({ ...prev, [key]: value } as SignatureStyling));
    setSaveStatus('unsaved');
  }, []);

  const addSocialLink = () => {
    const links = [...(fields.socialLinks || []), { platform: 'linkedin', url: '' }];
    updateField('socialLinks', links);
  };

  const updateSocialLink = (index: number, key: keyof SocialLink, value: string) => {
    const links = [...(fields.socialLinks || [])];
    links[index] = { ...links[index], [key]: value };
    updateField('socialLinks', links);
  };

  const removeSocialLink = (index: number) => {
    const links = (fields.socialLinks || []).filter((_, i) => i !== index);
    updateField('socialLinks', links);
  };

  const handleSave = async () => {
    setIsSaving(true);
    setSaveStatus('saving');
    await new Promise((r) => setTimeout(r, 1000));
    setSaveStatus('saved');
    setIsSaving(false);
  };

  const handleCopyHtml = async () => {
    const previewEl = document.getElementById('signature-preview-content');
    if (previewEl) {
      await navigator.clipboard.writeText(previewEl.innerHTML);
    }
  };

  const tabs = [
    { id: 'content' as const, label: 'Content', icon: User },
    { id: 'design' as const, label: 'Design', icon: Palette },
    { id: 'layout' as const, label: 'Layout', icon: Layout },
  ];

  return (
    <div className="flex h-[calc(100vh-64px)] flex-col">
      <div className="flex shrink-0 items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-3 lg:px-6">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/app/signatures')}
            className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
          >
            <ArrowLeft className="h-5 w-5" />
          </button>
          <div>
            <input
              type="text"
              value={signatureName}
              onChange={(e) => { setSignatureName(e.target.value); setSaveStatus('unsaved'); }}
              placeholder="Untitled Signature"
              className="border-0 bg-transparent text-lg font-semibold text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
            />
            <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
              {saveStatus === 'saved' && (
                <span className="flex items-center gap-1 text-[var(--color-success-600)]">
                  <Check className="h-3 w-3" /> Saved
                </span>
              )}
              {saveStatus === 'unsaved' && (
                <span className="flex items-center gap-1">
                  <AlertCircle className="h-3 w-3" /> Unsaved changes
                </span>
              )}
              {saveStatus === 'saving' && (
                <span className="flex items-center gap-1">
                  <div className="h-3 w-3 animate-spin rounded-full border border-[var(--text-muted)] border-t-transparent" /> Saving...
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleCopyHtml}
            className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]"
          >
            <Copy className="h-4 w-4" />
            Copy HTML
          </button>
          <button
            onClick={handleSave}
            disabled={isSaving || saveStatus === 'saved'}
            className="inline-flex items-center gap-2 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)] disabled:opacity-50"
          >
            <Save className="h-4 w-4" />
            Save
          </button>
          <button className="inline-flex items-center gap-2 rounded-lg bg-[var(--color-brand-600)] px-3 py-2 text-sm font-semibold text-white hover:bg-[var(--color-brand-700)]">
            <Rocket className="h-4 w-4" />
            <span className="hidden sm:inline">Deploy</span>
          </button>
        </div>
      </div>

      <div className="flex flex-1 overflow-hidden">
        <div className="w-80 shrink-0 overflow-y-auto border-r border-[var(--border-primary)] bg-[var(--bg-primary)] scrollbar-thin lg:w-96">
          <div className="flex border-b border-[var(--border-primary)]">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={cn(
                    'flex flex-1 items-center justify-center gap-2 border-b-2 px-3 py-3 text-sm font-medium transition-colors',
                    activeTab === tab.id
                      ? 'border-[var(--color-brand-600)] text-[var(--color-brand-600)]'
                      : 'border-transparent text-[var(--text-tertiary)] hover:text-[var(--text-secondary)]'
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {tab.label}
                </button>
              );
            })}
          </div>

          {activeTab === 'content' && (
            <div>
              <EditorSection title="Personal Information" icon={User}>
                <div className="grid grid-cols-2 gap-3">
                  <FieldInput label="First Name" value={fields.firstName || ''} onChange={(v) => updateField('firstName', v)} />
                  <FieldInput label="Last Name" value={fields.lastName || ''} onChange={(v) => updateField('lastName', v)} />
                </div>
                <FieldInput label="Job Title" value={fields.jobTitle || ''} onChange={(v) => updateField('jobTitle', v)} />
                <FieldInput label="Department" value={fields.department || ''} onChange={(v) => updateField('department', v)} />
              </EditorSection>

              <EditorSection title="Company" icon={Building2}>
                <FieldInput label="Company Name" value={fields.company || ''} onChange={(v) => updateField('company', v)} />
                <FieldInput label="Website" value={fields.website || ''} onChange={(v) => updateField('website', v)} placeholder="www.example.com" />
                <FieldInput label="Address" value={fields.address || ''} onChange={(v) => updateField('address', v)} />
              </EditorSection>

              <EditorSection title="Contact" icon={Phone}>
                <FieldInput label="Email" value={fields.email || ''} onChange={(v) => updateField('email', v)} type="email" />
                <FieldInput label="Phone" value={fields.phone || ''} onChange={(v) => updateField('phone', v)} type="tel" />
                <FieldInput label="Mobile" value={fields.mobile || ''} onChange={(v) => updateField('mobile', v)} type="tel" />
              </EditorSection>

              <EditorSection title="Images" icon={Image} defaultOpen={false}>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Profile Photo</label>
                  <div className="flex items-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-tertiary)] text-[var(--text-muted)]">
                      <User className="h-6 w-6" />
                    </div>
                    <button className="rounded-lg border border-[var(--border-primary)] px-3 py-1.5 text-xs font-medium text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]">
                      Upload
                    </button>
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Company Logo</label>
                  <div className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-[var(--border-secondary)] text-sm text-[var(--text-muted)] hover:border-[var(--color-brand-300)] cursor-pointer">
                    Drop logo here or click to upload
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Banner Image</label>
                  <div className="flex h-20 items-center justify-center rounded-lg border-2 border-dashed border-[var(--border-secondary)] text-sm text-[var(--text-muted)] hover:border-[var(--color-brand-300)] cursor-pointer">
                    Drop banner here or click to upload
                  </div>
                </div>
              </EditorSection>

              <EditorSection title="Social Links" icon={Link2} defaultOpen={false}>
                {(fields.socialLinks || []).map((link, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <select
                      value={link.platform}
                      onChange={(e) => updateSocialLink(index, 'platform', e.target.value)}
                      className="w-28 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-2 py-2 text-sm text-[var(--text-primary)] focus:outline-none"
                    >
                      {['linkedin', 'twitter', 'instagram', 'facebook', 'github'].map((p) => (
                        <option key={p} value={p}>{p.charAt(0).toUpperCase() + p.slice(1)}</option>
                      ))}
                    </select>
                    <input
                      type="url"
                      value={link.url}
                      onChange={(e) => updateSocialLink(index, 'url', e.target.value)}
                      placeholder="URL"
                      className="flex-1 rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none"
                    />
                    <button
                      onClick={() => removeSocialLink(index)}
                      className="mt-1 rounded p-1 text-[var(--text-muted)] hover:text-[var(--color-danger-600)]"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
                <button
                  onClick={addSocialLink}
                  className="flex items-center gap-1.5 text-sm font-medium text-[var(--color-brand-600)] hover:text-[var(--color-brand-700)]"
                >
                  <Plus className="h-4 w-4" />
                  Add social link
                </button>
              </EditorSection>

              <EditorSection title="Legal Disclaimer" icon={Shield} defaultOpen={false}>
                <textarea
                  value={fields.disclaimer || ''}
                  onChange={(e) => updateField('disclaimer', e.target.value)}
                  rows={3}
                  className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--border-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-brand-500)]/20 resize-none"
                  placeholder="Legal disclaimer text..."
                />
              </EditorSection>
            </div>
          )}

          {activeTab === 'design' && (
            <div>
              <EditorSection title="Typography" icon={Type}>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Font Family</label>
                  <select
                    value={styling.fontFamily}
                    onChange={(e) => updateStyling('fontFamily', e.target.value)}
                    className="w-full rounded-lg border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] focus:outline-none"
                  >
                    {fontOptions.map((font) => (
                      <option key={font.value} value={font.value}>{font.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Font Size: {styling.fontSize}px</label>
                  <input
                    type="range"
                    min="10"
                    max="18"
                    value={styling.fontSize}
                    onChange={(e) => updateStyling('fontSize', parseInt(e.target.value))}
                    className="w-full accent-[var(--color-brand-600)]"
                  />
                </div>
              </EditorSection>

              <EditorSection title="Colours" icon={Palette}>
                {[
                  { label: 'Primary Colour', key: 'primaryColor' as const },
                  { label: 'Secondary Colour', key: 'secondaryColor' as const },
                  { label: 'Text Colour', key: 'textColor' as const },
                  { label: 'Link Colour', key: 'linkColor' as const },
                  { label: 'Separator Colour', key: 'separatorColor' as const },
                ].map((color) => (
                  <div key={color.key} className="flex items-center justify-between">
                    <label className="text-xs font-medium text-[var(--text-tertiary)]">{color.label}</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        value={styling[color.key]}
                        onChange={(e) => updateStyling(color.key, e.target.value)}
                        className="h-7 w-7 cursor-pointer rounded border border-[var(--border-primary)] bg-transparent"
                      />
                      <input
                        type="text"
                        value={styling[color.key]}
                        onChange={(e) => updateStyling(color.key, e.target.value)}
                        className="w-20 rounded border border-[var(--border-primary)] bg-[var(--surface-primary)] px-2 py-1 text-xs text-[var(--text-primary)] focus:outline-none"
                      />
                    </div>
                  </div>
                ))}
              </EditorSection>

              <EditorSection title="Image" icon={Image} defaultOpen={false}>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Shape</label>
                  <div className="flex gap-2">
                    {(['circle', 'rounded', 'square'] as const).map((shape) => (
                      <button
                        key={shape}
                        onClick={() => updateStyling('imageShape', shape)}
                        className={cn(
                          'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                          styling.imageShape === shape
                            ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]'
                            : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                        )}
                      >
                        {shape.charAt(0).toUpperCase() + shape.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Size: {styling.imageSize}px</label>
                  <input
                    type="range"
                    min="40"
                    max="120"
                    value={styling.imageSize}
                    onChange={(e) => updateStyling('imageSize', parseInt(e.target.value))}
                    className="w-full accent-[var(--color-brand-600)]"
                  />
                </div>
              </EditorSection>
            </div>
          )}

          {activeTab === 'layout' && (
            <div>
              <EditorSection title="Layout" icon={Layout}>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Orientation</label>
                  <div className="flex gap-2">
                    {(['horizontal', 'vertical', 'compact'] as const).map((layout) => (
                      <button
                        key={layout}
                        onClick={() => updateStyling('layout', layout)}
                        className={cn(
                          'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                          styling.layout === layout
                            ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]'
                            : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                        )}
                      >
                        {layout.charAt(0).toUpperCase() + layout.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Spacing</label>
                  <div className="flex gap-2">
                    {(['compact', 'normal', 'relaxed'] as const).map((spacing) => (
                      <button
                        key={spacing}
                        onClick={() => updateStyling('spacing', spacing)}
                        className={cn(
                          'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                          styling.spacing === spacing
                            ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]'
                            : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                        )}
                      >
                        {spacing.charAt(0).toUpperCase() + spacing.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-[var(--text-tertiary)]">Separator</label>
                  <div className="flex gap-2">
                    {(['solid', 'dashed', 'dotted', 'none'] as const).map((sep) => (
                      <button
                        key={sep}
                        onClick={() => updateStyling('separatorStyle', sep)}
                        className={cn(
                          'flex-1 rounded-lg border px-3 py-2 text-xs font-medium transition-colors',
                          styling.separatorStyle === sep
                            ? 'border-[var(--color-brand-600)] bg-[var(--color-brand-50)] text-[var(--color-brand-700)]'
                            : 'border-[var(--border-primary)] text-[var(--text-secondary)] hover:bg-[var(--bg-tertiary)]'
                        )}
                      >
                        {sep.charAt(0).toUpperCase() + sep.slice(1)}
                      </button>
                    ))}
                  </div>
                </div>
              </EditorSection>

              <EditorSection title="Display Options" icon={Eye} defaultOpen={false}>
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-sm text-[var(--text-secondary)]">Show contact icons</span>
                  <button
                    onClick={() => updateStyling('showIcons', !styling.showIcons)}
                    className={cn(
                      'relative h-6 w-11 rounded-full transition-colors',
                      styling.showIcons ? 'bg-[var(--color-brand-600)]' : 'bg-[var(--bg-tertiary)]'
                    )}
                  >
                    <span
                      className={cn(
                        'absolute left-0.5 top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform',
                        styling.showIcons && 'translate-x-5'
                      )}
                    />
                  </button>
                </label>
              </EditorSection>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col overflow-hidden bg-[var(--bg-secondary)]">
          <div className="flex items-center justify-between border-b border-[var(--border-primary)] bg-[var(--bg-primary)] px-4 py-2.5">
            <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-secondary)] p-0.5">
              <button
                onClick={() => setPreviewMode('desktop')}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  previewMode === 'desktop'
                    ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-tertiary)]'
                )}
              >
                <Monitor className="h-3.5 w-3.5" />
                Desktop
              </button>
              <button
                onClick={() => setPreviewMode('mobile')}
                className={cn(
                  'flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-medium transition-colors',
                  previewMode === 'mobile'
                    ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-tertiary)]'
                )}
              >
                <Smartphone className="h-3.5 w-3.5" />
                Mobile
              </button>
            </div>

            <div className="flex items-center gap-1 rounded-lg bg-[var(--bg-secondary)] p-0.5">
              <button
                onClick={() => setPreviewTheme('light')}
                className={cn(
                  'rounded-md p-1.5 transition-colors',
                  previewTheme === 'light'
                    ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-tertiary)]'
                )}
              >
                <Sun className="h-3.5 w-3.5" />
              </button>
              <button
                onClick={() => setPreviewTheme('dark')}
                className={cn(
                  'rounded-md p-1.5 transition-colors',
                  previewTheme === 'dark'
                    ? 'bg-[var(--surface-primary)] text-[var(--text-primary)] shadow-xs'
                    : 'text-[var(--text-tertiary)]'
                )}
              >
                <Moon className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="flex flex-1 items-start justify-center overflow-auto p-6 lg:p-10">
            <div
              className={cn(
                'w-full transition-all',
                previewMode === 'mobile' ? 'max-w-[375px]' : 'max-w-[700px]'
              )}
            >
              <div className="rounded-xl border border-[var(--border-primary)] bg-[var(--surface-primary)] shadow-lg overflow-hidden">
                <div className="border-b border-[var(--border-primary)] bg-[var(--bg-secondary)] px-4 py-3">
                  <div className="flex items-center gap-2">
                    <div className="flex gap-1.5">
                      <div className="h-3 w-3 rounded-full bg-[var(--color-danger-500)]" />
                      <div className="h-3 w-3 rounded-full bg-[var(--color-warning-500)]" />
                      <div className="h-3 w-3 rounded-full bg-[var(--color-success-500)]" />
                    </div>
                    <span className="ml-2 text-xs text-[var(--text-muted)]">Email Preview</span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="mb-4 space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-[var(--text-muted)]">To:</span>
                      <span className="text-[var(--text-secondary)]">recipient@example.com</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <span className="text-[var(--text-muted)]">Subject:</span>
                      <span className="font-medium text-[var(--text-primary)]">Follow-up on our conversation</span>
                    </div>
                  </div>

                  <div className="mb-6 text-sm text-[var(--text-secondary)] leading-relaxed">
                    <p>Hi there,</p>
                    <br />
                    <p>Thank you for your time today. I wanted to follow up on the points we discussed...</p>
                    <br />
                    <p>Best regards,</p>
                  </div>

                  <div className="border-t border-[var(--border-primary)] pt-4" id="signature-preview-content">
                    <SignaturePreview fields={fields} styling={styling} previewTheme={previewTheme} />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
