'use client';

import styles from '@/components/layout/StatusPage.module.css';
import { Button, ButtonLink } from '@/components/ui/Button';

export default function ErrorPage({ retry }: { error: unknown; retry: () => void }) {
  return (
    <div className={`container ${styles.page}`}>
      <p className={styles.code}>Erro</p>
      <h1 className={styles.title}>Algo deu errado</h1>
      <p className={styles.text}>
        Não conseguimos carregar esta página agora. Tente de novo em instantes.
      </p>
      <div className={styles.actions}>
        <Button onClick={retry}>Tentar de novo</Button>
        <ButtonLink href="/" variant="secondary">
          Voltar ao início
        </ButtonLink>
      </div>
    </div>
  );
}
