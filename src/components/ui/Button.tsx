import Link, { type LinkProps } from 'next/link';
import type { ButtonHTMLAttributes, ReactNode } from 'react';
import styles from './Button.module.css';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

interface StyleProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
  block?: boolean;
}

export function buttonClassName({
  variant = 'primary',
  size = 'md',
  block = false,
  loading = false,
  className,
}: StyleProps & { loading?: boolean; className?: string }) {
  return [
    styles.button,
    styles[variant],
    styles[size],
    block && styles.block,
    loading && styles.loading,
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement>, StyleProps {
  loading?: boolean;
}

export function Button({
  variant,
  size,
  block,
  loading = false,
  disabled,
  className,
  type = 'button',
  children,
  ...rest
}: ButtonProps) {
  return (
    <button
      {...rest}
      type={type}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      className={buttonClassName({ variant, size, block, loading, className })}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      <span className={styles.content}>{children}</span>
    </button>
  );
}

interface ButtonLinkProps<T extends string> extends StyleProps {
  href: LinkProps<T>['href'];
  className?: string;
  'aria-label'?: string;
  children: ReactNode;
}

export function ButtonLink<T extends string>({
  href,
  variant,
  size,
  block,
  className,
  children,
  'aria-label': ariaLabel,
}: ButtonLinkProps<T>) {
  return (
    <Link
      href={href}
      aria-label={ariaLabel}
      className={buttonClassName({ variant, size, block, className })}
    >
      {children}
    </Link>
  );
}
