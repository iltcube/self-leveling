<script setup lang="ts">
// Поле ввода (текст/многострочный). Glue-компонент: prop вниз, событие вверх.
withDefaults(
  defineProps<{
    modelValue: string
    label?: string
    placeholder?: string
    multiline?: boolean
    maxlength?: number
    error?: string
  }>(),
  { multiline: false },
)
defineEmits<{ 'update:modelValue': [value: string] }>()
</script>

<template>
  <label>
    <span v-if="label" class="field-label">{{ label }}</span>
    <textarea
      v-if="multiline"
      :value="modelValue"
      :placeholder="placeholder"
      :maxlength="maxlength"
      rows="3"
      @input="$emit('update:modelValue', ($event.target as HTMLTextAreaElement).value)"
    />
    <input
      v-else
      :value="modelValue"
      :placeholder="placeholder"
      :maxlength="maxlength"
      @input="$emit('update:modelValue', ($event.target as HTMLInputElement).value)"
    />
    <span v-if="error" class="field-error">{{ error }}</span>
  </label>
</template>

<style scoped>
label {
  display: flex;
  flex-direction: column;
  gap: var(--space-2);
}
.field-label {
  font-size: var(--fs-sm);
  color: var(--text-muted);
}
input,
textarea {
  width: 100%;
  padding: var(--space-3);
  background: var(--bg-elevated);
  border: 1px solid var(--border);
  border-radius: var(--radius-md);
  color: var(--text);
  resize: none;
  outline: none;
  transition: border-color 0.2s ease;
}
input:focus,
textarea:focus {
  border-color: var(--accent);
}
.field-error {
  font-size: var(--fs-xs);
  color: var(--danger);
}
</style>
