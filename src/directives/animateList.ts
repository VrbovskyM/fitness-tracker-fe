import { nextTick } from 'vue'
import type { ObjectDirective } from 'vue'

export const vAnimateList: ObjectDirective<HTMLElement, number | undefined> = {
  async beforeUpdate(list, { value, oldValue }): Promise<void> {
    if (
      value === oldValue ||
      !list.animate ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return
    }

    const positions = new Map(
      Array.from(list.children, (item) => [item, item.getBoundingClientRect().top]),
    )
    await nextTick()

    for (const item of list.children) {
      const top = positions.get(item)
      const offset = top === undefined ? -8 : top - item.getBoundingClientRect().top
      if (!offset) continue
      item.animate(
        [{ transform: `translateY(${offset}px)`, opacity: top === undefined ? 0 : 1 }, {}],
        { duration: 200, easing: 'ease-out' },
      )
    }
  },
}
