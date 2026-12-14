import { Component, inject } from '@angular/core';
import { DialogService } from '../../Services/dialog-service';

@Component({
  selector: 'app-dialog-modal',
  imports: [],
  templateUrl: './dialog-modal.html',
  styleUrl: './dialog-modal.css',
})
export class DialogModal {
  protected readonly dialog = inject(DialogService);
}
