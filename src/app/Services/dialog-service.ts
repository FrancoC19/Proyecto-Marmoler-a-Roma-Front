import { Injectable, signal } from '@angular/core';

export interface DialogOption {
  label: string;
  value: string;
}

export type DialogState =
  | { kind: 'alert'; message: string; resolve: () => void }
  | { kind: 'confirm'; message: string; resolve: (result: boolean) => void }
  | { kind: 'select'; message: string; options: DialogOption[]; resolve: (result: string | null) => void }
  | null;

@Injectable({ providedIn: 'root' })
export class DialogService {
  readonly state = signal<DialogState>(null);
  readonly selected = signal<string | null>(null);

  alert(message: string): Promise<void> {
    return new Promise(resolve => {
      this.state.set({ kind: 'alert', message, resolve });
    });
  }

  confirm(message: string): Promise<boolean> {
    return new Promise(resolve => {
      this.state.set({ kind: 'confirm', message, resolve });
    });
  }

  select(message: string, options: DialogOption[]): Promise<string | null> {
    return new Promise(resolve => {
      this.selected.set(options.length > 0 ? options[0].value : null);
      this.state.set({ kind: 'select', message, options, resolve });
    });
  }

  setSelected(value: string) {
    this.selected.set(value);
  }

  accept() {
    const s = this.state();
    if (!s) return;
    this.state.set(null);
    if (s.kind === 'alert') s.resolve();
    else if (s.kind === 'confirm') s.resolve(true);
    else s.resolve(this.selected());
  }

  cancel() {
    const s = this.state();
    if (!s) return;
    this.state.set(null);
    if (s.kind === 'confirm') s.resolve(false);
    else if (s.kind === 'select') s.resolve(null);
  }
}
