import { ComponentFixture, TestBed } from '@angular/core/testing';

import { BuscadorMultiple } from './buscador-multiple';

describe('BuscadorMultiple', () => {
  let component: BuscadorMultiple;
  let fixture: ComponentFixture<BuscadorMultiple>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [BuscadorMultiple]
    })
    .compileComponents();

    fixture = TestBed.createComponent(BuscadorMultiple);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
