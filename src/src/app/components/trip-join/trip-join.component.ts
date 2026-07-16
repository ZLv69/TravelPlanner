import { Component, inject, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { TranslocoDirective } from '@jsverse/transloco';
import { take } from 'rxjs';
import { ApiService } from '../../services/api.service';

@Component({
  selector: 'app-trip-join',
  standalone: true,
  imports: [TranslocoDirective],
  templateUrl: './trip-join.component.html',
})
export class TripJoinComponent {
  private apiService = inject(ApiService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  hasError = signal(false);

  constructor() {
    const token = this.route.snapshot.paramMap.get('token');
    if (!token) {
      this.hasError.set(true);
      return;
    }

    this.apiService
      .joinTripInvite(token)
      .pipe(take(1))
      .subscribe({
        next: ({ trip_id }) => this.router.navigate(['/trips', trip_id]),
        error: () => this.hasError.set(true),
      });
  }
}
