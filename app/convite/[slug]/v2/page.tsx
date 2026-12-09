import { notFound } from 'next/navigation';
import { getInvitation } from '@/lib/public-invitation';
import { formaturaSlug } from '../formatura-pedagogia';
import { FormaturaPedagogiaV2 } from '../formatura-pedagogia-v2';

export const metadata = { title: 'Convite', robots: { index: false, follow: false } };

// Alternative layout of the graduation invitation, only for that one invitation.
export default async function InvitationV2Page({ params }: PageProps<'/convite/[slug]/v2'>) {
  const { slug } = await params;
  if (slug !== formaturaSlug) notFound();
  return <FormaturaPedagogiaV2 invitation={await getInvitation(slug)} slug={slug} />;
}
