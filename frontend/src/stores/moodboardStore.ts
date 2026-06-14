import { defineStore } from 'pinia';
import { MoodBoard, RoomType, TodoPriority, TodoTask } from '../types';
import { db } from '../utils/db';

export const useMoodboardStore = defineStore('moodboards', {
  state: () => ({ boards: [] as MoodBoard[] }),
  getters: {
    getBoardById: (state) => (id: string) => state.boards.find((b) => b.id === id),
    getTaskProgress: () => (board: MoodBoard) => {
      if (!board.todoTasks.length) return 0;
      const completed = board.todoTasks.filter((t) => t.completed).length;
      return Math.round((completed / board.todoTasks.length) * 100);
    },
    getTotalEstimatedHours: () => (board: MoodBoard) => {
      return board.todoTasks.reduce((sum, t) => sum + t.estimatedHours, 0);
    },
    getCompletedHours: () => (board: MoodBoard) => {
      return board.todoTasks.filter((t) => t.completed).reduce((sum, t) => sum + t.estimatedHours, 0);
    }
  },
  actions: {
    async load() {
      const boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
      let needsSave = false;
      const migrated: MoodBoard[] = [];
      for (const board of boards) {
        if (!board.todoTasks) {
          needsSave = true;
          migrated.push({ ...board, todoTasks: [] });
        } else {
          migrated.push(board);
        }
      }
      if (needsSave) {
        for (const board of migrated) {
          await db.moodboards.put(board);
        }
      }
      this.boards = migrated;
      if (!this.boards.length) {
        await this.createBoard('安静木色家', '低饱和木色、自然光和轻收纳', []);
      }
    },
    async createBoard(name: string, description: string, imageIds: string[]) {
      const board: MoodBoard = {
        id: crypto.randomUUID(),
        name,
        description,
        createdAt: new Date().toISOString(),
        coverImageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=900&q=80',
        imageIds,
        tags: ['木色', '自然光'],
        todoTasks: []
      };
      await db.moodboards.put(board);
      this.boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
    },
    async addImage(boardId: string, imageId: string) {
      const board = await db.moodboards.get(boardId);
      if (!board || board.imageIds.includes(imageId)) return;
      await db.moodboards.put({ ...board, imageIds: [...board.imageIds, imageId] });
      this.boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
    },
    async addTask(boardId: string, title: string, space: RoomType, priority: TodoPriority, estimatedHours: number) {
      const board = await db.moodboards.get(boardId);
      if (!board) return;
      const task: TodoTask = {
        id: crypto.randomUUID(),
        title,
        space,
        priority,
        estimatedHours,
        completed: false,
        createdAt: new Date().toISOString()
      };
      const updated = { ...board, todoTasks: [...board.todoTasks, task] };
      await db.moodboards.put(updated);
      this.boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
    },
    async toggleTask(boardId: string, taskId: string) {
      const board = await db.moodboards.get(boardId);
      if (!board) return;
      const updated = {
        ...board,
        todoTasks: board.todoTasks.map((t) =>
          t.id === taskId ? { ...t, completed: !t.completed } : t
        )
      };
      await db.moodboards.put(updated);
      this.boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
    },
    async deleteTask(boardId: string, taskId: string) {
      const board = await db.moodboards.get(boardId);
      if (!board) return;
      const updated = {
        ...board,
        todoTasks: board.todoTasks.filter((t) => t.id !== taskId)
      };
      await db.moodboards.put(updated);
      this.boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
    },
    async updateTask(boardId: string, taskId: string, updates: Partial<TodoTask>) {
      const board = await db.moodboards.get(boardId);
      if (!board) return;
      const updated = {
        ...board,
        todoTasks: board.todoTasks.map((t) =>
          t.id === taskId ? { ...t, ...updates } : t
        )
      };
      await db.moodboards.put(updated);
      this.boards = await db.moodboards.orderBy('createdAt').reverse().toArray();
    }
  }
});
