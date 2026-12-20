import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkNews } from './network-news';

describe('NetworkNews', () => {
  let component: NetworkNews;
  let fixture: ComponentFixture<NetworkNews>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkNews]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NetworkNews);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
