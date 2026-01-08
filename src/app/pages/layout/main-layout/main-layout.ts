import { Component, HostListener } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterOutlet } from '@angular/router';
import { AuthorityToCremateRemainsPrinting } from "../../../printing-forms/authority-to-cremate-remains-printing/authority-to-cremate-remains-printing";
import { FuneralContractEntry } from "../../../entry-forms/funeral-contract-entry/funeral-contract-entry";
import { DevSeedService } from '../../../services/dev-seed.service';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink],
  templateUrl: './main-layout.html',
  styleUrl: './main-layout.scss'
})
export class MainLayout {
  showContractModal = false;
  devSeedService: any;

  isSeeding = false;

  constructor(private router: Router, private devSeed: DevSeedService) {}
  
  async generateDummyData() {
    if (this.isSeeding) return;

    if (!confirm('Generate dummy data? DEV ONLY.')) return;

    this.isSeeding = true;

    try {
      await this.devSeed.seedAll();
      alert('Dummy data generated');
    } catch (err) {
      console.error(err);
      alert('Seeding failed');
    } finally {
      this.isSeeding = false;
    }
  }


  openModal() {
    this.showContractModal = true;
  }

  closeModal() {
    this.showContractModal = false;
  }
  /** Controls user dropdown visibility */
  isUserMenuOpen = false;

  /** Static user data (replace with Auth service later) */
  currentUser = {
    name: 'Admin User',
    email: 'admin@gegatoabecia.com',
    role: 'Administrator'
  };



  /** Toggle dropdown */
  toggleUserMenu(): void {
    this.isUserMenuOpen = !this.isUserMenuOpen;
  }

  /** Close dropdown */
  closeUserMenu(): void {
    this.isUserMenuOpen = false;
  }

  /** Logout action (replace later) */
  logout(): void {
    this.isUserMenuOpen = false;
    this.router.navigate(['/login']);
  }

  /** Close dropdown when clicking outside */
  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent): void {
    const target = event.target as HTMLElement;
    if (!target.closest('.user-menu')) {
      this.isUserMenuOpen = false;
    }
  }
}
