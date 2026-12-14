import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TablaGruposPrecio } from './tabla-grupos-precio';

describe('TablaGruposPrecio', () => {
  let component: TablaGruposPrecio;
  let fixture: ComponentFixture<TablaGruposPrecio>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablaGruposPrecio]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TablaGruposPrecio);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
