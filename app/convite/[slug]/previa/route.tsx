import { notFound } from 'next/navigation';
import { ImageResponse } from 'next/og';
import { invitationSchedule } from '@/lib/invitation';
import { getInvitation } from '@/lib/public-invitation';
import { coverUrl } from '@/lib/supabase';
import { formaturaSlug } from '../formatura-config';

// Covers are stored as WebP, which the card renderer cannot read, so convert to JPEG first.
// ponytail: sharp comes with Next (optional dependency, present on Vercel); without it the card is text-only.
async function jpegPhoto(url: string) {
  try {
    const response = await fetch(url);
    if (!response.ok) return null;
    const { default: sharp } = await import('sharp');
    const jpeg = await sharp(Buffer.from(await response.arrayBuffer())).resize(470, 630, { fit: 'cover', position: 'north' }).jpeg({ quality: 85 }).toBuffer();
    return jpeg.buffer.slice(jpeg.byteOffset, jpeg.byteOffset + jpeg.byteLength);
  } catch {
    return null;
  }
}

// 1200x630 PNG card used as the WhatsApp/link preview of the graduation invitation:
// her photo on the left, the invitation text on navy on the right. PNG works in every app.
export async function GET(_request: Request, { params }: RouteContext<'/convite/[slug]/previa'>) {
  const { slug } = await params;
  if (slug !== formaturaSlug) notFound();
  const invitation = await getInvitation(slug);
  const photo = invitation.cover_path ? await jpegPhoto(coverUrl(invitation.cover_path)) : null;
  const gold = '#e2c784';
  const ivory = '#f3ead6';

  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0f1b2d' }}>
        {/* @ts-expect-error Satori accepts an ArrayBuffer as img src */}
        {photo && <img src={photo} width={470} height={630} />}
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center', flex: 1, padding: '0 64px', color: ivory, borderLeft: `4px solid ${gold}` }}>
          <div style={{ fontSize: 26, letterSpacing: 8, color: gold, fontWeight: 700 }}>PEDAGOGIA</div>
          <div style={{ fontSize: 84, lineHeight: 1.05, marginTop: 18, fontWeight: 700 }}>Baile de Formatura</div>
          <div style={{ fontSize: 40, marginTop: 14, color: gold }}>Marina</div>
          <div style={{ fontSize: 30, marginTop: 40, color: '#f3ead6cc' }}>{invitationSchedule(invitation)}</div>
          <div style={{ fontSize: 26, marginTop: 10, color: '#f3ead6aa' }}>Jardins Organização de Festas</div>
        </div>
      </div>
    ),
    { width: 1200, height: 630, headers: { 'Cache-Control': 'public, max-age=3600' } },
  );
}
