import { readdirSync } from 'node:fs'

import { mount } from '@vue/test-utils'
import { expect, it } from 'vitest'

import ExerciseImage from '@/components/domain/exercise/ExerciseImage.vue'
import templates from '@/db/data/exercises.json'

const props = { imageSrc: '/media/LMGXZn8.webp', name: 'Exercise' }

it('ships one WebP per seeded exercise with the exact filename casing', () => {
  const files = new Set(readdirSync('public/media'))
  expect(files).toEqual(new Set(templates.map(({ uid }) => `${uid}.webp`)))
  expect(templates.filter((item) => item.imageSrc !== `/media/${item.uid}.webp`)).toEqual([])
})

it('shows an icon for empty thumbnails and a placeholder in a full-size header', async () => {
  const wrapper = mount(ExerciseImage, { props: { name: 'Exercise' } })
  expect(wrapper.find('svg').exists()).toBe(true)
  expect(wrapper.classes()).toContain('w-12')
  await wrapper.setProps({ size: 'fill' })
  expect(wrapper.attributes('src')).toBe('/default_img.png')
  expect(wrapper.classes()).toContain('w-full')
  expect(wrapper.classes()).not.toContain('object-cover')
})

it('renders immediately and falls back directly to the placeholder', async () => {
  const wrapper = mount(ExerciseImage, { props })
  expect(wrapper.attributes('alt')).toBe('Exercise')
  expect(wrapper.attributes('src')).toBe('/media/LMGXZn8.webp')
  await wrapper.trigger('error')
  expect(wrapper.attributes('src')).toBe('/default_img.png')
  await wrapper.trigger('error')
  expect(wrapper.attributes('src')).toBe('/default_img.png')
  await wrapper.setProps({ imageSrc: '/media/new_exercise-42.webp' })
  expect(wrapper.attributes('src')).toBe('/media/new_exercise-42.webp')
  await wrapper.trigger('error')
  expect(wrapper.attributes('src')).toBe('/default_img.png')
  await wrapper.setProps({ imageSrc: props.imageSrc })
  expect(wrapper.attributes('src')).toBe(props.imageSrc)
})

it('keeps uploaded images local and never renders remote image URLs', async () => {
  const wrapper = mount(ExerciseImage, { props })
  await wrapper.setProps({ imageSrc: 'data:image/png;base64,abc' })
  expect(wrapper.attributes('src')).toBe('data:image/png;base64,abc')
  await wrapper.setProps({ imageSrc: 'https://example.com/image.jpg' })
  expect(wrapper.attributes('src')).toBe('/default_img.png')
})
