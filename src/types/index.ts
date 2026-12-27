// src/types/index.ts
export interface Post {
  id: number;
  title: string;
  date: string;
  excerpt?: string;
  contentKey: string;
  author: string;
  category: string;
}
