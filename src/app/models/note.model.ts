export interface Note {
  id: string;
  title: string;
  content: string;
  createdAt: Date;
  updatedAt: Date;
  color?: string;
  tags?: string[];
  isPinned?: boolean;
}

export interface NoteFilter {
  searchTerm?: string;
  tags?: string[];
  sortBy?: 'date' | 'title' | 'updated';
}