<template>
    <svg :class="className" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <rect x="1.5" y="7.5" width="3" height="9" rx="1.5" ry="1.5"/>
  <rect x="4.5" y="6" width="3" height="12" rx="1.5" ry="1.5"/>
  
  <!-- Right weight plates -->
  <rect x="19.5" y="7.5" width="3" height="9" rx="1.5" ry="1.5"/>
  <rect x="16.5" y="6" width="3" height="12" rx="1.5" ry="1.5"/>
  
  <!-- Center handle/bar -->
  <rect x="7.5" y="11.25" width="9" height="1.5" rx="0.75" ry="0.75"/>
    </svg>
</template>

<script setup lang="ts">
interface Props {
    className?: string
}

withDefaults(defineProps<Props>(), {
    className: 'w-6 h-6'
})
</script>
