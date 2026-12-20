import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkHubbies } from './network-hubbies';

describe('NetworkHubbies', () => {
  let component: NetworkHubbies;
  let fixture: ComponentFixture<NetworkHubbies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkHubbies]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NetworkHubbies);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
