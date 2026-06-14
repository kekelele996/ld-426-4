<template>
  <article class="bg-paper p-6 ring-1 ring-ink/10">
    <h3 class="font-display text-3xl text-ink">{{ plan.name }}</h3>
    <div class="mt-4 flex gap-2">
      <StyleTag v-for="style in plan.styleTags" :key="style" :style-name="style" />
    </div>
    <div class="mt-6 flex gap-3">
      <ColorSwatch v-for="color in plan.colors" :key="color" :color="color" />
    </div>

    <div v-if="moodboard" class="mt-6 space-y-3 border-t border-ink/10 pt-5">
      <div class="flex items-center justify-between">
        <h4 class="font-semibold text-ink">装修进度</h4>
        <span class="text-sm font-semibold text-clay">{{ progress }}%</span>
      </div>
      <ProgressBar :value="progress" />
      <div class="flex justify-between text-xs text-ink/60">
        <span>已完成 {{ completedCount }} / {{ totalCount }} 项</span>
        <span>{{ completedHours }} / {{ totalHours }} 小时</span>
      </div>
      <div v-if="spaceProgress.length" class="mt-3 space-y-2">
        <p class="text-xs text-ink/50">各空间进度</p>
        <div v-for="space in spaceProgress" :key="space.space" class="flex items-center gap-2">
          <span class="w-12 text-xs text-ink/70">{{ spaceLabels[space.space] }}</span>
          <div class="h-1.5 flex-1 overflow-hidden rounded-full bg-ink/10">
            <div
              class="h-full rounded-full bg-moss/70 transition-all duration-500"
              :style="{ width: `${space.progress}%` }"
            />
          </div>
          <span class="w-10 text-right text-xs text-ink/50">{{ space.completed }}/{{ space.total }}</span>
        </div>
      </div>
    </div>
    <div v-else class="mt-6 border-t border-ink/10 pt-5">
      <p class="text-xs text-ink/50">关联灵感板暂无待办任务</p>
    </div>
  </article>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { ComparisonPlan, RoomType } from '../../types';
import { useMoodboardStore } from '../../stores/moodboardStore';
import ColorSwatch from './ColorSwatch.vue';
import ProgressBar from './ProgressBar.vue';
import StyleTag from './StyleTag.vue';

const props = defineProps<{ plan: ComparisonPlan }>();
const boards = useMoodboardStore();

const spaceLabels: Record<RoomType, string> = {
  [RoomType.LivingRoom]: '客厅',
  [RoomType.Bedroom]: '卧室',
  [RoomType.Kitchen]: '厨房',
  [RoomType.Bathroom]: '卫生间',
  [RoomType.Balcony]: '阳台',
  [RoomType.Study]: '书房',
  [RoomType.Entrance]: '玄关'
};

const moodboard = computed(() => boards.getBoardById(props.plan.moodBoardId));

const totalCount = computed(() => moodboard.value?.todoTasks.length ?? 0);
const completedCount = computed(() =>
  moodboard.value?.todoTasks.filter((t) => t.completed).length ?? 0
);
const totalHours = computed(() =>
  moodboard.value?.todoTasks.reduce((sum, t) => sum + t.estimatedHours, 0) ?? 0
);
const completedHours = computed(() =>
  moodboard.value?.todoTasks.filter((t) => t.completed).reduce((sum, t) => sum + t.estimatedHours, 0) ?? 0
);
const progress = computed(() => {
  if (!totalCount.value) return 0;
  return Math.round((completedCount.value / totalCount.value) * 100);
});

const spaceProgress = computed(() => {
  if (!moodboard.value) return [];
  const groups = new Map<RoomType, { total: number; completed: number }>();
  for (const task of moodboard.value.todoTasks) {
    if (!groups.has(task.space)) {
      groups.set(task.space, { total: 0, completed: 0 });
    }
    const group = groups.get(task.space)!;
    group.total++;
    if (task.completed) group.completed++;
  }
  const spaceOrder = Object.values(RoomType);
  return spaceOrder
    .filter((space) => groups.has(space))
    .map((space) => {
      const g = groups.get(space)!;
      return {
        space,
        total: g.total,
        completed: g.completed,
        progress: g.total ? Math.round((g.completed / g.total) * 100) : 0
      };
    });
});
</script>
