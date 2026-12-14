import { Component } from '@angular/core';
import {  computed, ElementRef, HostListener, inject, input, model, signal } from '@angular/core';

export interface OpcionBuscador { id: number; etiqueta: string; detalle?: string; }

@Component({
  selector: 'app-buscador-multiple',
  imports: [],
  templateUrl: './buscador-multiple.html',
  styleUrl: './buscador-multiple.css',
})
export class BuscadorMultiple {
private readonly el = inject(ElementRef);

  opciones = input<OpcionBuscador[]>([]);
  placeholder = input('Buscar...');
  seleccionados = model<number[]>([]);

  texto = signal('');
  abierto = signal(false);

  private norm(s: string) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  elegidas = computed(() => this.opciones().filter(o => this.seleccionados().includes(o.id)));

  filtradas = computed(() => {
    const t = this.norm(this.texto().trim());
    return this.opciones().filter(o =>
      !this.seleccionados().includes(o.id) &&
      (!t || this.norm(`${o.etiqueta} ${o.detalle ?? ''}`).includes(t)));
  });

  agregar(id: number) {
    this.seleccionados.update(l => [...l, id]);
    this.texto.set('');
  }

  quitar(id: number) {
    this.seleccionados.update(l => l.filter(x => x !== id));
  }

  enter(e: Event) {
    e.preventDefault();
    const primera = this.filtradas()[0];
    if (primera) this.agregar(primera.id);
  }

  borrar() {
    if (this.texto() === '' && this.seleccionados().length) {
      this.seleccionados.update(l => l.slice(0, -1));
    }
  }

  @HostListener('document:click', ['$event'])
  clicAfuera(e: Event) {
    if (!this.el.nativeElement.contains(e.target)) this.abierto.set(false);
  }
}
