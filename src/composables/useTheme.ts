/**
 * Theme composable for managing semantic color schemes
 * Provides consistent semantic color mapping for buttons, cards, and UI elements
 * Uses CSS custom properties for theme-aware colors
 */

// Type definitions
export type ButtonVariant = 'primary' | 'secondary' | 'ghost'
export type ButtonIntent =
  | 'default'
  | 'secondary'
  | 'danger'
  | 'success'
  | 'warning'
  | 'info'
  | 'neutral'
export type CardVariant =
  | 'default'
  | 'primary'
  | 'secondary'
  | 'danger'
  | 'success'
  | 'warning'
  | 'info'

export interface CardColors {
  bg: string
  border: string
  text: string
  icon: string
  descText: string
}

/**
 * Composable function to use theme colors
 * @returns Theme utilities and semantic color mappings
 */
export function useTheme() {
  /**
   * Get primary button classes (filled style)
   * Uses accent-primary colors by default, status colors for intents
   */
  const getPrimaryButtonClasses = (intent: ButtonIntent = 'default'): string => {
    switch (intent) {
      case 'secondary':
        return `bg-accent-secondary text-on-accent hover:bg-accent-secondary-hover disabled:bg-accent-secondary/70`
      case 'danger':
        return `bg-danger text-on-accent hover:bg-danger-hover disabled:bg-danger/70`
      case 'success':
        return `bg-success text-on-accent hover:bg-success-hover disabled:bg-success/70`
      case 'warning':
        return `bg-warning text-on-accent hover:bg-warning-hover disabled:bg-warning/70`
      case 'info':
        return `bg-info text-on-accent hover:bg-info-hover disabled:bg-info/70`
      case 'neutral':
        return `bg-surface text-secondary hover:bg-elevated disabled:bg-surface/70 border border-default`
      case 'default':
      default:
        return `bg-accent text-on-accent hover:bg-accent-hover disabled:bg-accent/70`
    }
  }

  /**
   * Get secondary button classes (outlined/subtle style)
   * Uses subtle backgrounds with colored text
   */
  const getSecondaryButtonClasses = (intent: ButtonIntent = 'default'): string => {
    switch (intent) {
      case 'secondary':
        return `bg-accent-secondary-muted text-accent-secondary hover:bg-accent-secondary-subtle disabled:bg-accent-secondary-muted border border-accent-secondary-subtle`
      case 'danger':
        return `bg-danger-muted text-danger-text hover:bg-danger-subtle disabled:bg-danger-muted border border-danger-subtle`
      case 'success':
        return `bg-success-muted text-success-text hover:bg-success-subtle disabled:bg-success-muted border border-success-subtle`
      case 'warning':
        return `bg-warning-muted text-warning-text hover:bg-warning-subtle disabled:bg-warning-muted border border-warning-subtle`
      case 'info':
        return `bg-info-muted text-info-text disabled:bg-info-muted border border-info-subtle`
      case 'neutral':
        return `bg-surface text-secondary hover:bg-elevated disabled:bg-surface/70 border border-default`
      case 'default':
      default:
        return `bg-accent-muted text-accent-stats hover:bg-accent-subtle disabled:bg-accent-muted border border-accent-subtle`
    }
  }

  /**
   * Get ghost button classes (transparent background)
   */
  const getGhostButtonClasses = (intent: ButtonIntent = 'default'): string => {
    const baseClasses = 'border-transparent bg-transparent'

    switch (intent) {
      case 'secondary':
        return `${baseClasses} text-accent-secondary hover:bg-accent-secondary-muted`
      case 'danger':
        return `${baseClasses} text-danger-text hover:text-danger-hover hover:bg-danger-muted`
      case 'success':
        return `${baseClasses} text-success hover:bg-success-muted`
      case 'warning':
        return `${baseClasses} text-warning hover:bg-warning-muted`
      case 'info':
        return `${baseClasses} text-info hover:bg-info-muted`
      case 'neutral':
        return `${baseClasses} text-muted hover:text-secondary hover:bg-hover`
      case 'default':
      default:
        return `${baseClasses} text-accent hover:bg-accent-muted`
    }
  }

  /**
   * Get button classes based on variant and intent
   * Main entry point for button styling
   */
  const getButtonClasses = (
    variant: ButtonVariant = 'primary',
    intent: ButtonIntent = 'default',
  ): string => {
    switch (variant) {
      case 'secondary':
        return getSecondaryButtonClasses(intent)
      case 'ghost':
        return getGhostButtonClasses(intent)
      case 'primary':
      default:
        return getPrimaryButtonClasses(intent)
    }
  }

  /**
   * Get card color scheme
   * Maps semantic variants to card color classes
   */
  const getCardColors = (variant: CardVariant = 'default'): CardColors => {
    switch (variant) {
      case 'primary':
        return {
          bg: 'bg-accent-muted',
          border: 'border-accent',
          text: 'text-accent',
          icon: 'text-accent',
          descText: 'text-accent-hover',
        }
      case 'secondary':
        return {
          bg: 'bg-accent-secondary-muted',
          border: 'border-accent-secondary',
          text: 'text-accent-secondary',
          icon: 'text-accent-secondary',
          descText: 'text-accent-secondary-hover',
        }
      case 'danger':
        return {
          bg: 'bg-danger-muted',
          border: 'border-danger',
          text: 'text-danger',
          icon: 'text-danger',
          descText: 'text-danger-hover',
        }
      case 'success':
        return {
          bg: 'bg-success-muted',
          border: 'border-success',
          text: 'text-success',
          icon: 'text-success',
          descText: 'text-success-hover',
        }
      case 'warning':
        return {
          bg: 'bg-warning-muted',
          border: 'border-warning',
          text: 'text-warning',
          icon: 'text-warning',
          descText: 'text-warning-hover',
        }
      case 'info':
        return {
          bg: 'bg-info-muted',
          border: 'border-info',
          text: 'text-info',
          icon: 'text-info',
          descText: 'text-info-hover',
        }
      case 'default':
      default:
        return {
          bg: 'bg-surface',
          border: 'border-default',
          text: 'text-primary',
          icon: 'text-muted',
          descText: 'text-secondary',
        }
    }
  }

  /**
   * Get available button intents
   */
  const getAvailableIntents = (): ButtonIntent[] => {
    return ['default', 'danger', 'success', 'warning', 'info']
  }

  /**
   * Get available button variants
   */
  const getAvailableVariants = (): ButtonVariant[] => {
    return ['primary', 'secondary', 'ghost']
  }

  return {
    // Main button class generator
    getButtonClasses,

    // Specific button style generators
    getPrimaryButtonClasses,
    getSecondaryButtonClasses,
    getGhostButtonClasses,

    // Card colors
    getCardColors,

    // Utilities
    getAvailableIntents,
    getAvailableVariants,
  }
}
