import { Component, inject, OnInit } from '@angular/core';
import {
  FormBuilder,
  FormGroup,
  FormControl,
  Validators,
  NonNullableFormBuilder,
  ReactiveFormsModule,
} from '@angular/forms';
import { UserService } from '../../services/UsersService';

@Component({
  selector: 'app-user-preferences-settings',
  imports: [ReactiveFormsModule],
  templateUrl: './user-preferences-settings.html',
  styleUrl: './user-preferences-settings.css',
})
export class UserPreferencesSettings implements OnInit {
  preferencesData: any;
  isSubmitting: Boolean = false;
  errMsg: string = '';
  successMsg: string = '';
  userservice = inject(UserService);
  private fb = inject(NonNullableFormBuilder);
  preferencesForm = this.fb.group({
    show_location: [true],
    show_likes: [true],
    allow_search: [false],
    show_achievements: [true],
    show_socials: [true],
    show_followers: [true],
    allow_nominations: [true],
    allow_like_followers_alerts: [true],
    allow_post_replies_alerts: [true],
    allow_weekly_changes_alerts: [true],
  });

  ngOnInit() {
    if (this.preferencesData) {
      console.log(this.preferencesData, 'this.preferencesForm in ngOnInit');
      this.preferencesForm.patchValue(this.preferencesData);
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
        dirtyValues[key] = currentControl.value;
      }
    });

    return dirtyValues;
  }

  submitPreferencesForm() {
    //const changedData = this.getDirtyValues(this.preferencesForm);
    const userSettingInfo: any = {
      userSettingInfo: this.getDirtyValues(this.preferencesForm),
    };
    console.log('Payload:', userSettingInfo);

    this.userservice.updateUserData(userSettingInfo).subscribe({
      next: (res) => {
        (console.log(res, ' res'), (this.successMsg = 'User profile updated successfully.'), (this.errMsg = ''));
      },
      error: (err) => {
        console.log(
          'An error has occurred attempting to update user data. Error: ',
          err,
        );
        this.successMsg = '';
        this.errMsg = 'Error updating user preferences.';
      },
    });

    // console.log(
    //   this.profileForm.value,
    //   'this.profileForm.value in submitProfileForm',
    // );
  }
}
