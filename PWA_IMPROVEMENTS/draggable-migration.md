# Replace vuedraggable and reuse the shared expand transition

Deferred. The owner is open to a maintained Vue 3 drag-and-drop package. No replacement has been chosen.

## Why

The goal is to use Vue's `<TransitionGroup name="expand">` with the [shared styles](../src/assets/transitions.css) when sets are added or removed, while keeping drag-to-reorder working.

With Vue 3.5.18 and `vuedraggable` 4.1.0, using `tag="transition-group"` animated rows but broke dragging. Tests failed when the library tried to set `__draggable_context` on a null element. Moving `type: 'transition-group'` into `componentData` avoided the error but never applied Vue's enter or leave classes. See [issue #180](https://github.com/SortableJS/vue.draggable.next/issues/180) and [proposed fix #145](https://github.com/SortableJS/vue.draggable.next/pull/145).

At the last check, 4.1.0 was the newest official Vue 3 release. Recheck before choosing a replacement. The current [v-animate-list directive](../src/directives/animateList.ts) is a temporary workaround that moves surrounding rows and the Add set button.

## Migration and checks

Start with [ManageExerciseFormView](../src/views/ManageExerciseFormView.vue). Verify that adding, dragging and removing a middle set work together with the shared transition. Remove the last set and add one back. Keep the heading and Add set button outside the draggable items. Check that edited values stay with the correct set and the saved order survives reopening.

Migrate the other three callers while preserving their existing behavior.

- [TrainingPlansView](../src/views/TrainingPlansView.vue) saves plan order when reorder mode ends.
- [TrainingPlanDetailView](../src/views/TrainingPlanDetailView.vue) reorders exercises for the active day using drag handles.
- [ManageExerciseDaysForm](../src/components/domain/exercise-day/ManageExerciseDaysForm.vue) edits a local list of days. Preserve save, cancel and pending deletion behavior.

Check touch and mouse dragging, scrolling, input focus and reduced motion. Update affected tests and drag stubs. Once all four callers work, remove `vuedraggable` and `v-animate-list`, update the lockfile and replace the directive guidance in [AGENTS.md](../AGENTS.md). Follow its verification steps and compare failures with the starting commit.
