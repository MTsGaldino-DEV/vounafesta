import { ArrowRight, CalendarDays, GraduationCap, MapPin, Shirt } from 'lucide-react';
import Link from 'next/link';
import { AddToCalendar } from '@/app/components/add-to-calendar';
import { SiteHeader } from '@/app/components/site-header';
import { calendarLinks } from '@/lib/calendar';
import { invitationSchedule, type Invitation } from '@/lib/invitation';
import { coverUrl } from '@/lib/supabase';
import s from './formatura-pedagogia.module.css';

// Custom layout for one client's invitation. Title, date, place and photo still come from the
// organizer panel; only the texts below are fixed here.
export const formaturaSlug = '301f79c4-05a7-4877-bd71-01e8b20657ca';

const address = 'R. Afonso Pena, 1702 - Esplanada, Governador Valadares - MG, 35020-010';
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(address)}`;

export function FormaturaShell({ slug, children }: { slug: string; children: React.ReactNode }) {
  return (
    <div className={s.page}>
      <SiteHeader homeHref={`/convite/${slug}`} />
      <main className={s.card}>{children}</main>
    </div>
  );
}

export function FormaturaPedagogia({ invitation, slug }: { invitation: Invitation; slug: string }) {
  const schedule = invitationSchedule(invitation);
  return (
    <FormaturaShell slug={slug}>
        {/* Printed-invitation order: verse as epigraph, photo, name, then the graduate's words. */}
        <blockquote className={s.verse}>
          <p>“Entregue o seu caminho ao Senhor; confie nele, e ele agirá.”</p>
          <cite>Salmos 37:5</cite>
        </blockquote>

        {invitation.cover_path && <img className={s.photo} src={coverUrl(invitation.cover_path)} alt="Foto da formanda" />}

        <p className={s.eyebrow}><GraduationCap size={16} aria-hidden="true" /> Baile de formatura · Pedagogia</p>
        <h1 className={s.title}>{invitation.title}</h1>

        <section className={s.dedication} aria-label="Palavras da formanda">
          <span className={s.ornament} aria-hidden="true">✦</span>
          <p>
            Desde o início, este sonho foi consagrado a Deus. Nada foi feito no escuro, pois a Sua luz guiou cada passo.
            Se hoje chego até aqui, é porque Ele segurou na minha mão todos os dias, conhece os sonhos do meu coração e
            não me deixou desistir. Sou grata a Ele por me sustentar e a mim, por ter escolhido continuar firme até o fim.
          </p>
          <p className={s.closing}>Até aqui o Senhor me ajudou!</p>
        </section>

        <dl className={s.details}>
          {schedule && (
            <div><dt><CalendarDays size={17} aria-hidden="true" /> Quando</dt><dd>{schedule}</dd></div>
          )}
          <div>
            <dt><MapPin size={17} aria-hidden="true" /> Onde</dt>
            <dd>
              {invitation.location && <>{invitation.location}<br /></>}
              <a href={mapsUrl} target="_blank" rel="noopener noreferrer">{address}</a>
            </dd>
          </div>
          <div><dt><Shirt size={17} aria-hidden="true" /> Traje</dt><dd>Social</dd></div>
        </dl>
        <p className={s.note}>Convite individual e intransferível.</p>

        <Link className="button button-primary invite-cta" href={`/convite/${slug}/confirmar`}>
          Confirmar presença <ArrowRight size={19} aria-hidden="true" />
        </Link>
        <AddToCalendar links={calendarLinks(invitation, slug)} />
    </FormaturaShell>
  );
}
