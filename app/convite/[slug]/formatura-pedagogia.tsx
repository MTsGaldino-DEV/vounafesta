import type { Metadata } from 'next';
import { ArrowRight, ChevronDown, GraduationCap, MapPin, Shirt } from 'lucide-react';
import Link from 'next/link';
import { AddToCalendar } from '@/app/components/add-to-calendar';
import { SiteHeader } from '@/app/components/site-header';
import { calendarLinks } from '@/lib/calendar';
import { invitationSchedule, type Invitation } from '@/lib/invitation';
import { coverUrl } from '@/lib/supabase';
import { calendarInvitation, formaturaPath } from './formatura-config';
import s from './formatura-pedagogia.module.css';

const venue = 'Jardins Organização de Festas';
const shortAddress = 'R. Afonso Pena, 1702 - Esplanada';
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shortAddress}, Governador Valadares - MG, 35020-010`)}`;

// Confirmation page keeps the site header and the narrow paper card.
export function FormaturaShell({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <div className={s.page}>
      <SiteHeader homeHref={formaturaPath} />
      <main className={s.card}>{children}</main>
    </div>
  );
}

// Link preview in WhatsApp and other apps: her name, the date and her photo instead of the site's generic text.
export function formaturaMetadata(invitation: Invitation): Metadata {
  const title = 'Baile de Formatura - Marina';
  const details = [invitationSchedule(invitation), venue].filter(Boolean).join(' · ');
  const description = `Com muita alegria, convido você para celebrar comigo! ${details}`;
  return {
    title: { absolute: title },
    description,
    // PNG card drawn by ./previa (photo + text); relative URLs resolve against the deployment address.
    openGraph: { title, description, type: 'website', locale: 'pt_BR', images: [{ url: `${formaturaPath}/previa`, width: 1200, height: 630, alt: title }] },
    robots: { index: false, follow: false },
  };
}

function dateParts(eventDate: string) {
  const date = new Date(`${eventDate}T00:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat('pt-BR', { ...options, timeZone: 'UTC' }).format(date);
  return { weekday: part({ weekday: 'long' }), day: part({ day: 'numeric' }), month: part({ month: 'long' }), year: part({ year: 'numeric' }) };
}

export function FormaturaPedagogia({ invitation, slug }: { invitation: Invitation; slug: string }) {
  const photo = invitation.cover_path && coverUrl(invitation.cover_path);
  const date = invitation.event_date && dateParts(invitation.event_date);
  const time = invitationSchedule({ event_date: null, event_time: invitation.event_time });

  return (
    <div className={s.page}>
      <main className={s.invite}>
        {/* 1. Opening: her photo fading into the navy night, then the invitation itself. */}
        <header className={s.hero}>
          {photo && <img className={s.photo} src={photo} alt="Foto da formanda" />}
          <div className={s.heroText}>
            <p className={s.eyebrow}><GraduationCap size={16} aria-hidden="true" /> Pedagogia</p>
            <h1 className={s.title}>{invitation.title}</h1>
            <p className={s.kicker}>Com muita alegria, convido você para celebrar comigo</p>
            <a className={s.scrollHint} href="#versiculo" aria-label="Ir para a próxima parte do convite">
              <ChevronDown size={22} aria-hidden="true" />
            </a>
          </div>
        </header>

        {/* 2. The verse on its own, a breath between the opening and her words. */}
        <blockquote id="versiculo" className={s.verse}>
          <p>“Entregue o seu caminho ao Senhor; confie nele, e ele agirá.”</p>
          <cite>Salmos 37:5</cite>
        </blockquote>

        <div className={s.paper}>
          {/* 3. Her words. */}
          <section className={`${s.dedication} ${s.reveal}`} aria-label="Palavras da formanda">
            <p>
              Desde o início, este sonho foi consagrado a Deus. Nada foi feito no escuro, pois a Sua luz guiou cada passo.
              Se hoje chego até aqui, é porque Ele segurou na minha mão todos os dias, conhece os sonhos do meu coração e
              não me deixou desistir. Sou grata a Ele por me sustentar e a mim, por ter escolhido continuar firme até o fim.
            </p>
            <p className={s.closing}>Até aqui o Senhor me ajudou!</p>
          </section>

          {/* 4. Details laid out like a printed ticket. */}
          <section className={`${s.ticket} ${s.reveal}`} aria-label="Data e local">
            {date && (
              <div className={s.date}>
                <span>{date.weekday}</span>
                <strong>{date.day}</strong>
                <span>{date.month}</span>
              </div>
            )}
            {(date || time) && <p className={s.time}>{[date && date.year, time && `às ${time}`].filter(Boolean).join(' · ')}</p>}
            <span className={s.ornament} aria-hidden="true">✦</span>
            <p className={s.venue}>{venue}</p>
            <p className={s.address}>{shortAddress}</p>
            <a className={s.map} href={mapsUrl} target="_blank" rel="noopener noreferrer"><MapPin size={15} aria-hidden="true" /> Ver no mapa</a>
            <p className={s.dress}>
              <span><Shirt size={14} aria-hidden="true" /> Traje</span>
              <strong>Social</strong>
            </p>
          </section>

          <AddToCalendar links={calendarLinks(calendarInvitation(slug, invitation), slug)} />
          <p className={s.note}>Convite individual e intransferível.</p>
        </div>

        {/* 5. Always within reach on the phone; settles at the end of the invitation. */}
        <div className={s.ctaBar}>
          <Link className="button button-primary invite-cta" href={`${formaturaPath}/confirmar`}>
            Confirmar presença <ArrowRight size={19} aria-hidden="true" />
          </Link>
        </div>
      </main>
    </div>
  );
}
