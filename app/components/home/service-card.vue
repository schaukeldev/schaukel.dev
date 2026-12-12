<script setup lang="ts">
import type { Service } from "~/data/services"
import type { CardHandle, CardRegistry } from "~/gpu/liquid/cards"

const props = defineProps<{
  service: Service
  registry: CardRegistry
  /** True once the liquid glass renders under the card. */
  glass: boolean
  dragging: boolean
}>()

const { t } = useI18n()
const root = useTemplateRef("root")
const handle: CardHandle = {
  id: props.service.id,
  element: null,
  hovered: false,
  pointerX: 0,
  pointerY: 0,
  offsetX: 0,
  offsetY: 0,
  hue: 0,
}
let unregister: (() => void) | undefined

onMounted(() => {
  handle.element = root.value
  unregister = props.registry.register(handle)
})
onBeforeUnmount(() => unregister?.())

const onPointer = (event: PointerEvent, hovered: boolean) => {
  // Touch has no hover; a tap should not leave a droplet behind.
  if (event.pointerType === "touch") return
  handle.hovered = hovered
  handle.pointerX = event.clientX
  handle.pointerY = event.clientY
}

defineExpose({ element: root })
</script>

<template>
  <li
    ref="root"
    tabindex="0"
    :data-card="service.id"
    class="service-card relative flex flex-col gap-3 p-6 rounded-[18px] select-none touch-pan-y [-webkit-touch-callout:none] outline-none cursor-grab focus-visible:ring-2 focus-visible:ring-primary"
    :class="[
      glass ? 'bg-transparent' : 'bg-elevated/70 backdrop-blur-md border border-default',
      dragging ? 'cursor-grabbing z-20 backdrop-blur-sm' : 'z-10',
    ]"
    @pointerenter="onPointer($event, true)"
    @pointerleave="handle.hovered = false"
  >
    <UIcon :name="service.icon" class="size-6 text-primary" />
    <h3 class="text-lg font-semibold text-highlighted">
      {{ t(`services.items.${service.id}.title`) }}
    </h3>
    <p class="text-sm text-muted">
      {{ t(`services.items.${service.id}.description`) }}
    </p>
  </li>
</template>
