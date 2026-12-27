import type { VariantProps } from 'class-variance-authority'
import { cva } from 'class-variance-authority'

export { default as Button } from './Button.vue'

export const buttonVariants = cva(
  'focus-visible:border-ring focus-visible:ring-ring/50 aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive dark:aria-invalid:border-destructive/50 rounded-md border border-transparent bg-clip-padding text-base font-semibold focus-visible:ring-3 aria-invalid:ring-3 active:not-aria-[haspopup]:translate-y-px [&_svg:not([class*=size-])]:size-4 group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap transition-all outline-none select-none disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0',
  {
    variants: {
      variant: {
        default: 'bg-primary text-primary-foreground hover:bg-primary/80',
        outline: 'border-foreground bg-background hover:bg-muted hover:text-foreground dark:bg-input/30 dark:border-input dark:hover:bg-input/50 aria-expanded:bg-muted aria-expanded:text-foreground',
        secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80 aria-expanded:bg-secondary aria-expanded:text-secondary-foreground',
        ghost: 'hover:bg-muted hover:text-foreground dark:hover:bg-muted/50 aria-expanded:bg-muted aria-expanded:text-foreground',
        // The text deepened toward the page's text, so it clears 4.5:1 on its own tint (as the status badges).
        destructive: 'bg-destructive/10 hover:bg-destructive/20 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/20 text-[color-mix(in_oklab,var(--destructive)_75%,var(--foreground))] focus-visible:border-destructive/40 dark:hover:bg-destructive/30',
        link: 'text-primary underline-offset-4 hover:underline',
        // On a dark or brand surface (a `bg-band` hero, a `tone="band"` Section): the colours come with the surface.
        'band': 'bg-band-foreground text-band hover:bg-band-foreground/85 focus-visible:border-band-foreground focus-visible:ring-band-foreground/50',
        'band-outline': 'border-band-foreground/55 bg-transparent text-band-foreground hover:bg-band-foreground/10 focus-visible:border-band-foreground focus-visible:ring-band-foreground/50',
        'band-ghost': 'text-band-foreground hover:bg-band-foreground/10 focus-visible:border-band-foreground focus-visible:ring-band-foreground/50',
        'highlight': 'bg-highlight text-highlight-foreground hover:bg-highlight/90',
        // On a `bg-primary` surface (`Section tone="primary"`), as the band variants are on a band.
        'on-primary': 'bg-primary-foreground text-primary hover:bg-primary-foreground/90',
        'on-primary-outline': 'border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10',
        'on-primary-ghost': 'text-primary-foreground hover:bg-primary-foreground/10',
      },
      size: {
        'default': 'min-h-[3.125rem] gap-2 px-6 py-2',
        'xs': 'h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs in-data-[slot=button-group]:rounded-md has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&_svg:not([class*=size-])]:size-3',
        'sm': 'min-h-11 gap-1.5 px-4 text-[0.9375rem]',
        'lg': 'min-h-14 gap-2 px-8 text-[1.0625rem]',
        'icon': 'size-12',
        'icon-xs': 'size-6 rounded-[min(var(--radius-md),8px)] in-data-[slot=button-group]:rounded-md [&_svg:not([class*=size-])]:size-3',
        'icon-sm': 'size-8 rounded-[min(var(--radius-md),10px)] in-data-[slot=button-group]:rounded-md',
        'icon-lg': 'size-14',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)
export type ButtonVariants = VariantProps<typeof buttonVariants>
