<template>
  <section class="space-y-7">
    <div class="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
      <div>
        <p class="text-sm font-semibold uppercase tracking-[0.25em] text-clay">Moodboards</p>
        <h1 class="page-title mt-3">把收藏重排成方案线索</h1>
      </div>
      <button class="bg-ink px-5 py-3 font-semibold text-paper" @click="create">新建灵感板</button>
    </div>

    <div class="grid gap-5 lg:grid-cols-3">
      <MoodBoardCard
        v-for="board in boards.boards"
        :key="board.id"
        :board="board"
        :selected="selectedBoardId === board.id"
        @select="selectBoard(board.id)"
      />
    </div>

    <div v-if="selectedBoard" class="grid gap-5 lg:grid-cols-2">
      <div class="bg-paper p-6 ring-1 ring-ink/10">
        <h2 class="font-display text-3xl text-ink">拖拽排列</h2>
        <DraggableGrid class="mt-5" :images="selectedImages" @reorder="selectedImages = $event" />
      </div>
      <div class="bg-paper p-6 ring-1 ring-ink/10">
        <TodoList
          :board="selectedBoard"
          @add="handleAddTask"
          @toggle="handleToggleTask"
          @delete="handleDeleteTask"
        />
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import DraggableGrid from '../components/common/DraggableGrid.vue';
import MoodBoardCard from '../components/common/MoodBoardCard.vue';
import TodoList from '../components/common/TodoList.vue';
import { useInspirationStore } from '../stores/inspirationStore';
import { useMoodboardStore } from '../stores/moodboardStore';
import { InspirationImage, RoomType, TodoPriority, TodoTask } from '../types';

const boards = useMoodboardStore();
const inspirations = useInspirationStore();
const selectedImages = ref<InspirationImage[]>([]);
const selectedBoardId = ref<string | null>(null);

const imageMap = computed(() => new Map(inspirations.images.map((image) => [image.id, image])));

const selectedBoard = computed(() =>
  selectedBoardId.value ? boards.getBoardById(selectedBoardId.value) : null
);

function selectBoard(boardId: string) {
  selectedBoardId.value = boardId;
  const board = boards.getBoardById(boardId);
  if (board) {
    selectedImages.value = board.imageIds
      .map((id) => imageMap.value.get(id))
      .filter(Boolean) as InspirationImage[];
  }
}

async function create() {
  await boards.createBoard('材质实验 ' + (boards.boards.length + 1), '手动整理的风格方向', []);
  if (boards.boards.length > 0) {
    selectBoard(boards.boards[0].id);
  }
}

async function handleAddTask(task: Omit<TodoTask, 'id' | 'createdAt' | 'completed'>) {
  if (!selectedBoardId.value) return;
  await boards.addTask(selectedBoardId.value, task.title, task.space as RoomType, task.priority as TodoPriority, task.estimatedHours);
}

async function handleToggleTask(taskId: string) {
  if (!selectedBoardId.value) return;
  await boards.toggleTask(selectedBoardId.value, taskId);
}

async function handleDeleteTask(taskId: string) {
  if (!selectedBoardId.value) return;
  await boards.deleteTask(selectedBoardId.value, taskId);
}

onMounted(async () => {
  await inspirations.seed();
  await boards.load();
  const first = boards.boards[0];
  if (first) {
    selectedBoardId.value = first.id;
    selectedImages.value = first.imageIds
      .map((id) => imageMap.value.get(id))
      .filter(Boolean) as InspirationImage[];
    if (!first.todoTasks.length) {
      await seedSampleTasks(first.id);
    }
  } else {
    selectedImages.value = inspirations.images.slice(0, 4);
  }
});

async function seedSampleTasks(boardId: string) {
  await boards.addTask(boardId, '测量客厅尺寸', RoomType.LivingRoom, TodoPriority.High, 2);
  await boards.addTask(boardId, '选购三人位沙发', RoomType.LivingRoom, TodoPriority.High, 4);
  await boards.addTask(boardId, '定制电视柜', RoomType.LivingRoom, TodoPriority.Medium, 6);
  await boards.addTask(boardId, '选地毯和窗帘', RoomType.LivingRoom, TodoPriority.Low, 3);
  await boards.addTask(boardId, '选床架和床垫', RoomType.Bedroom, TodoPriority.High, 5);
  await boards.addTask(boardId, '定制衣柜', RoomType.Bedroom, TodoPriority.Medium, 8);
  await boards.addTask(boardId, '厨房水电改造', RoomType.Kitchen, TodoPriority.High, 12);
  await boards.addTask(boardId, '选橱柜和台面', RoomType.Kitchen, TodoPriority.High, 6);
  await boards.addTask(boardId, '卫生间防水重做', RoomType.Bathroom, TodoPriority.High, 8);
  await boards.addTask(boardId, '选洗手台和镜柜', RoomType.Bathroom, TodoPriority.Medium, 4);
}
</script>
