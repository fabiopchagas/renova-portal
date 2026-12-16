export const normalizeSpaces = (text: string | null | undefined) =>
  text?.replace(/\u00a0/g, ' ') ?? '';
