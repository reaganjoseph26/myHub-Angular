import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkMessages } from './network-messages';

describe('NetworkMessages', () => {
  let component: NetworkMessages;
  let fixture: ComponentFixture<NetworkMessages>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkMessages]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NetworkMessages);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
