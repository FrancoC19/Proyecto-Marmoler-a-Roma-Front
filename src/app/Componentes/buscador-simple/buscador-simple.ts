import { Component, computed, ElementRef, forwardRef, HostListener, inject, input, signal } from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { OpcionBuscador } from '../buscador-multiple/buscador-multiple';

@Component({
  selector: 'app-buscador-simple',
  templateUrl: './buscador-simple.html',
  styleUrl: './buscador-simple.css',
  providers: [{
    provide: NG_VALUE_ACCESSOR,
    useExisting: forwardRef(() => BuscadorSimple),
    multi: true,
  }],
})
export class BuscadorSimple implements ControlValueAccessor {
  private readonly el = inject(ElementRef);

  opciones = input<OpcionBuscador[]>([]);
  placeholder = input('Buscar...');

  valor = signal<number | null>(null);
  texto = signal('');
  abierto = signal(false);
  deshabilitado = signal(false);

  private onChange: (v: number | null) => void = () => {};
  onTouched: () => void = () => {};

  private norm(s: string) {
    return s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
  }

  etiqueta = computed(() =>
    this.opciones().find(o => o.id === this.valor())?.etiqueta ?? '');

  filtradas = computed(() => {
    const t = this.norm(this.texto().trim());
    return this.opciones().filter(o =>
      !t || this.norm(`${o.etiqueta} ${o.detalle ?? ''}`).includes(t));
  });

  // --- ControlValueAccessor ---
  writeValue(v: any) { this.valor.set(v != null && v !== '' ? Number(v) : null); }
  registerOnChange(fn: any) { this.onChange = fn; }
  registerOnTouched(fn: any) { this.onTouched = fn; }
  setDisabledState(d: boolean) { this.deshabilitado.set(d); }

  // --- interacción ---
  abrir(input: HTMLInputElement) {
    this.texto.set('');
    this.abierto.set(true);
    input.select();
  }

  elegir(id: number) {
    this.valor.set(id);
    this.onChange(id);
    this.cerrar();
  }

  limpiar() {
    this.valor.set(null);
    this.onChange(null);
    this.texto.set('');
  }

  enter(e: Event) {
    e.preventDefault();
    const primera = this.filtradas()[0];
    if (primera) this.elegir(primera.id);
  }

  cerrar() {
    this.abierto.set(false);
    this.texto.set('');
    this.onTouched();
  }

  @HostListener('document:click', ['$event'])
  clicAfuera(e: Event) {
    if (this.abierto() && !this.el.nativeElement.contains(e.target)) this.cerrar();
  }
}