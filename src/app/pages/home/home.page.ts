import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { 
  AlertController, 
  IonItemSliding, 
  IonicModule 
} from '@ionic/angular';
import { Note, NoteFilter } from '../../models/note.model';
import { NoteService } from '../../services/note.service';

@Component({  
  selector: 'app-home',
  templateUrl: './home.page.html',
  styleUrls: ['./home.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    IonicModule  
  ]
})
export class HomePage implements OnInit {
  notes: Note[] = [];
  filteredNotes: Note[] = [];
  searchTerm = '';
  isLoading = true;

  constructor(
    private noteService: NoteService,
    private router: Router,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    await this.loadNotes();
  }

  async loadNotes(event?: any) {  // ← EVENT OPCIONAL
    this.isLoading = true;
    const filter: NoteFilter = {
      searchTerm: this.searchTerm,
      sortBy: 'updated'
    };
    
    this.notes = await this.noteService.getNotes(filter);
    this.filteredNotes = this.notes;
    this.isLoading = false;

    // Completar refresh si existe
    if (event) {
      event.target.complete();
    }
  }

  onSearchChange(event: any) {
    this.searchTerm = event.detail.value || '';
    this.loadNotes();
  }

  createNote() {
    this.router.navigate(['/note-edit']);
  }

  viewNote(note: Note, slidingItem?: IonItemSliding) {
    if (slidingItem) slidingItem.close();
    this.router.navigate(['/note-view', note.id]);
  }

  editNote(note: Note, slidingItem?: IonItemSliding) {
    if (slidingItem) slidingItem.close();
    this.router.navigate(['/note-edit', note.id]);
  }

  async deleteNote(note: Note, slidingItem: IonItemSliding) {
    slidingItem.close();
    
    const alert = await this.alertController.create({
      header: 'Eliminar nota',
      message: `¿Estás seguro de que quieres eliminar "${note.title}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: async () => {
            await this.noteService.deleteNote(note.id);
            this.loadNotes();
          }
        }
      ]
    });

    await alert.present();
  }

  async togglePin(note: Note) {
    await this.noteService.togglePin(note.id);
    this.loadNotes();
  }

  get pinnedNotes(): Note[] {
    return this.filteredNotes.filter(note => note.isPinned);
  }

  get unpinnedNotes(): Note[] {
    return this.filteredNotes.filter(note => !note.isPinned);
  }
}