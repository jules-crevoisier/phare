<script setup lang="ts">
/**
 * Capture d'écran posée comme une feuille : cadre discret, barre d'adresse,
 * ombre portée. `device="phone"` : cadre de téléphone pour les captures mobiles.
 */
import { withBase } from 'vitepress'

const props = withDefaults(defineProps<{
  src: string
  alt: string
  width: number
  height: number
  address?: string
  device?: 'browser' | 'phone'
  eager?: boolean
}>(), {
  address: 'mairie.valbrune.example',
  device: 'browser',
  eager: false
})
</script>

<template>
  <div class="ph-frame" :class="`ph-frame--${props.device}`">
    <div v-if="props.device === 'browser'" class="ph-frame-bar" aria-hidden="true">
      <span class="ph-frame-dots"><i /><i /><i /></span>
      <span class="ph-frame-address">{{ props.address }}</span>
    </div>
    <img
      :src="withBase(props.src)"
      :alt="props.alt"
      :width="props.width"
      :height="props.height"
      :loading="props.eager ? 'eager' : 'lazy'"
      :fetchpriority="props.eager ? 'high' : undefined"
      decoding="async"
    >
  </div>
</template>
