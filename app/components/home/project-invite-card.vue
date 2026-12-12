<script setup lang="ts">
/** The empty slot after the real projects: looks like a project, invites the next one. */
const { t } = useI18n()
</script>

<template>
  <UPageCard
    data-reveal
    to="#contact"
    icon="i-lucide-heart"
    :title="t('projects.invite.title')"
    :description="t('projects.invite.description')"
    variant="outline"
    class="bg-default/85 backdrop-blur-md"
    :ui="{ title: 'text-lg', description: 'text-toned', leadingIcon: 'text-primary' }"
  >
    <template #footer>
      <div class="flex flex-wrap gap-2">
        <UBadge
          :label="t('projects.invite.status')"
          color="primary"
          variant="soft"
        />
        <UBadge
          :label="t('projects.invite.cta')"
          trailing-icon="i-lucide-arrow-right"
          color="neutral"
          variant="outline"
        />
      </div>
    </template>
  </UPageCard>
</template>
