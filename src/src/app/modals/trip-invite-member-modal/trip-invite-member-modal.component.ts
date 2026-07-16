import { Component, inject, signal } from '@angular/core';
import { FormControl, ReactiveFormsModule } from '@angular/forms';
import { ButtonModule } from 'primeng/button';
import { DynamicDialogConfig, DynamicDialogRef } from 'primeng/dynamicdialog';
import { FloatLabelModule } from 'primeng/floatlabel';
import { InputTextModule } from 'primeng/inputtext';
import { FocusTrapModule } from 'primeng/focustrap';
import { TranslocoDirective } from '@jsverse/transloco';
import { Clipboard } from '@angular/cdk/clipboard';
import { take } from 'rxjs';
import { ApiService } from '../../services/api.service';
import { TripInviteLink } from '../../types/trip';

@Component({
  selector: 'app-trip-invite-member-modal',
  imports: [FloatLabelModule, InputTextModule, ButtonModule, ReactiveFormsModule, FocusTrapModule, TranslocoDirective],
  standalone: true,
  templateUrl: './trip-invite-member-modal.component.html',
  styleUrl: './trip-invite-member-modal.component.scss',
})
export class TripInviteMemberModalComponent {
  memberForm = new FormControl('');
  private apiService = inject(ApiService);
  private config = inject(DynamicDialogConfig);
  private clipboard = inject(Clipboard);
  inviteLink = signal<TripInviteLink | null>(null);
  loadingLink = signal(true);
  copied = signal(false);

  constructor(private ref: DynamicDialogRef) {
    this.apiService
      .getTripInviteLink(this.config.data.tripId)
      .pipe(take(1))
      .subscribe({
        next: (link) => {
          this.inviteLink.set(link);
          this.loadingLink.set(false);
        },
        error: () => this.loadingLink.set(false),
      });
  }

  createLink() {
    this.loadingLink.set(true);
    this.apiService
      .createTripInviteLink(this.config.data.tripId)
      .pipe(take(1))
      .subscribe({
        next: (link) => {
          this.inviteLink.set(link);
          this.loadingLink.set(false);
        },
        error: () => this.loadingLink.set(false),
      });
  }

  copyLink() {
    const url = this.inviteLink()?.url;
    if (!url) return;
    this.clipboard.copy(url);
    this.copied.set(true);
    setTimeout(() => this.copied.set(false), 1600);
  }

  deleteLink() {
    this.apiService
      .deleteTripInviteLink(this.config.data.tripId)
      .pipe(take(1))
      .subscribe({ next: () => this.inviteLink.set(null) });
  }

  closeDialog() {
    if (!this.memberForm.value) return;

    this.ref.close(this.memberForm.value);
  }
}
