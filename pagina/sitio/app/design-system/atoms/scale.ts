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

export const TEXT_SIZE = { xs: 'text-xs', sm: 'text-[0.9375rem] leading-normal', base: 'text-base leading-relaxed', lg: 'text-lg leading-relaxed', xl: 'text-xl leading-relaxed' } as const
/** `default` inherits: the page's text (body), or a toned `Section`'s, so plain text reads on a band too. */
export const TEXT_TONE = { default: '', muted: 'text-muted-foreground', destructive: 'text-destructive font-semibold' } as const

export const ICON_SIZE = { xs: 'size-3', sm: 'size-4', md: 'size-5', lg: 'size-6', xl: 'size-8' } as const
