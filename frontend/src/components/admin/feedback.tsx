'use client';

import { CircleAlert, CircleCheck, X } from 'lucide-react';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';

interface Toast {
  id: number;
  kind: 'success' | 'error';
  text: string;
}
interface Confirmation {
  title: string;
  text: string;
  action: string;
}
interface Feedback {
  success: (text: string) => void;
  error: (text: string) => void;
  confirm: (options: Confirmation) => Promise<boolean>;
}

const FeedbackContext = createContext<Feedback | null>(null);

export function useFeedback(): Feedback {
  const value = useContext(FeedbackContext);
  if (!value) throw new Error('useFeedback needs FeedbackProvider');
  return value;
}

export function FeedbackProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [question, setQuestion] = useState<(Confirmation & { answer: (yes: boolean) => void }) | null>(null);
  const nextId = useRef(0);

  const dismiss = useCallback((id: number) => setToasts((list) => list.filter((toast) => toast.id !== id)), []);
  const show = useCallback(
    (kind: Toast['kind'], text: string) => {
      const id = nextId.current++;
      // A success means earlier errors were dealt with; repeats replace each other.
      setToasts((list) => [
        ...list.filter((toast) => toast.text !== text && !(kind === 'success' && toast.kind === 'error')).slice(-2),
        { id, kind, text },
      ]);
      setTimeout(() => dismiss(id), kind === 'error' ? 9000 : 4000);
    },
    [dismiss],
  );
  const [feedback] = useState<Feedback>(() => ({
    success: (text) => show('success', text),
    error: (text) => show('error', text),
    confirm: (options) => new Promise((resolve) => setQuestion({ ...options, answer: resolve })),
  }));

  const answer = (yes: boolean) => {
    question?.answer(yes);
    setQuestion(null);
  };

  return (
    <FeedbackContext value={feedback}>
      {children}
      <div className="fixed right-4 bottom-4 left-4 z-50 flex flex-col items-end gap-2" aria-live="polite">
        {toasts.map(({ id, kind, text }) => (
          <div
            key={id}
            role={kind === 'error' ? 'alert' : undefined}
            className="flex w-full max-w-sm items-start gap-3 rounded-lg border border-line bg-panel p-3.5 shadow-lg"
          >
            {kind === 'success' ? (
              <CircleCheck className="mt-0.5 size-5 shrink-0 text-success" aria-hidden />
            ) : (
              <CircleAlert className="mt-0.5 size-5 shrink-0 text-danger" aria-hidden />
            )}
            <p className="flex-1 break-words">{text}</p>
            <button type="button" onClick={() => dismiss(id)} aria-label="Dismiss" className="p-0.5 text-muted hover:text-ink">
              <X className="size-4" aria-hidden />
            </button>
          </div>
        ))}
      </div>
      <Modal open={question !== null} onClose={() => answer(false)} title={question?.title ?? ''}>
        <p className="text-muted">{question?.text}</p>
        <div className="mt-6 flex justify-end gap-3">
          <button type="button" className="btn" onClick={() => answer(false)}>
            Cancel
          </button>
          <button
            type="button"
            className="btn border-danger bg-danger text-white dark:text-page"
            onClick={() => answer(true)}
          >
            {question?.action}
          </button>
        </div>
      </Modal>
    </FeedbackContext>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog?.open) dialog?.showModal();
    if (!open && dialog?.open) dialog.close();
  }, [open]);
  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(event) => {
        // Escape in a file picker also bubbles here as "cancel".
        if (event.target !== ref.current) return;
        event.preventDefault();
        onClose();
      }}
      className="max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg overflow-y-auto rounded-xl border border-line bg-panel p-6 text-ink shadow-2xl"
    >
      {open && (
        <>
          <h2 className="mb-3 text-xl font-bold">{title}</h2>
          {children}
        </>
      )}
    </dialog>
  );
}

export function LoadState({ error, retry }: { error: string | null; retry: () => void }) {
  if (!error) {
    return (
      <p role="status" className="animate-pulse py-10 text-muted">
        Loading…
      </p>
    );
  }
  return (
    <div role="alert" className="rounded-xl border border-line bg-panel p-6">
      <p className="font-semibold text-danger">{error}</p>
      <button type="button" className="btn mt-4" onClick={retry}>
        Try again
      </button>
    </div>
  );
}

export function PageTitle({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <h1 className="text-3xl font-bold">{title}</h1>
      {children && <div className="flex flex-wrap gap-2">{children}</div>}
    </div>
  );
}
