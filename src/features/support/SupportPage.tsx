import { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Search,
  X,
  LifeBuoy,
  Send,
  Paperclip,
  ArrowLeft,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card } from '@/components/ui/Card';
import { Input } from '@/components/ui/Input';
import { Textarea } from '@/components/ui/Textarea';
import { SelectField } from '@/components/ui/Select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/Dialog';
import type { Ticket, TicketMessage } from '@/types';
import { cn, formatDateTime, formatRelativeTime, getInitials } from '@/lib/utils';

const MOCK_TICKETS: Ticket[] = [
  {
    _id: 't1',
    subject: 'Signature not deploying to new hires',
    description: 'New users onboarded this week are not receiving the default template automatically.',
    status: 'open',
    priority: 'high',
    category: 'Deployment',
    userId: 'u1',
    companyId: 'c1',
    messages: [
      { _id: 'm1', content: 'New users onboarded this week are not receiving the default template automatically. Can you take a look?', sender: 'Amelia Ford', senderRole: 'user', createdAt: '2026-08-02T09:00:00Z' },
      { _id: 'm2', content: 'Thanks for the report — we are investigating and will update this ticket shortly.', sender: 'Support Team', senderRole: 'admin', createdAt: '2026-08-02T10:15:00Z' },
    ],
    createdAt: '2026-08-02T09:00:00Z',
    updatedAt: '2026-08-02T10:15:00Z',
  },
  {
    _id: 't2',
    subject: 'Unable to upload SVG logo',
    description: 'Getting an error when uploading an SVG file to the asset library.',
    status: 'in_progress',
    priority: 'medium',
    category: 'Assets',
    userId: 'u1',
    companyId: 'c1',
    messages: [
      { _id: 'm3', content: 'Getting an error when uploading an SVG file to the asset library.', sender: 'Amelia Ford', senderRole: 'user', createdAt: '2026-07-29T14:00:00Z' },
    ],
    createdAt: '2026-07-29T14:00:00Z',
    updatedAt: '2026-07-30T08:00:00Z',
  },
  {
    _id: 't3',
    subject: 'Question about invoice line items',
    description: 'Could you clarify the proration charge on our latest invoice?',
    status: 'resolved',
    priority: 'low',
    category: 'Billing',
    userId: 'u1',
    companyId: 'c1',
    messages: [
      { _id: 'm4', content: 'Could you clarify the proration charge on our latest invoice?', sender: 'Amelia Ford', senderRole: 'user', createdAt: '2026-07-10T09:00:00Z' },
      { _id: 'm5', content: 'This reflects the mid-cycle upgrade to the Growth plan. Let us know if you have further questions.', sender: 'Support Team', senderRole: 'admin', createdAt: '2026-07-10T13:00:00Z' },
    ],
    createdAt: '2026-07-10T09:00:00Z',
    updatedAt: '2026-07-10T13:00:00Z',
  },
];

const STATUS_OPTIONS = [
  { value: 'all', label: 'All statuses' },
  { value: 'open', label: 'Open' },
  { value: 'in_progress', label: 'In Progress' },
  { value: 'resolved', label: 'Resolved' },
  { value: 'closed', label: 'Closed' },
];

function statusVariant(status: Ticket['status']) {
  switch (status) {
    case 'open':
      return 'info' as const;
    case 'in_progress':
      return 'warning' as const;
    case 'resolved':
      return 'success' as const;
    default:
      return 'default' as const;
  }
}

function priorityVariant(priority: Ticket['priority']) {
  switch (priority) {
    case 'urgent':
    case 'high':
      return 'danger' as const;
    case 'medium':
      return 'warning' as const;
    default:
      return 'default' as const;
  }
}

export default function SupportPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [createOpen, setCreateOpen] = useState(false);
  const [reply, setReply] = useState('');

  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState<Ticket['priority']>('medium');

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const { getAll } = await import('@/services/support.service');
        const res = await getAll({ limit: 50 });
        if (active) setTickets(res.data);
      } catch {
        if (active) setTickets(MOCK_TICKETS);
      } finally {
        if (active) setIsLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    return tickets.filter((t) => {
      const matchesSearch = !search || t.subject.toLowerCase().includes(search.toLowerCase());
      const matchesStatus = status === 'all' || t.status === status;
      return matchesSearch && matchesStatus;
    });
  }, [tickets, search, status]);

  const selected = tickets.find((t) => t._id === selectedId) ?? null;

  const resetForm = () => {
    setSubject('');
    setDescription('');
    setCategory('');
    setPriority('medium');
  };

  const handleCreate = async () => {
    try {
      const { create } = await import('@/services/support.service');
      const created = await create({ subject, description, category, priority });
      setTickets((prev) => [created, ...prev]);
    } catch {
      const created: Ticket = {
        _id: `t${Date.now()}`,
        subject,
        description,
        status: 'open',
        priority,
        category: category || 'General',
        userId: 'u1',
        companyId: 'c1',
        messages: [{ _id: `m${Date.now()}`, content: description, sender: 'You', senderRole: 'user', createdAt: new Date().toISOString() }],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
      };
      setTickets((prev) => [created, ...prev]);
    } finally {
      setCreateOpen(false);
      resetForm();
    }
  };

  const handleReply = async () => {
    if (!selected || !reply.trim()) return;
    try {
      const { addMessage } = await import('@/services/support.service');
      const updated = await addMessage(selected._id, reply);
      setTickets((prev) => prev.map((t) => (t._id === selected._id ? updated : t)));
    } catch {
      const newMessage: TicketMessage = {
        _id: `m${Date.now()}`,
        content: reply,
        sender: 'You',
        senderRole: 'user',
        createdAt: new Date().toISOString(),
      };
      setTickets((prev) =>
        prev.map((t) => (t._id === selected._id ? { ...t, messages: [...t.messages, newMessage], updatedAt: new Date().toISOString() } : t))
      );
    } finally {
      setReply('');
    }
  };

  if (selected) {
    return (
      <div className="mx-auto max-w-4xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <button
          onClick={() => setSelectedId(null)}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-tertiary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" /> Back to tickets
        </button>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="text-xl font-bold tracking-tight text-[var(--text-primary)] sm:text-2xl">{selected.subject}</h1>
            <p className="mt-1 text-xs text-[var(--text-tertiary)]">
              Ticket #{selected._id.toUpperCase()} · Opened {formatDateTime(selected.createdAt)}
            </p>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant={statusVariant(selected.status)} size="md" dot>
              {selected.status.replace('_', ' ')}
            </Badge>
            <Badge variant={priorityVariant(selected.priority)} size="md">
              {selected.priority} priority
            </Badge>
          </div>
        </div>

        <Card className="p-0">
          <div className="max-h-[480px] space-y-5 overflow-y-auto scrollbar-thin p-6">
            {selected.messages.map((msg) => {
              const isAdmin = msg.senderRole === 'admin';
              return (
                <div key={msg._id} className={cn('flex gap-3', isAdmin && 'flex-row-reverse')}>
                  <div
                    className={cn(
                      'flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-semibold',
                      isAdmin ? 'bg-[var(--color-brand-600)] text-white' : 'bg-[var(--bg-tertiary)] text-[var(--text-secondary)]'
                    )}
                  >
                    {getInitials(msg.sender)}
                  </div>
                  <div className={cn('max-w-[75%] rounded-2xl px-4 py-3', isAdmin ? 'bg-[var(--color-brand-50)] dark:bg-[var(--color-brand-950)]' : 'bg-[var(--surface-secondary)]')}>
                    <div className={cn('mb-1 flex items-center gap-2 text-xs text-[var(--text-tertiary)]', isAdmin && 'flex-row-reverse')}>
                      <span className="font-medium text-[var(--text-primary)]">{msg.sender}</span>
                      <span>{formatRelativeTime(msg.createdAt)}</span>
                    </div>
                    <p className="text-sm text-[var(--text-secondary)]">{msg.content}</p>
                  </div>
                </div>
              );
            })}
          </div>
          {selected.status !== 'closed' && (
            <div className="border-t border-[var(--border-primary)] p-4">
              <div className="flex items-end gap-2">
                <textarea
                  value={reply}
                  onChange={(e) => setReply(e.target.value)}
                  placeholder="Type your message"
                  rows={2}
                  maxLength={2000}
                  className="max-h-40 flex-1 resize-y rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] px-3 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
                />
                <Button variant="ghost" size="icon" title="Attach file">
                  <Paperclip className="h-4 w-4" />
                </Button>
                <Button size="icon" title="Send message" disabled={!reply.trim()} onClick={handleReply}>
                  <Send className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">Support</h1>
          <p className="mt-1.5 text-sm text-[var(--text-tertiary)]">
            Raise a ticket or follow up on an existing conversation with our team.
          </p>
        </div>
        <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
          New ticket
        </Button>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1 sm:max-w-xs">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-tertiary)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tickets"
            className="h-10 w-full rounded-[var(--radius-md)] border border-[var(--border-primary)] bg-[var(--surface-primary)] pl-9 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--border-focus)]"
          />
          {search && (
            <button type="button" aria-label="Clear search" onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--text-tertiary)] hover:text-[var(--text-primary)]">
              <X className="h-4 w-4" />
            </button>
          )}
        </div>
        <div className="w-full sm:w-52">
          <SelectField value={status} onValueChange={setStatus} options={STATUS_OPTIONS} />
        </div>
      </div>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-24 animate-pulse rounded-2xl bg-[var(--bg-tertiary)]" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-primary)] bg-[var(--surface-secondary)] px-6 py-20 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[var(--bg-tertiary)]">
            <LifeBuoy className="h-6 w-6 text-[var(--text-tertiary)]" />
          </div>
          <h3 className="text-base font-semibold text-[var(--text-primary)]">No records found.</h3>
          <p className="mt-1 max-w-sm text-sm text-[var(--text-tertiary)]">
            No support tickets match your search or filters. Raise a new ticket if you need help.
          </p>
          <Button className="mt-5" leftIcon={<Plus className="h-4 w-4" />} onClick={() => setCreateOpen(true)}>
            New ticket
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((ticket) => (
            <Card
              key={ticket._id}
              onClick={() => setSelectedId(ticket._id)}
              className="flex cursor-pointer flex-col gap-2 p-4 transition-shadow hover:shadow-md sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <MessageSquare className="h-4 w-4 shrink-0 text-[var(--text-tertiary)]" />
                  <h3 className="truncate text-sm font-semibold text-[var(--text-primary)]">{ticket.subject}</h3>
                </div>
                <p className="mt-1 truncate pl-6 text-xs text-[var(--text-tertiary)]">{ticket.description}</p>
              </div>
              <div className="flex items-center gap-2 self-start pl-6 sm:pl-0">
                <Badge variant="outline" size="sm">
                  {ticket.category}
                </Badge>
                <Badge variant={priorityVariant(ticket.priority)} size="sm">
                  {ticket.priority}
                </Badge>
                <Badge variant={statusVariant(ticket.status)} size="sm" dot>
                  {ticket.status.replace('_', ' ')}
                </Badge>
                <span className="hidden shrink-0 text-xs text-[var(--text-tertiary)] sm:inline">
                  {formatRelativeTime(ticket.updatedAt)}
                </span>
              </div>
            </Card>
          ))}
        </div>
      )}

      <Dialog
        open={createOpen}
        onOpenChange={(open) => {
          setCreateOpen(open);
          if (!open) resetForm();
        }}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Raise a support ticket</DialogTitle>
            <DialogDescription>Our team typically responds within one business day.</DialogDescription>
          </DialogHeader>
          <div className="space-y-5">
            <Input label="Subject" required placeholder="Enter Subject" maxLength={120} value={subject} onChange={(e) => setSubject(e.target.value)} />
            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <SelectField
                label="Category"
                required
                placeholder="Select Category"
                value={category}
                onValueChange={setCategory}
                options={[
                  { value: 'Deployment', label: 'Deployment' },
                  { value: 'Assets', label: 'Assets' },
                  { value: 'Billing', label: 'Billing' },
                  { value: 'Account', label: 'Account' },
                  { value: 'General', label: 'General' },
                ]}
              />
              <SelectField
                label="Priority"
                required
                value={priority}
                onValueChange={(v) => setPriority(v as Ticket['priority'])}
                options={[
                  { value: 'low', label: 'Low' },
                  { value: 'medium', label: 'Medium' },
                  { value: 'high', label: 'High' },
                  { value: 'urgent', label: 'Urgent' },
                ]}
              />
            </div>
            <Textarea
              label="Description"
              required
              placeholder="Enter Description"
              maxLength={1000}
              showCharCount
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setCreateOpen(false)}>
              Cancel
            </Button>
            <Button disabled={!subject.trim() || !description.trim() || !category} onClick={handleCreate}>
              Submit ticket
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
