import type { ReactNode } from 'react';
import { X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { time, type Log } from '@/lib/fixtures';

export function Badge({
  children,
  tone = 'neutral',
}: {
  children: ReactNode;
  tone?: string;
}) {
  return <span className={'badge ' + tone}>{children}</span>;
}
export function Panel({
  title,
  aside,
  children,
  className = '',
}: {
  title: string;
  aside?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={'panel ' + className}>
      <div className="panel-head">
        <h2>{title}</h2>
        {aside}
      </div>
      {children}
    </section>
  );
}
export function Empty({ children }: { children: ReactNode }) {
  return <p className="empty">{children}</p>;
}
export function Timeline({ logs }: { logs: Log[] }) {
  return logs.length ? (
    <ol className="timeline">
      {logs.map((log, index) => (
        <li key={index}>
          <strong>{log.text}</strong>
          <small>{time(log.at)} PHT</small>
        </li>
      ))}
    </ol>
  ) : (
    <Empty>No updates recorded.</Empty>
  );
}
export function Dialog({
  title,
  onClose,
  children,
  variant = 'modal',
}: {
  variant?: 'modal' | 'drawer' | 'docked';
  title: string;
  onClose: () => void;
  children: ReactNode;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = dialog.current;
    if (variant === 'docked') node?.show();
    else node?.showModal();
    return () => node?.close();
  }, [variant]);
  return (
    <dialog
      ref={dialog}
      onCancel={onClose}
      className={'dialog dialog-' + variant}
      onKeyDown={(event) => {
        if (variant === 'docked' && event.key === 'Escape') onClose();
      }}
      aria-label={title}
    >
      <div className="panel-head">
        <h2>{title}</h2>
        <button
          className="icon-button"
          onClick={onClose}
          aria-label="Close dialog"
        >
          <X size={20} />
        </button>
      </div>
      {children}
    </dialog>
  );
}
