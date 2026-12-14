import { Component, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Header } from "./Componentes/header/header";
import { Footer } from "./Componentes/footer/footer";
import { DialogModal } from "./Componentes/dialog-modal/dialog-modal";
import { filter } from 'rxjs';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, DialogModal, CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('MarmoleriaRomaFront');
  isLoginRoute = false;

  constructor(private router: Router) {
    this.isLoginRoute = this.router.url.includes('/login');
    this.router.events
      .pipe(filter(event => event instanceof NavigationEnd))
      .subscribe((event: any) => {
        this.isLoginRoute = event.url.includes('/login');
      });
  }
}
