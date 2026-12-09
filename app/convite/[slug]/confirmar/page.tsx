import { randomUUID } from 'node:crypto';
import { InvitationScreen } from '@/app/components/invitation-screen';
import { calendarLinks } from '@/lib/calendar';
import { demoSlug } from '@/lib/invitation';
import { getInvitation } from '@/lib/public-invitation';
import { calendarInvitation, formaturaSlug } from '../formatura-config';
import { FormaturaShell } from '../formatura-pedagogia';
import { FormaturaRsvp } from '../formatura-rsvp';
import { RsvpForm } from './rsvp-form';

export const metadata = { title: 'Confirmar presença', robots: { index: false, follow: false } };

export default async function ConfirmPage({ params }: PageProps<'/convite/[slug]/confirmar'>) {
  const { slug } = await params;
  const invitation = await getInvitation(slug);
  const demo = slug === demoSlug;
  if (slug === formaturaSlug) {
    return (
      <FormaturaShell slug={slug}>
        <FormaturaRsvp slug={slug} requestId={randomUUID()} calendar={calendarLinks(calendarInvitation(slug, invitation), slug)} />
      </FormaturaShell>
    );
  }
  return (
    <InvitationScreen invitation={invitation} slug={slug} demo={demo}>
      <RsvpForm slug={slug} requestId={randomUUID()} demo={demo} calendar={calendarLinks(invitation, slug)} />
    </InvitationScreen>
  );
}
