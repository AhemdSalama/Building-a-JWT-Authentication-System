import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../../environments/environment.development';

@Component({
  selector: 'app-profile',
  imports: [],
  templateUrl: './profile.html',
  styleUrl: './profile.css',
})
export class Profile implements OnInit {
  userData: any = null;
  errorMessage = '';

  constructor(
    private authService: AuthService,
    private http: HttpClient,
  ) {}

  ngOnInit(): void {
    this.http.get(`${environment.apiUrl}/profile`).subscribe({
      next: (res: any) => {
        this.userData = res.user;
        console.log(this.userData);
      },
      error: (err) => {
        console.error('Failed to fetch profile', err);
        this.errorMessage = "Couldn't load profile data";
      },
    });
  }
  onLogout() {
    this.authService.logout();
  }
}
