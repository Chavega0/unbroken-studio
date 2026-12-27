import type { Plugin } from 'vue'
export type Theme = Record<string, unknown>
export declare const createDesignSystem: (theme?: Theme) => Plugin
