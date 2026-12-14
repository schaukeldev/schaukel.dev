<script setup lang="ts">
import type { FormSubmitEvent } from "@nuxt/ui"

const { t } = useI18n()
const toast = useToast()

const schema = computed(() => createContactSchema({
  email: t("contact.errors.email"),
  message: t("contact.errors.message"),
}))

const state = reactive<Partial<ContactPayload>>({
  email: "",
  message: "",
  website: "",
  capToken: "",
})
const sending = ref(false)

const captchaEnabled = !!useRuntimeConfig().public.cap.apiEndpoint
const captcha = useTemplateRef<{ reset: () => void }>("captcha")
// The widget contacts the Cap server and starts solving on the first mouse move
// anywhere on the page, so it only mounts once someone starts using the form.
const captchaArmed = ref(false)
const armCaptcha = () => {
  captchaArmed.value = captchaEnabled
}
const canSubmit = computed(() => !captchaEnabled || !!state.capToken)

const onSubmit = async (event: FormSubmitEvent<ContactPayload>) => {
  sending.value = true
  try {
    await $fetch("/api/contact", { method: "POST", body: event.data })
    toast.add({
      title: t("contact.success"),
      color: "success",
      icon: "i-lucide-check",
    })
    Object.assign(state, { email: "", message: "" })
  } catch {
    toast.add({
      title: t("contact.failure"),
      color: "error",
      icon: "i-lucide-x",
    })
  } finally {
    captcha.value?.reset()
    sending.value = false
  }
}
</script>

<template>
  <UForm :schema="schema" :state="state" class="flex flex-col gap-4" @submit="onSubmit" @focusin="armCaptcha">
    <UFormField :label="t('contact.fields.email')" name="email" required>
      <UInput
        v-model="state.email"
        type="email"
        autocomplete="email"
        :placeholder="t('contact.placeholders.email')"
        class="w-full"
      />
    </UFormField>

    <UFormField :label="t('contact.fields.message')" name="message" required>
      <UTextarea
        v-model="state.message"
        :rows="6"
        autoresize
        :placeholder="t('contact.placeholders.message')"
        class="w-full"
      />
    </UFormField>

    <input
      v-model="state.website"
      type="text"
      name="website"
      tabindex="-1"
      autocomplete="off"
      aria-hidden="true"
      class="absolute -left-[9999px] size-px opacity-0"
    >

    <div v-if="captchaEnabled" class="min-h-[58px]">
      <HomeContactCaptcha v-if="captchaArmed" ref="captcha" v-model="state.capToken" />
    </div>

    <UButton
      type="submit"
      :loading="sending"
      :disabled="!canSubmit"
      trailing-icon="i-lucide-send"
      class="self-start"
    >
      {{ t("contact.submit") }}
    </UButton>
  </UForm>
</template>
