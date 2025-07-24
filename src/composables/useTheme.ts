/**
 * Theme composable for managing color schemes and design tokens
 * Provides consistent color mapping for buttons, cards, and other UI elements
 */

// Type definitions
export interface HighlightCardColors {
  bg: string
  border: string
  text: string
  icon: string
  descText: string
}

export type ColorVariant = 'default' | 'yellow' | 'blue' | 'red' | 'green' | 'purple' | 'orange' | 'teal' | 'pink'
export type ButtonColorVariant = 'blue' | 'red' | 'green' | 'yellow' | 'purple' | 'gray'

export const highlightCardColors: Record<ColorVariant, HighlightCardColors> = {
  default: {
    bg: 'bg-slate-800',
    border: 'border-slate-700',
    text: 'text-slate-100',
    icon: 'text-slate-400',
    descText: 'text-slate-400'
  },
  yellow: {
    bg: 'bg-yellow-900/40',
    border: 'border-yellow-600',
    text: 'text-yellow-300',
    icon: 'text-yellow-500',
    descText: 'text-yellow-300/70'
  },
  blue: {
    bg: 'bg-blue-900/40',
    border: 'border-blue-600',
    text: 'text-blue-300',
    icon: 'text-blue-500',
    descText: 'text-blue-300/70'
  },
  red: {
    bg: 'bg-red-900/40',
    border: 'border-red-600',
    text: 'text-red-300',
    icon: 'text-red-500',
    descText: 'text-red-300/70'
  },
  green: {
    bg: 'bg-green-900/40',
    border: 'border-green-600',
    text: 'text-green-300',
    icon: 'text-green-500',
    descText: 'text-green-300/70'
  },
  purple: {
    bg: 'bg-purple-900/40',
    border: 'border-purple-600',
    text: 'text-purple-300',
    icon: 'text-purple-500',
    descText: 'text-purple-300/70'
  },
  orange: {
    bg: 'bg-orange-900/40',
    border: 'border-orange-600',
    text: 'text-orange-300',
    icon: 'text-orange-500',
    descText: 'text-orange-300/70'
  },
  teal: {
    bg: 'bg-teal-900/40',
    border: 'border-teal-600',
    text: 'text-teal-300',
    icon: 'text-teal-500',
    descText: 'text-teal-300/70'
  },
  pink: {
    bg: 'bg-pink-900/40',
    border: 'border-pink-600',
    text: 'text-pink-300',
    icon: 'text-pink-500',
    descText: 'text-pink-300/70'
  }
}

export const primaryButtonColors: Record<ButtonColorVariant, string> = {
  blue: 'bg-blue-600 text-blue-100 hover:bg-blue-500 disabled:bg-blue-700/70 border border-blue-400/30',
  red: 'bg-red-700 text-red-100 hover:bg-red-600 disabled:bg-red-800/70 border border-red-500/30',
  green: 'bg-emerald-700 text-emerald-100 hover:bg-emerald-600 disabled:bg-emerald-800/70 border border-emerald-500/30',
  yellow: 'bg-amber-700 text-amber-100 hover:bg-amber-600 disabled:bg-amber-800/70 border border-amber-500/30',
  purple: 'bg-purple-700 text-purple-100 hover:bg-purple-600 disabled:bg-purple-800/70 border border-purple-500/30',
  gray: 'bg-slate-700 text-slate-100 hover:bg-slate-600 disabled:bg-slate-800/70 border border-slate-500/30'
}

export const secondaryButtonColors: Record<ButtonColorVariant, string> = {
  blue: 'bg-blue-500/10 text-blue-400 hover:bg-blue-500/20 disabled:bg-blue-500/10 border border-blue-500/30',
  red: 'bg-red-500/10 text-red-400 hover:bg-red-500/20 disabled:bg-red-500/10 border border-red-500/30',
  green: 'bg-green-500/10 text-green-400 hover:bg-green-500/20 disabled:bg-green-500/10 border border-green-500/30',
  yellow: 'bg-yellow-500/10 text-yellow-400 hover:bg-yellow-500/20 disabled:bg-yellow-500/10 border border-yellow-500/30',
  purple: 'bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 disabled:bg-purple-500/10 border border-purple-500/30',
  gray: 'bg-gray-500/10 text-gray-400 hover:bg-gray-500/20 disabled:bg-gray-500/10 border border-gray-500/30'
}

/**
 * Composable function to use theme colors
 * @returns Theme utilities and color maps
 */
export function useTheme() {
  /**
   * Get highlight card color scheme
   * @param color - The color variant
   * @returns Color classes for the card
   */
  const getHighlightCardColors = (color: ColorVariant = 'default'): HighlightCardColors => {
    return highlightCardColors[color] || highlightCardColors.default
  }

  /**
   * Get primary button color scheme
   * @param color - The color variant
   * @returns CSS classes for primary button
   */
  const getPrimaryButtonColors = (color: ButtonColorVariant = 'blue'): string => {
    return primaryButtonColors[color] || primaryButtonColors.blue
  }

  /**
   * Get secondary button color scheme
   * @param color - The color variant
   * @returns CSS classes for secondary button
   */
  const getSecondaryButtonColors = (color: ButtonColorVariant = 'blue'): string => {
    return secondaryButtonColors[color] || secondaryButtonColors.blue
  }

  /**
   * Get available color variants
   * @returns List of available color names
   */
  const getAvailableColors = (): ColorVariant[] => {
    return Object.keys(highlightCardColors).filter(color => color !== 'default') as ColorVariant[]
  }

  return {
    // Color maps
    highlightCardColors,
    primaryButtonColors,
    secondaryButtonColors,
    
    // Utility functions
    getHighlightCardColors,
    getPrimaryButtonColors,
    getSecondaryButtonColors,
    getAvailableColors
  }
}
