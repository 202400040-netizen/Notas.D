import { Injectable } from '@angular/core';
import { Storage } from '@ionic/storage-angular';
import { Note, NoteFilter } from '../models/note.model';

@Injectable({
  providedIn: 'root'
})
export class NoteService {
  private readonly STORAGE_KEY = 'notes';

  constructor(private storage: Storage) {
    this.initStorage();
  }

  private async initStorage() {
    await this.storage.create();
  }

  async getNotes(filter?: NoteFilter): Promise<Note[]> {
    const notes: Note[] = await this.storage.get(this.STORAGE_KEY) || [];
    
    let filteredNotes = [...notes];
    
    if (filter?.searchTerm) {
      const term = filter.searchTerm.toLowerCase();
      filteredNotes = filteredNotes.filter(note => 
        note.title.toLowerCase().includes(term) || 
        note.content.toLowerCase().includes(term)
      );
    }

    if (filter?.sortBy) {
      filteredNotes.sort((a, b) => {
        switch (filter.sortBy) {
          case 'title':
            return a.title.localeCompare(b.title);
          case 'updated':
            return new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime();
          case 'date':
          default:
            return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
      });
    }

    return filteredNotes;
  }

  async getNote(id: string): Promise<Note | null> {
    const notes = await this.getNotes();
    return notes.find(note => note.id === id) || null;
  }

  async saveNote(noteData: Partial<Note>): Promise<Note> {
    const notes = await this.getNotes();
    const now = new Date();

    if (noteData.id) {
      // Actualizar nota existente
      const index = notes.findIndex(note => note.id === noteData.id);
      if (index !== -1) {
        notes[index] = {
          ...notes[index],
          ...noteData,
          updatedAt: now
        };
        await this.storage.set(this.STORAGE_KEY, notes);
        return notes[index];
      }
    }

    // Crear nueva nota (sin uuid por ahora)
    const newNote: Note = {
      id: Date.now().toString(), // Usar timestamp como ID temporal
      title: noteData.title || 'Nueva nota',
      content: noteData.content || '',
      createdAt: now,
      updatedAt: now,
      color: noteData.color || '#ffffff',
      tags: noteData.tags || [],
      isPinned: noteData.isPinned || false
    };

    notes.unshift(newNote);
    await this.storage.set(this.STORAGE_KEY, notes);
    return newNote;
  }

  async deleteNote(id: string): Promise<boolean> {
    const notes = await this.getNotes();
    const filteredNotes = notes.filter(note => note.id !== id);
    await this.storage.set(this.STORAGE_KEY, filteredNotes);
    return true;
  }

  async togglePin(noteId: string): Promise<Note | null> {
    const note = await this.getNote(noteId);
    if (!note) return null;

    return await this.saveNote({
      ...note,
      isPinned: !note.isPinned
    });
  }
}