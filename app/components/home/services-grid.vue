<script setup lang="ts">
import type { Service } from "~/data/services"
import { services } from "~/data/services"
import { createCardRegistry } from "~/gpu/liquid/cards"

const { t } = useI18n()
const container = useTemplateRef("container")
const registry = createCardRegistry()
const motion = useCardMotion(registry)

const order = ref(services.map(service => service.id))
const byId = new Map<string, Service>(services.map(service => [service.id, service]))
const ordered = computed(() => order.value.map(id => byId.get(id)!))

const glass = ref<"loading" | "ready" | "unavailable">("loading")
const announcement = ref("")

const { dragging, onPointerDown } = useCardDrag(order, motion, container)
const { onKeydown } = useCardKeyboard(order, motion, container, (id, index) => {
  announcement.value = t("services.moved", {
    title: t(`services.items.${id}.title`),
    position: index + 1,
  })
})

const bindCard = (id: string, card: unknown) => {
  const element = (card as { element?: HTMLElement | null } | null)?.element
  if (element) motion.elements.set(id, element)
  else motion.elements.delete(id)
}
</script>

<template>
  <div ref="container" class="relative">
    <p id="services-help" class="sr-only">
      {{ t("services.help") }}
    </p>
    <p class="sr-only" aria-live="polite">
      {{ announcement }}
    </p>

    <!-- The canvas reaches past the grid so shadows and bridges are not clipped. -->
    <div v-if="container && glass !== 'unavailable'" class="absolute -inset-10 pointer-events-none">
      <GpuLiquidCanvas
        :registry="registry"
        :container="container"
        @ready="glass = 'ready'"
        @unavailable="glass = 'unavailable'"
      />
    </div>

    <ul class="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-describedby="services-help">
      <HomeServiceCard
        v-for="service in ordered"
        :key="service.id"
        :ref="card => bindCard(service.id, card)"
        :service="service"
        :registry="registry"
        :glass="glass === 'ready'"
        :dragging="dragging === service.id"
        @pointerdown="onPointerDown(service.id, $event)"
        @keydown="onKeydown(service.id, $event)"
      />
    </ul>
  </div>
</template>
