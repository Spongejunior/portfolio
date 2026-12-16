'use client';

import { Search } from 'lucide-react';
import { useState } from 'react';
import { adminApi, errorMessage } from '@/lib/admin-api';
import type { Page } from '@/lib/types';
import { LoadState, Modal, PageTitle, useFeedback } from './feedback';
import { Pagination } from './pagination';
import { useDebounced } from './record-list';
import { useLoad } from './use-load';

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  isRead: boolean;
  isArchived: boolean;
  emailStatus: 'PENDING' | 'SENT' | 'FAILED' | 'NOT_CONFIGURED';
  createdAt: string;
}

const VIEWS = { inbox: 'Inbox', unread: 'Unread', archived: 'Archived' } as const;
const EMAIL_NOTES = {
  PENDING: 'Email notification is being sent.',
  SENT: 'A copy was emailed to you.',
  FAILED: 'The email copy could not be sent. Check the email settings.',
  NOT_CONFIGURED: 'No email copy was sent because email is not set up.',
};
const when = (iso: string) => new Date(iso).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' });

export function MessagesManager() {
  const feedback = useFeedback();
  const [view, setView] = useState<keyof typeof VIEWS>('inbox');
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState<Message | null>(null);
  const query = new URLSearchParams({ view, page: String(page), limit: '15', search: useDebounced(search) });
  const { data, error, reload } = useLoad<Page<Message>>(`/messages?${query}`);

  const change = async (message: Message, update: Partial<Message>, notice?: string) => {
    try {
      const saved = await adminApi.patch<Message>(`/messages/${message.id}`, update);
      setOpen((current) => (current?.id === saved.id && !notice ? saved : null));
      if (notice) feedback.success(notice);
      await reload();
    } catch (reason) {
      feedback.error(errorMessage(reason));
    }
  };

  const remove = async (message: Message) => {
    // Closed first, so the confirmation is not stacked on top of it.
    setOpen(null);
    const confirmed = await feedback.confirm({
      title: 'Delete this message?',
      text: `The message from ${message.name} will be permanently deleted.`,
      action: 'Delete',
    });
    if (!confirmed) return;
    try {
      await adminApi.delete(`/messages/${message.id}`);
      feedback.success('Message deleted.');
      if (data?.data.length === 1 && page > 1) setPage(page - 1);
      else await reload();
    } catch (reason) {
      feedback.error(errorMessage(reason));
    }
  };

  return (
    <>
      <PageTitle title="Messages" />
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <div role="group" aria-label="Show" className="flex gap-2">
          {(Object.keys(VIEWS) as (keyof typeof VIEWS)[]).map((key) => (
            <button
              key={key}
              type="button"
              aria-pressed={view === key}
              className="btn aria-pressed:border-accent aria-pressed:text-accent"
              onClick={() => {
                setView(key);
                setPage(1);
              }}
            >
              {VIEWS[key]}
            </button>
          ))}
        </div>
        <label className="relative block min-w-48 flex-1 sm:max-w-xs">
          <span className="sr-only">Search messages</span>
          <Search className="pointer-events-none absolute inset-y-0 left-3 my-auto size-4 text-muted" aria-hidden />
          <input
            type="search"
            className="field pl-9"
            placeholder="Search"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </label>
      </div>
      {!data || error ? (
        <LoadState error={error} retry={reload} />
      ) : data.data.length === 0 ? (
        <p className="rounded-lg border border-dashed border-line p-6 text-center text-muted">No messages here.</p>
      ) : (
        <>
          <ul className="divide-y divide-line rounded-lg border border-line bg-panel">
            {data.data.map((message) => (
              <li key={message.id}>
                <button
                  type="button"
                  className="grid w-full gap-x-4 gap-y-0.5 px-4 py-3 text-left hover:bg-page sm:grid-cols-[12rem_minmax(0,1fr)_auto]"
                  onClick={() => {
                    setOpen(message);
                    if (!message.isRead) void change(message, { isRead: true });
                  }}
                >
                  <span className={`truncate ${message.isRead ? '' : 'font-bold'}`}>
                    {!message.isRead && <span className="sr-only">Unread: </span>}
                    {message.name}
                  </span>
                  <span className={`truncate ${message.isRead ? 'text-muted' : 'font-bold'}`}>{message.subject}</span>
                  <span className="text-sm text-muted">{when(message.createdAt)}</span>
                </button>
              </li>
            ))}
          </ul>
          <Pagination meta={data.meta} onPage={setPage} />
        </>
      )}
      <Modal open={open !== null} onClose={() => setOpen(null)} title={open?.subject ?? ''}>
        {open && (
          <>
            <p className="text-muted">
              {open.name}, {open.email}
              <br />
              {when(open.createdAt)}
            </p>
            <p className="my-5 border-y border-line py-5 break-words whitespace-pre-wrap">{open.message}</p>
            <p className="text-sm text-muted">{EMAIL_NOTES[open.emailStatus]}</p>
            <div className="mt-5 flex flex-wrap gap-2">
              <a href={`mailto:${encodeURIComponent(open.email)}?subject=${encodeURIComponent(`Re: ${open.subject}`)}`} className="btn btn-primary">
                Reply by email
              </a>
              <button type="button" className="btn" onClick={() => change(open, { isRead: false }, 'Marked as unread.')}>
                Mark unread
              </button>
              <button
                type="button"
                className="btn"
                onClick={() => change(open, { isArchived: !open.isArchived }, open.isArchived ? 'Moved to inbox.' : 'Archived.')}
              >
                {open.isArchived ? 'Move to inbox' : 'Archive'}
              </button>
              <button type="button" className="btn text-danger" onClick={() => remove(open)}>
                Delete
              </button>
              <button type="button" className="btn" onClick={() => setOpen(null)}>
                Close
              </button>
            </div>
          </>
        )}
      </Modal>
    </>
  );
}
