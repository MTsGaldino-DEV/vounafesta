'use client';

import { ArrowLeft, ArrowRight, CircleCheck } from 'lucide-react';
import Link from 'next/link';
import { useActionState, useState } from 'react';
import { AddToCalendar, type CalendarLinks } from '@/app/components/add-to-calendar';
import { maxNameLength } from '@/lib/invitation';
import { confirmAttendance } from './confirmar/actions';
import s from './formatura-pedagogia.module.css';

// The invitation is individual, so there is no companions step.
const steps = ['Seu nome', 'Revisão'];

export function FormaturaRsvp({ slug, requestId, calendar }: { slug: string; requestId: string; calendar: CalendarLinks }) {
  const [state, submit, pending] = useActionState(confirmAttendance.bind(null, slug, requestId), {});
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const backHref = `/convite/${slug}`;
  const last = step === steps.length - 1;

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
      <Link className="back-link" href={step ? '#' : backHref} onClick={(event) => {
        if (!step) return;
        event.preventDefault();
        setStep(step - 1);
      }}><ArrowLeft size={16} aria-hidden="true" /> {step ? 'Voltar' : 'Voltar ao convite'}</Link>

      <div className={s.progress} aria-hidden="true">
        {steps.map((label, index) => <span key={label} data-done={index <= step} />)}
      </div>
      <p className={s.eyebrow}>Etapa {step + 1} de {steps.length} · {steps[step]}</p>

      {/* Earlier steps only advance; the server action runs on the last one. Native `required` checks each step. */}
      <form action={submit} className="form-stack" onSubmit={(event) => {
        if (last) return;
        event.preventDefault();
        setStep(step + 1);
      }}>
        {step === 0 && (
          <label className="field">Qual é o seu nome?
            <input autoFocus autoComplete="name" placeholder="Seu nome completo" maxLength={maxNameLength} required value={name} onChange={(event) => setName(event.target.value)} />
          </label>
        )}

        {step === 1 && (
          <>
            <dl className={s.details}>
              <div><dt>Nome</dt><dd>{name.trim()}</dd></div>
            </dl>
            <p className={s.note}>Este convite é individual e intransferível.</p>
            <input type="hidden" name="guestName" value={name} />
            {state.error && <p className="form-error" role="alert">{state.error}</p>}
          </>
        )}

        <button className="button button-primary" disabled={pending}>
          {!last ? 'Continuar' : pending ? 'Confirmando…' : 'Confirmar presença'} <ArrowRight size={19} aria-hidden="true" />
        </button>
      </form>
    </div>
  );
}
