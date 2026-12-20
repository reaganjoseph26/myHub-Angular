import { ComponentFixture, TestBed } from '@angular/core/testing';

import { NetworkFindHubbies } from './network-find-hubbies';

describe('NetworkFindHubbies', () => {
  let component: NetworkFindHubbies;
  let fixture: ComponentFixture<NetworkFindHubbies>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [NetworkFindHubbies]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NetworkFindHubbies);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
