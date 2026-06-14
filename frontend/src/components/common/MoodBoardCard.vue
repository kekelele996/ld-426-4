<template>
  <article
    class="overflow-hidden bg-paper ring-1 transition cursor-pointer"
    :class="selected ? 'ring-clay ring-2' : 'ring-ink/10 hover:ring-ink/30'"
    @click="$emit('select')"
  >
    <img :src="board.coverImageUrl" :alt="board.name" class="h-44 w-full object-cover" />
    <div class="space-y-3 p-5">
      <h3 class="font-display text-2xl text-ink">{{ board.name }}</h3>
      <p class="text-sm text-ink/70">{{ board.description }}</p>
      <div class="flex gap-2">
        <span v-for="tag in board.tags" :key="tag" class="bg-moss/10 px-2 py-1 text-xs text-moss">{{ tag }}</span>
      </div>
      <div v-if="board.todoTasks && board.todoTasks.length" class="space-y-1.5 pt-2 border-t border-ink/10">
        <div class="flex justify-between text-xs text-ink/60">
          <span>待办进度</span>
          <span>{{ completedCount }} / {{ board.todoTasks.length }}</span>
        </div>
        <ProgressBar :value="progress" />
      </div>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { MoodBoard } from '../../types';
import ProgressBar from './ProgressBar.vue';

const props = defineProps<{ board: MoodBoard; selected?: boolean }>();
defineEmits<{ select: [] }>();

const completedCount = computed(() =>
  props.board.todoTasks ? props.board.todoTasks.filter((t) => t.completed).length : 0
);
const progress = computed(() => {
  if (!props.board.todoTasks || !props.board.todoTasks.length) return 0;
  return Math.round((completedCount.value / props.board.todoTasks.length) * 100);
});
</script>
