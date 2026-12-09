import { ArrowRight, CalendarDays, GraduationCap, MapPin, Shirt } from 'lucide-react';
import Link from 'next/link';
import { AddToCalendar } from '@/app/components/add-to-calendar';
import { SiteHeader } from '@/app/components/site-header';
import { calendarLinks } from '@/lib/calendar';
import { invitationSchedule, type Invitation } from '@/lib/invitation';
import { coverUrl } from '@/lib/supabase';
import s from './formatura-pedagogia.module.css';

// Custom layout for one client's invitation. Title, date and photo still come from the
// organizer panel; only the texts below are fixed here.
export const formaturaSlug = '301f79c4-05a7-4877-bd71-01e8b20657ca';

const venue = 'Jardins Organização de Festas';
const shortAddress = 'R. Afonso Pena, 1702 - Esplanada';
const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(`${shortAddress}, Governador Valadares - MG, 35020-010`)}`;

export function FormaturaShell({ slug, wide = false, children }: { slug: string; wide?: boolean; children: React.ReactNode }) {
  return (
    <div className={s.page}>
      <SiteHeader homeHref={`/convite/${slug}`} />
      <main className={wide ? s.split : s.card}>{children}</main>
    </div>
  );
}

export function FormaturaPedagogia({ invitation, slug }: { invitation: Invitation; slug: string }) {
  const schedule = invitationSchedule(invitation);
  const photo = invitation.cover_path && coverUrl(invitation.cover_path);

  // Over the photo when there is one, otherwise inside the text column.
  const details = (
    <dl className={photo ? `${s.details} ${s.glass}` : s.details}>
      {schedule && <div><dt><CalendarDays size={15} aria-hidden="true" /> Quando</dt><dd>{schedule}</dd></div>}
      <div>
        <dt><MapPin size={15} aria-hidden="true" /> Onde</dt>
        <dd>
          {venue}<br />
          <a href={mapsUrl} target="_blank" rel="noopener noreferrer">{shortAddress}</a>
        </dd>
      </div>
      <div><dt><Shirt size={15} aria-hidden="true" /> Traje</dt><dd>Social</dd></div>
    </dl>
  );

  return (
    <FormaturaShell slug={slug} wide={Boolean(photo)}>
      {photo && (
        <figure className={s.media}>
          <img className={s.photo} src={photo} alt="Foto da formanda" />
          <figcaption className={s.welcome}><span aria-hidden="true" /> Você está convidado</figcaption>
          {details}
        </figure>
      )}

      <div className={s.content}>
        <div className={s.inner}>
          <blockquote className={s.verse}>
            <p>“Entregue o seu caminho ao Senhor; confie nele, e ele agirá.”</p>
            <cite>Salmos 37:5</cite>
          </blockquote>

          <p className={s.eyebrow}><GraduationCap size={16} aria-hidden="true" /> Pedagogia</p>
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

          {!photo && details}

          <Link className="button button-primary invite-cta" href={`/convite/${slug}/confirmar`}>
            Confirmar presença <ArrowRight size={19} aria-hidden="true" />
          </Link>
          <p className={s.note}>Convite individual e intransferível.</p>
          <AddToCalendar links={calendarLinks(invitation, slug)} />
        </div>
      </div>
    </FormaturaShell>
  );
}
