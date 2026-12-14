import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormularioItemAdicional } from './formulario-item-adicional';

describe('FormularioItemAdicional', () => {
  let component: FormularioItemAdicional;
  let fixture: ComponentFixture<FormularioItemAdicional>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioItemAdicional]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormularioItemAdicional);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
