import { signOut } from '../actions';
import { Alert } from '@/components/ui/Alert';
import { SubmitButton } from '@/components/ui/SubmitButton';
import styles from './AccountMissing.module.css';

export function AccountMissing() {
  return (
    <div className={styles.missing}>
      <Alert tone="warning" title="Conta não encontrada">
        <p>Não encontramos os dados desta conta. Entre de novo para continuar.</p>
      </Alert>
      <form action={signOut}>
        <SubmitButton variant="secondary">Sair</SubmitButton>
      </form>
    </div>
  );
}
