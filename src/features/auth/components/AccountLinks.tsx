import { ButtonLink } from '@/components/ui/Button';
import { SubmitButton } from '@/components/ui/SubmitButton';
import { getSession } from '@/lib/auth/session';
import { signOut } from '../actions';

export async function AccountLinks() {
  const session = await getSession();
  if (!session) {
    return (
      <ButtonLink href="/sign-in" variant="secondary" size="sm">
        Entrar
      </ButtonLink>
    );
  }
  return (
    <>
      <ButtonLink href="/account" variant="secondary" size="sm">
        Minha conta
      </ButtonLink>
      <form action={signOut}>
        <SubmitButton variant="ghost" size="sm">
          Sair
        </SubmitButton>
      </form>
    </>
  );
}
