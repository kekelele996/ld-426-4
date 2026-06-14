import { RoomType, TodoPriority } from './enums';

export interface TodoTask {
  id: string;
  title: string;
  space: RoomType;
  priority: TodoPriority;
  estimatedHours: number;
  completed: boolean;
  createdAt: string;
}

export interface MoodBoard {
  id: string;
  name: string;
  description: string;
  createdAt: string;
  coverImageUrl: string;
  imageIds: string[];
  tags: string[];
  todoTasks: TodoTask[];
}
