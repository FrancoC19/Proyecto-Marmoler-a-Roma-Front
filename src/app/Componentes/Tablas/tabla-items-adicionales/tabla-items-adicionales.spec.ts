import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TablaItemsAdicionales } from './tabla-items-adicionales';

describe('TablaItemsAdicionales', () => {
  let component: TablaItemsAdicionales;
  let fixture: ComponentFixture<TablaItemsAdicionales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablaItemsAdicionales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TablaItemsAdicionales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
