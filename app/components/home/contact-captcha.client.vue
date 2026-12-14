<script setup lang="ts">
type CapWidgetElement = HTMLElement & { reset: () => void }

/** The solved Cap token, empty until the visitor passes the check. */
const token = defineModel<string>({ default: "" })

const { locale } = useI18n()
const { apiEndpoint } = useRuntimeConfig().public.cap
const widget = useTemplateRef<CapWidgetElement>("widget")

onMounted(async () => {
  // Read by the widget when it solves: load everything from our own server
  // and keep the page address out of its credit link.
  Object.assign(window, {
    CAP_CUSTOM_WASM_URL: "/_cap/wasm/cap_wasm_bg.wasm",
    CAP_CUSTOM_HASHWX_URL: "/_cap/wasm/hashwx.wasm",
    CAP_PAKO_URL: "/_cap/pako/pako_inflate.min.js",
    CAP_DISABLE_WIDGET_REF: true,
  })
  await import("cap-widget")
})

const onSolve = (event: Event) => {
  token.value = (event as CustomEvent<{ token: string }>).detail.token
}

const clear = () => {
  token.value = ""
}

/** Tokens verify only once, so the form resets the widget after each submit. */
const reset = () => {
  widget.value?.reset()
  clear()
}

defineExpose({ reset })
</script>

<template>
  <cap-widget
    ref="widget"
    :data-cap-api-endpoint="apiEndpoint"
    :data-cap-lang="locale"
    data-cap-hidden-field-name="cap-token"
    class="contact-captcha"
    @solve="onSolve"
    @reset="clear"
    @error="clear"
  />
</template>

<style scoped>
.contact-captcha {
  --cap-background: var(--ui-bg-elevated);
  --cap-border-color: var(--ui-border);
  --cap-border-radius: 0;
  --cap-checkbox-border-radius: 0;
  --cap-checkbox-background: var(--ui-bg);
  --cap-checkbox-border: 1px solid var(--ui-border-accented);
  --cap-color: var(--ui-text);
  --cap-font: inherit;
  --cap-spinner-color: var(--ui-primary);
  --cap-focus-ring: var(--ui-primary);
}
</style>
