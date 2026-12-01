<script setup lang="ts">
/**
 * Le prisme en papier plié de Prisme : un trait de lumière en pointillés y entre,
 * trois rayons en sortent (vermillon, ocre, sauge). Même facture que la colombe
 * de Colombe. Décoratif : facettes suivant le thème (--facet-*), rayons (--ray-*).
 */
withDefaults(defineProps<{ trail?: boolean }>(), { trail: true })
</script>

<template>
  <svg
    class="pr-mark"
    :viewBox="trail ? '-46 0 114 52' : '6 2 62 46'"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <path
      v-if="trail"
      class="pr-mark-trail"
      d="M-42 40 C-28 44 -18 26 -6 30 S 6 32 15 29"
      stroke="var(--ray-light)"
      stroke-width="1.1"
      stroke-linecap="round"
      stroke-dasharray="2.2 3.6"
    />
    <g class="pr-mark-rays">
      <polygon points="31,27.2 66,11 66,15.5" fill="var(--ray-1)" />
      <polygon points="31,28 66,22 66,26.5" fill="var(--ray-2)" />
      <polygon points="31,28.8 66,33 66,37.5" fill="var(--ray-3)" />
    </g>
    <g class="pr-mark-body" stroke="var(--facet-5)" stroke-width="0.5" stroke-linejoin="round">
      <polygon points="24,5 9,45 22,31" fill="var(--facet-4)" />
      <polygon points="24,5 22,31 39,45" fill="var(--facet-1)" />
      <polygon points="24,5 17,19 22,31" fill="var(--facet-3)" />
      <polygon points="9,45 22,31 39,45" fill="var(--facet-2)" />
      <polygon points="22,31 39,45 30,45" fill="var(--facet-3)" />
    </g>
  </svg>
</template>
