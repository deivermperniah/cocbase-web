<script setup lang="ts">
import { useId } from "vue";
import IconCaretDown from "~icons/ph/caret-down";

defineProps<{ label: string; options: { value: string; label: string }[]; placeholder?: string }>();

const model = defineModel<string>({ required: true });
const id = useId();
</script>

<template>
  <div class="flex flex-col gap-2">
    <label :for="id" class="text-xs text-muted-foreground">{{ label }}</label>
    <div class="relative">
      <select
        :id="id"
        v-model="model"
        class="h-11 w-full cursor-pointer appearance-none rounded-lg border border-border bg-secondary pl-3 pr-10 text-sm text-white outline-none scheme-dark focus:border-primary"
      >
        <option v-if="placeholder" value="" disabled class="bg-card">{{ placeholder }}</option>
        <option v-for="option in options" :key="option.value" :value="option.value" class="bg-card">{{ option.label }}</option>
      </select>
      <IconCaretDown class="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
    </div>
  </div>
</template>
