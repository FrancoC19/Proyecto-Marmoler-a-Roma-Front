import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormularioGrupoPrecio } from './formulario-grupo-precio';

describe('FormularioGrupoPrecio', () => {
  let component: FormularioGrupoPrecio;
  let fixture: ComponentFixture<FormularioGrupoPrecio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioGrupoPrecio]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormularioGrupoPrecio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
