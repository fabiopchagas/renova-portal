import type { ReactNode } from 'react';
import { prerender } from 'react-dom/static';

export async function renderPage(page: ReactNode) {
  const errors: unknown[] = [];
  const { prelude } = await prerender(page, { onError: (error) => void errors.push(error) });
  if (errors.length) throw errors[0];
  document.body.innerHTML = await new Response(prelude).text();
}
