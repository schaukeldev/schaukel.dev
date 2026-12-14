<script setup lang="ts">
/** Company name, postal address and email, for use in legal Markdown as `::company-address`. */
import { company } from "~/data/company"
</script>

<template>
  <address class="not-italic my-5 leading-7">
    <strong class="text-highlighted">{{ company.name }}</strong><br>
    {{ company.street }}<br>
    {{ company.postalCode }} {{ company.city }}<br>
    <ULink :to="`mailto:${company.email}`" class="text-primary">
      {{ company.email }}
    </ULink>
  </address>
</template>
