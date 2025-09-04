/**
 * App-specific theme configuration
 * Defines the main color scheme for the fitness tracker app
 */

// Type definitions
export interface ThemeColor {
  main: string
  hover: string
  light: string
  dark: string
  bg: string
  bgHover: string
  text: string
  border: string
}

export interface AppTheme {
  primary: ThemeColor
  accent: ThemeColor
  status: {
    success: string
    warning: string
    error: string
    info: string
  }
  background: {
    primary: string
    secondary: string
    card: string
    cardHover: string
  }
  text: {
    primary: string
    secondary: string
    muted: string
  }
}

export type ButtonVariant = 'primary' | 'secondary' | 'accent'
export type ButtonSize = 'sm' | 'md' | 'lg'

export const appTheme: AppTheme = {
  // Primary action color (blue)
  primary: {
    main: 'blue-500',
    hover: 'blue-600',
    light: 'blue-400',
    dark: 'blue-700',
    bg: 'bg-blue-500',
    bgHover: 'bg-blue-600',
    text: 'text-blue-500',
    border: 'border-blue-500',
  },

  // Accent color (darker purple)
  accent: {
    main: 'purple-700',
    hover: 'purple-600',
    light: 'purple-500',
    dark: 'purple-800',
    bg: 'bg-purple-700',
    bgHover: 'bg-purple-600',
    text: 'text-purple-700',
    border: 'border-purple-700',
  },

  // Status colors
  status: {
    success: 'green',
    warning: 'yellow',
    error: 'red',
    info: 'blue',
  },

  // Background colors
  background: {
    primary: 'bg-gray-900',
    secondary: 'bg-gray-800',
    card: 'bg-gray-800',
    cardHover: 'bg-gray-700',
  },

  // Text colors
  text: {
    primary: 'text-white',
    secondary: 'text-gray-400',
    muted: 'text-gray-500',
  },
}

/**
 * Get app-specific color classes
 * @param type - primary, accent, status
 * @param variant - main, hover, light, dark
 * @returns Tailwind CSS class
 */
export function getAppColor(type: keyof AppTheme, variant: string = 'main'): string {
  const themeSection = appTheme[type]
  if (typeof themeSection === 'object' && variant in themeSection) {
    return (themeSection as any)[variant]
  }
  return appTheme.primary.main
}

/**
 * Get button classes for app theme
 * @param variant - primary, secondary, accent
 * @param size - sm, md, lg
 * @returns Complete button CSS classes
 */
export function getAppButtonClasses(
  variant: ButtonVariant = 'primary',
  size: ButtonSize = 'md',
): string {
  const baseClasses = 'font-medium rounded-md transition-colors shadow-lg'

  const sizeClasses: Record<ButtonSize, string> = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-filters',
  }

  const variantClasses: Record<ButtonVariant, string> = {
    primary: `bg-blue-500 hover:bg-blue-600 text-white shadow-blue-500/25`,
    secondary: `bg-gray-700 hover:bg-gray-600 text-gray-300 border border-purple-700/30 hover:border-purple-600/50`,
    accent: `bg-purple-700 hover:bg-purple-600 text-white shadow-purple-700/25`,
  }

  return `${baseClasses} ${sizeClasses[size]} ${variantClasses[variant]}`
}
