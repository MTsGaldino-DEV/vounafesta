import { KeyRound } from 'lucide-react';
import { SiteHeader } from '@/app/components/site-header';
import { requireOrganizerUser } from '@/lib/organizer';
import { LogoutForm, ResetPasswordForm } from '../forms';

export const metadata = { title: 'Nova senha', robots: { index: false, follow: false } };

export default async function ResetPasswordPage() {
  const { mustChangePassword } = await requireOrganizerUser({ allowPendingPassword: true });
  return (
    <>
      <SiteHeader>{mustChangePassword ? <LogoutForm /> : <span />}</SiteHeader>
      <main className="login-layout">
        <section className="surface login-card">
          <span className="login-icon"><KeyRound size={22} aria-hidden="true" /></span>
          {mustChangePassword ? (
            <>
              <h1>Crie sua<br /><em>senha.</em></h1>
              <p className="muted">Este é seu primeiro acesso. Troque a senha provisória por uma senha só sua, com pelo menos 8 caracteres.</p>
            </>
          ) : (
            <>
              <h1>Nova<br /><em>senha.</em></h1>
              <p className="muted">Escolha uma senha com pelo menos 8 caracteres.</p>
            </>
          )}
          <ResetPasswordForm />
        </section>
      </main>
    </>
  );
}
