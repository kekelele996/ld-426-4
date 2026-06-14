<template>
  <div class="space-y-5">
    <div class="flex items-end justify-between">
      <div>
        <h3 class="font-display text-2xl text-ink">装修待办清单</h3>
        <p class="mt-1 text-sm text-ink/60">按空间规划，分清先后顺序</p>
      </div>
      <div class="text-right">
        <p class="text-sm font-semibold text-ink">
          完成 {{ completedCount }} / {{ board.todoTasks.length }} 项
        </p>
        <p class="text-xs text-ink/60">
          预估耗时 {{ completedHours }} / {{ totalHours }} 小时
        </p>
      </div>
    </div>

    <ProgressBar :value="progress" />

    <div class="space-y-4">
      <div v-for="group in groupedTasks" :key="group.space" class="space-y-2">
        <div class="flex items-center gap-3">
          <h4 class="font-semibold text-ink">{{ spaceLabels[group.space] }}</h4>
          <span class="text-xs text-ink/50">
            {{ group.tasks.length }} 项 · {{ group.totalHours }} 小时
          </span>
          <div class="h-px flex-1 bg-ink/10" />
        </div>
        <div class="space-y-2">
          <div
            v-for="task in group.tasks"
            :key="task.id"
            class="group flex items-center gap-3 rounded-sm bg-paper p-3 ring-1 ring-ink/10 transition hover:ring-clay/40"
          >
            <button
              class="flex h-5 w-5 shrink-0 items-center justify-center rounded-sm border-2 transition"
              :class="task.completed ? 'border-moss bg-moss' : 'border-ink/30 hover:border-clay'"
              @click="toggleTask(task.id)"
            >
              <svg v-if="task.completed" class="h-3 w-3 text-paper" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="3">
                <path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </button>
            <div class="min-w-0 flex-1">
              <p
                class="truncate text-sm"
                :class="task.completed ? 'text-ink/40 line-through' : 'text-ink'"
              >
                {{ task.title }}
              </p>
              <div class="mt-1 flex items-center gap-2">
                <span
                  class="rounded-sm px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide"
                  :class="priorityClass(task.priority)"
                >
                  {{ priorityLabels[task.priority] }}
                </span>
                <span class="text-[11px] text-ink/50">
                  约 {{ task.estimatedHours }} 小时
                </span>
              </div>
            </div>
            <button
              class="opacity-0 transition group-hover:opacity-100"
              @click="deleteTask(task.id)"
            >
              <svg class="h-4 w-4 text-ink/40 hover:text-clay" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2">
                <path stroke-linecap="round" stroke-linejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-if="!board.todoTasks.length" class="py-8 text-center">
      <p class="text-sm text-ink/50">还没有待办任务，添加第一个任务开始规划吧</p>
    </div>

    <div class="space-y-3 border-t border-ink/10 pt-4">
      <p class="text-sm font-semibold text-ink">添加新任务</p>
      <div class="grid gap-3 md:grid-cols-2">
        <input
          v-model="newTask.title"
          type="text"
          placeholder="任务名称，如：选购沙发"
          class="w-full border border-ink/20 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-clay focus:outline-none"
          @keyup.enter="addTask"
        />
        <select
          v-model="newTask.space"
          class="w-full border border-ink/20 bg-paper px-3 py-2 text-sm text-ink focus:border-clay focus:outline-none"
        >
          <option v-for="space in spaces" :key="space" :value="space">
            {{ spaceLabels[space] }}
          </option>
        </select>
      </div>
      <div class="grid gap-3 md:grid-cols-2">
        <select
          v-model="newTask.priority"
          class="w-full border border-ink/20 bg-paper px-3 py-2 text-sm text-ink focus:border-clay focus:outline-none"
        >
          <option v-for="priority in priorities" :key="priority" :value="priority">
            优先级：{{ priorityLabels[priority] }}
          </option>
        </select>
        <div class="flex gap-2">
          <input
            v-model.number="newTask.estimatedHours"
            type="number"
            min="0.5"
            step="0.5"
            placeholder="预估小时数"
            class="w-full border border-ink/20 bg-paper px-3 py-2 text-sm text-ink placeholder:text-ink/40 focus:border-clay focus:outline-none"
          />
          <button
            class="bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-clay disabled:opacity-50"
            :disabled="!canAdd"
            @click="addTask"
          >
            添加
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive } from 'vue';
import { MoodBoard, RoomType, TodoPriority, TodoTask } from '../../types';
import ProgressBar from './ProgressBar.vue';

const props = defineProps<{ board: MoodBoard }>();
const emit = defineEmits<{
  add: [task: Omit<TodoTask, 'id' | 'createdAt' | 'completed'>];
  toggle: [taskId: string];
  delete: [taskId: string];
}>();

const spaces = Object.values(RoomType);
const priorities = Object.values(TodoPriority);

const spaceLabels: Record<RoomType, string> = {
  [RoomType.LivingRoom]: '客厅',
  [RoomType.Bedroom]: '卧室',
  [RoomType.Kitchen]: '厨房',
  [RoomType.Bathroom]: '卫生间',
  [RoomType.Balcony]: '阳台',
  [RoomType.Study]: '书房',
  [RoomType.Entrance]: '玄关'
};

const priorityLabels: Record<TodoPriority, string> = {
  [TodoPriority.High]: '高',
  [TodoPriority.Medium]: '中',
  [TodoPriority.Low]: '低'
};

function priorityClass(priority: TodoPriority): string {
  switch (priority) {
    case TodoPriority.High:
      return 'bg-clay/15 text-clay';
    case TodoPriority.Medium:
      return 'bg-ochre/15 text-ochre';
    case TodoPriority.Low:
      return 'bg-moss/15 text-moss';
  }
}

const completedCount = computed(() => props.board.todoTasks.filter((t) => t.completed).length);
const totalHours = computed(() => props.board.todoTasks.reduce((sum, t) => sum + t.estimatedHours, 0));
const completedHours = computed(() => props.board.todoTasks.filter((t) => t.completed).reduce((sum, t) => sum + t.estimatedHours, 0));
const progress = computed(() => {
  if (!props.board.todoTasks.length) return 0;
  return Math.round((completedCount.value / props.board.todoTasks.length) * 100);
});

const priorityOrder: Record<TodoPriority, number> = {
  [TodoPriority.High]: 0,
  [TodoPriority.Medium]: 1,
  [TodoPriority.Low]: 2
};

const groupedTasks = computed(() => {
  const groups = new Map<RoomType, { tasks: TodoTask[]; totalHours: number }>();
  for (const task of props.board.todoTasks) {
    if (!groups.has(task.space)) {
      groups.set(task.space, { tasks: [], totalHours: 0 });
    }
    const group = groups.get(task.space)!;
    group.tasks.push(task);
    group.totalHours += task.estimatedHours;
  }
  for (const group of groups.values()) {
    group.tasks.sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
  }
  const spaceOrder = Object.values(RoomType);
  return spaceOrder
    .filter((space) => groups.has(space))
    .map((space) => ({ space, ...groups.get(space)! }));
});

const newTask = reactive({
  title: '',
  space: RoomType.LivingRoom,
  priority: TodoPriority.Medium,
  estimatedHours: 2
});

const canAdd = computed(() => newTask.title.trim().length > 0 && newTask.estimatedHours > 0);

function addTask() {
  if (!canAdd.value) return;
  emit('add', {
    title: newTask.title.trim(),
    space: newTask.space,
    priority: newTask.priority,
    estimatedHours: newTask.estimatedHours
  });
  newTask.title = '';
  newTask.estimatedHours = 2;
}

function toggleTask(taskId: string) {
  emit('toggle', taskId);
}

function deleteTask(taskId: string) {
  emit('delete', taskId);
}
</script>
