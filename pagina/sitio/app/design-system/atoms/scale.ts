/** The spacing and type scales atoms offer. One place, so every atom steps the same way. */
export const GAP = { none: 'gap-0', xs: 'gap-1', sm: 'gap-2', md: 'gap-4', lg: 'gap-6', xl: 'gap-10' } as const
export type Gap = keyof typeof GAP

export const HEADING = {
  1: 'text-4xl leading-[1.08] sm:text-5xl lg:text-6xl font-extrabold tracking-[-0.02em]',
  2: 'text-3xl leading-[1.12] sm:text-4xl font-extrabold tracking-[-0.015em]',
  3: 'text-xl leading-snug font-extrabold tracking-[-0.01em]',
  4: 'text-base leading-snug font-extrabold',
} as const
export type HeadingLevel = keyof typeof HEADING

/** Los títulos grandes. El tamaño va antes que el interlineado: si no, el tamaño lo borra. */
export const TITULAR = {
  pagina: 'text-[clamp(2.75rem,14.5vw,5.5rem)] sm:text-[5.5rem] lg:text-[clamp(5.5rem,8.4vw,8rem)] leading-[0.94] tracking-[-0.04em]',
  largo: 'text-[clamp(2.125rem,11vw,4.25rem)] sm:text-[4.25rem] lg:text-[clamp(4.25rem,6vw,6rem)] leading-[0.95] tracking-[-0.04em]',
  palabra: 'text-[clamp(2.125rem,11vw,4.25rem)] sm:text-[4.25rem] lg:text-[clamp(5rem,7.6vw,7.25rem)] leading-[0.95] tracking-[-0.04em]',
  llegada: 'text-[clamp(2.25rem,12vw,4.5rem)] sm:text-[4.5rem] lg:text-[clamp(4.5rem,6.6vw,6.5rem)] leading-[0.94] tracking-[-0.04em]',
  llegadaLargo: 'text-[clamp(1.9rem,9.8vw,3.5rem)] sm:text-[3.75rem] lg:text-[clamp(4rem,5.5vw,5.5rem)] leading-[0.96] tracking-[-0.04em]',
  seccion: 'text-[clamp(2.125rem,11.4vw,4rem)] sm:text-[4rem] lg:text-[clamp(4rem,5.8vw,5.75rem)] leading-[0.98] tracking-[-0.035em]',
  frase: 'text-[clamp(2.5rem,13vw,5rem)] sm:text-[5rem] lg:text-[clamp(5rem,8.4vw,8rem)] leading-[0.94] tracking-[-0.04em]',
} as const

export const TEXT_SIZE = { xs: 'text-xs', sm: 'text-[0.9375rem] leading-normal', base: 'text-base leading-relaxed', lg: 'text-lg leading-relaxed', xl: 'text-xl leading-relaxed' } as const
/** `default` inherits: the page's text (body), or a toned `Section`'s, so plain text reads on a band too. */
export const TEXT_TONE = { default: '', muted: 'text-muted-foreground', destructive: 'text-destructive font-semibold' } as const

export const ICON_SIZE = { xs: 'size-3', sm: 'size-4', md: 'size-5', lg: 'size-6', xl: 'size-8' } as const
