import { cache } from 'react';
import { InvitationIntro, InvitationScreen } from '@/app/components/invitation-screen';
import { calendarLinks } from '@/lib/calendar';
import { demoSlug } from '@/lib/invitation';
import { getInvitation } from '@/lib/public-invitation';
import { formaturaSlug } from './formatura-config';
import { FormaturaPedagogia, formaturaMetadata } from './formatura-pedagogia';

// Metadata and the page share one lookup per request.
const loadInvitation = cache(getInvitation);

export async function generateMetadata({ params }: PageProps<'/convite/[slug]'>) {
  const { slug } = await params;
  if (slug === formaturaSlug) return formaturaMetadata(await loadInvitation(slug));
  return { title: 'Convite', robots: { index: false, follow: false } };
}

export default async function InvitationPage({ params }: PageProps<'/convite/[slug]'>) {
  const { slug } = await params;
  const invitation = await loadInvitation(slug);
  if (slug === formaturaSlug) return <FormaturaPedagogia invitation={invitation} slug={slug} />;
  return (
    <InvitationScreen invitation={invitation} slug={slug} demo={slug === demoSlug}>
      <InvitationIntro demo={slug === demoSlug} confirmHref={`/convite/${slug}/confirmar`} calendar={calendarLinks(invitation, slug)} />
    </InvitationScreen>
  );
}
