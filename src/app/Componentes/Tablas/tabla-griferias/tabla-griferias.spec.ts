import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TablaGriferias } from './tabla-griferias';

describe('TablaGriferias', () => {
  let component: TablaGriferias;
  let fixture: ComponentFixture<TablaGriferias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TablaGriferias]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TablaGriferias);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
