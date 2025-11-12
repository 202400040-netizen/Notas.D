import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { 
  AlertController, 
  Platform,
  IonicModule 
} from '@ionic/angular';
import { Note } from '../../models/note.model';
import { NoteService } from '../../services/note.service';
import { Subscription } from 'rxjs';

@Component({  
  selector: 'app-note-edit',
  templateUrl: './note-edit.page.html',
  styleUrls: ['./note-edit.page.scss'],
  standalone: true,
  imports: [
    CommonModule, 
    FormsModule, 
    IonicModule
  ]
})
export class NoteEditPage implements OnInit, OnDestroy {
  note: Partial<Note> = {
    title: '',
    content: '',
    color: '#ffffff',
    tags: []
  };
  
  isEditing = false;
  private backButtonSubscription?: Subscription;

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private noteService: NoteService,
    private alertController: AlertController,
    private platform: Platform
  ) {}

  async ngOnInit() {
    const noteId = this.route.snapshot.paramMap.get('id');
    
    if (noteId) {
      this.isEditing = true;
      const existingNote = await this.noteService.getNote(noteId);
      if (existingNote) {
        this.note = { ...existingNote };
      }
    }

    this.setupBackButton();
  }

  ngOnDestroy() {
    this.backButtonSubscription?.unsubscribe();
  }

  private setupBackButton() {
    this.backButtonSubscription = this.platform.backButton.subscribeWithPriority(10, () => {
      this.saveAndExit();
    });
  }

  async saveAndExit() {
    if (this.note.title?.trim() || this.note.content?.trim()) {
      await this.noteService.saveNote(this.note);
    }
    this.router.navigate(['/home']);
  }

  async saveNote() {
    if (!this.note.title?.trim() && !this.note.content?.trim()) {
      const alert = await this.alertController.create({
        header: 'Nota vacía',
        message: 'La nota no tiene contenido. ¿Quieres descartarla?',
        buttons: [
          {
            text: 'Descartar',
            handler: () => {
              this.router.navigate(['/home']);
            }
          },
          {
            text: 'Cancelar',
            role: 'cancel'
          }
        ]
      });
      await alert.present();
      return;
    }

    await this.noteService.saveNote(this.note);
    this.router.navigate(['/home']);
  }

  onContentChange(event: any) {
    this.note.content = event.detail.value;
  }

  onTitleChange(event: any) {
    this.note.title = event.detail.value;
  }
}