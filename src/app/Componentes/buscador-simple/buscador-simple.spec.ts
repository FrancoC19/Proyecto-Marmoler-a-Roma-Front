import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscadorSimple } from './buscador-simple';

describe('BuscadorSimple', () => {
  let component: BuscadorSimple;
  let fixture: ComponentFixture<BuscadorSimple>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscadorSimple]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscadorSimple);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
