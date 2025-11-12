import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  AlertController, 
  IonicModule 
} from '@ionic/angular';
import { Note } from '../../models/note.model';
import { NoteService } from '../../services/note.service';

@Component({ 
  selector: 'app-note-view',
  templateUrl: './note-view.page.html',
  styleUrls: ['./note-view.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    IonicModule
  ]
})
export class NoteViewPage implements OnInit {
  note: Note | null = null;
  isLoading = true;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private noteService: NoteService,
    private alertController: AlertController
  ) {}

  async ngOnInit() {
    const noteId = this.route.snapshot.paramMap.get('id');
    
    if (noteId) {
      await this.loadNote(noteId);
    } else {
      this.goHome();
    }
  }

  async loadNote(noteId: string) {
    this.isLoading = true;
    this.note = await this.noteService.getNote(noteId);
    this.isLoading = false;

    if (!this.note) {
      this.showNotFoundAlert();
    }
  }

  async showNotFoundAlert() {
    const alert = await this.alertController.create({
      header: 'Nota no encontrada',
      message: 'La nota que buscas no existe o ha sido eliminada.',
      buttons: [
        {
          text: 'OK',
          handler: () => {
            this.goHome();
          }
        }
      ]
    });

    await alert.present();
  }

  editNote() {
    if (this.note) {
      this.router.navigate(['/note-edit', this.note.id]);
    }
  }

  async deleteNote() {
    if (!this.note) return;

    const alert = await this.alertController.create({
      header: 'Eliminar nota',
      message: `¿Estás seguro de que quieres eliminar "${this.note.title}"?`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel'
        },
        {
          text: 'Eliminar',
          handler: async () => {
            await this.noteService.deleteNote(this.note!.id);
            this.goHome();
          }
        }
      ]
    });

    await alert.present();
  }

  async togglePin() {
    if (this.note) {
      const updatedNote = await this.noteService.togglePin(this.note.id);
      if (updatedNote) {
        this.note = updatedNote;
      }
    }
  }

  formatContent(content: string): string {
    return content.replace(/\n/g, '<br>');
  }

  get creationDate(): string {
    if (!this.note) return '';
    return new Date(this.note.createdAt).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  get updateDate(): string {
    if (!this.note) return '';
    return new Date(this.note.updatedAt).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  }
  
  goHome() {
    this.router.navigate(['/home']);
  }
}