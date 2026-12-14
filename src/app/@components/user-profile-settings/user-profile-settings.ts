import { CommonModule } from '@angular/common';
import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
  ReactiveFormsModule,
} from '@angular/forms';
import { UserService } from '../../services/UsersService';
import { Role } from '../../services/interfaces/role';

@Component({
  selector: 'app-user-profile-settings',
  imports: [ReactiveFormsModule, CommonModule],
  templateUrl: './user-profile-settings.html',
  styleUrl: './user-profile-settings.css',
})
export class UserProfileSettings implements OnInit {
  userservice = inject(UserService);
  profileData: any;
  isSubmitting: Boolean = false;
  errMsg: string = '';
  successMsg: string = '';
  raceEthnicityOptions: string[] = [
    'Prefer not to say',
    'White',
    'Hispanic or Latino',
    'Black or African American',
    'Native American or Alaska Native',
    'Asian',
  ];
  genderOptions: string[] = ['Prefer not to say', 'Non-binary', 'Man', 'Woman'];
  // roleOptions: string[] = ['Prefer not to say', 'Non-binary', 'Man', 'Woman'];
  private fb = inject(FormBuilder);
  roles: Role[] = [];
  profileForm = this.fb.group({
    userDataInfo: new FormGroup({
      firstname: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.maxLength(255),
          Validators.minLength(2),
        ],
      }),
      lastname: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.maxLength(255),
          Validators.minLength(2),
        ],
      }),
      username: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.maxLength(15),
          Validators.minLength(2),
        ],
      }),
      email: new FormControl('', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.email,
          Validators.maxLength(255),
          Validators.minLength(2),
        ],
      }),
      gender: new FormControl('Prefer not to say', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.maxLength(60),
          Validators.minLength(1),
        ],
      }),
      race_ethnicity: new FormControl('Prefer not to say', {
        nonNullable: true,
        validators: [
          Validators.required,
          Validators.maxLength(60),
          Validators.minLength(1),
        ],
      }),

      country: new FormControl('Prefer not to say', {
        nonNullable: false,
        validators: [Validators.maxLength(140), Validators.minLength(1)],
      }),
      city: new FormControl('', {
        nonNullable: false,
        validators: [Validators.maxLength(60), Validators.minLength(1)],
      }),
      state: new FormControl('', {
        nonNullable: false,
        validators: [Validators.maxLength(10), Validators.minLength(1)],
      }),
      zip_code: new FormControl('', {
        nonNullable: false,
        validators: [
          Validators.maxLength(20),
          Validators.minLength(5),
          Validators.pattern('^[0-9]+$'),
        ],
      }),
    }),
    userProfileInfo: new FormGroup({
      bio: new FormControl('', {
        nonNullable: false,
        validators: [Validators.maxLength(110), Validators.minLength(1)],
      }),
      role: new FormControl('', {
        nonNullable: false,
        validators: [Validators.maxLength(50), Validators.minLength(1)],
      }),
      portfolio_link: new FormControl('', {
        nonNullable: false,
        validators: [Validators.maxLength(300), Validators.minLength(1)],
      }),
      linkedin_link: new FormControl('', {
        nonNullable: false,
        validators: [Validators.maxLength(300), Validators.minLength(1)],
      }),
    }),
  });

  ngOnInit() {
    if (this.profileData) {
      console.log('this.profileData:', this.profileData);
      this.profileForm.patchValue(this.profileData);
    }
  }

  getDirtyValues(form: FormGroup): any {
    const dirtyValues: any = {};

    Object.keys(form.controls).forEach((key) => {
      const currentControl = form.controls[key];

      if (currentControl instanceof FormGroup) {
        // Recursively extract changes from nested FormGroups
        const nestedDirtyValues = this.getDirtyValues(currentControl);
        if (Object.keys(nestedDirtyValues).length > 0) {
          dirtyValues[key] = nestedDirtyValues;
        }
      } else if (currentControl.dirty) {
        // Capture value only if the control was modified
        dirtyValues[key] = currentControl.value.trim();
      }
    });

    return dirtyValues;
  }

  submitProfileForm() {
    const changedData = this.getDirtyValues(this.profileForm);

    console.log('changedData:', changedData);

    this.userservice.updateUserData(changedData).subscribe({
      next: (res) => {
        (console.log(res, ' res'),
          (this.successMsg = 'User profile updated successfully.'),
          (this.errMsg = ''));
      },
      error: (err) => {
        console.log(
          'An error has occurred attempting to update user data. Error: ',
          err,
        );
        this.successMsg = '';
        this.errMsg = 'Error updating user profile data.';
      },
    });

    // console.log(
    //   this.profileForm.value,
    //   'this.profileForm.value in submitProfileForm',
    // );
  }
}
