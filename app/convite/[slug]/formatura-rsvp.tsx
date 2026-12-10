'use client';

import { ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useActionState } from 'react';
import { AddToCalendar, type CalendarLinks } from '@/app/components/add-to-calendar';
import { maxNameLength } from '@/lib/invitation';
import { confirmAttendance } from './confirmar/actions';
import s from './formatura-pedagogia.module.css';
import { formaturaPath } from './formatura-config';

// The invitation is individual, so only the guest's name is asked.
export function FormaturaRsvp({ slug, requestId, calendar }: { slug: string; requestId: string; calendar: CalendarLinks }) {
  const [state, submit, pending] = useActionState(confirmAttendance.bind(null, slug, requestId), {});
  const backHref = formaturaPath;

  if (state.success) {
    return (
      <div className={s.form} role="status">
        <span className="success-icon"><CircleCheck size={32} aria-hidden="true" /></span>
        <h1 className={s.title}>Presença confirmada!</h1>
        <p className={s.message}>Obrigada! Sua confirmação já chegou até mim. Te espero no baile.</p>
        <Link className="button button-secondary" href={backHref}>Voltar ao convite</Link>
        <AddToCalendar links={calendar} />
      </div>
    );
  }

  return (
    <div className={s.form}>
      <Link className="back-link" href={backHref}><ArrowLeft size={16} aria-hidden="true" /> Voltar ao convite</Link>
      <form action={submit} className="form-stack">
        <label className="field">Qual é o seu nome?
          <input name="guestName" autoFocus autoComplete="name" placeholder="Seu nome completo" maxLength={maxNameLength} required />
        </label>
        <p className={s.note}>Este convite é individual e intransferível.</p>
        {state.error && <p className="form-error" role="alert">{state.error}</p>}
        <button className="button button-primary" disabled={pending}>
          {pending ? 'Confirmando…' : 'Confirmar presença'} <ArrowRight size={19} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
