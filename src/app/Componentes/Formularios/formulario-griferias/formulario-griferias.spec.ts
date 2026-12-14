import { ComponentFixture, TestBed } from '@angular/core/testing';

import { FormularioGriferias } from './formulario-griferias';

describe('FormularioGriferias', () => {
  let component: FormularioGriferias;
  let fixture: ComponentFixture<FormularioGriferias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [FormularioGriferias]
    })
    .compileComponents();

    fixture = TestBed.createComponent(FormularioGriferias);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
