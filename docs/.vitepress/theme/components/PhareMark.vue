<script setup lang="ts">
/**
 * Le phare en papier plié de Phare : une tour à facettes, une lanterne ocre,
 * un faisceau qui éclaire la page, et la mer en pointillés. Même facture que la
 * colombe de Colombe. Décoratif : facettes suivant le thème (--facet-*), lumière (--ray-*).
 */
withDefaults(defineProps<{ sea?: boolean }>(), { sea: true })
</script>

<template>
  <svg
    class="ph-mark"
    :viewBox="sea ? '0 4 120 60' : '18 4 52 58'"
    fill="none"
    aria-hidden="true"
    focusable="false"
  >
    <g class="ph-mark-beams">
      <polygon points="44,17 118,4 118,30 44,20.5" fill="var(--ray-2)" opacity="0.5" />
      <polygon points="36,17 4,11 4,25 36,20.5" fill="var(--ray-2)" opacity="0.22" />
    </g>
    <g v-if="sea" class="ph-mark-sea" stroke="var(--ray-light)" stroke-width="1.1" stroke-linecap="round" stroke-dasharray="2.2 3.6">
      <path d="M2 61 C8 58 14 63 22 60" />
      <path d="M58 60 C68 57 76 63 86 60 S 104 57 116 61" />
    </g>
    <g class="ph-mark-body" stroke="var(--facet-5)" stroke-width="0.5" stroke-linejoin="round">
      <polygon points="24,61 30,54 40,54 40,61" fill="var(--facet-4)" />
      <polygon points="40,61 40,54 50,54 56,61" fill="var(--facet-3)" />
      <polygon points="33,54 36,24 40,24 40,54" fill="var(--facet-3)" />
      <polygon points="40,54 40,24 44,24 47,54" fill="var(--facet-1)" />
      <polygon points="34.2,44 45.8,44 45.3,38 34.7,38" fill="var(--ray-1)" stroke="none" />
      <polygon points="35.2,33 44.8,33 44.5,30 35.5,30" fill="var(--ray-1)" stroke="none" />
      <polygon points="33,24 47,24 47,22 33,22" fill="var(--facet-5)" />
      <polygon points="36,22 44,22 44,15 36,15" fill="var(--ray-2)" />
      <polygon points="34.5,15 40,8 40,15" fill="var(--facet-4)" />
      <polygon points="40,15 40,8 45.5,15" fill="var(--facet-2)" />
    </g>
  </svg>
</template>
