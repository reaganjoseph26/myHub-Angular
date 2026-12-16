import { Component, inject, OnInit } from '@angular/core';
import {
  AbstractControl,
  FormBuilder,
  NonNullableFormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  ValidatorFn,
  Validators,
} from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { UserService } from '../../services/UsersService';

@Component({
  selector: 'app-user-privacy-settings',
  imports: [ReactiveFormsModule, MatIconModule],
  templateUrl: './user-privacy-settings.html',
  styleUrl: './user-privacy-settings.css',
})
export class UserPrivacySettings implements OnInit {
  privacyData: any;
  isSubmitting: Boolean = false;
  errMsg: string = '';
  successMsg: string = '';
  showNewPwd: Boolean = false;
  verifyNewPwd: Boolean = false;

  //private fb = inject(NonNullableFormBuilder);
  private userservice = inject(UserService);
  private fb = inject(FormBuilder);
  privacyForm = this.fb.group(
    {
      oldPwd: { value: '', disabled: true },
      newPwd: [
        '',
        {
          nonNullable: true,
          validators: [
            Validators.minLength(10),
            Validators.maxLength(250),
            Validators.required,
          ],
        },
      ],
      verifyPwd: [
        '',
        {
          nonNullable: true,
          validators: [Validators.required],
        },
      ],
    },
    {
      validators: this.passwordMatchValidator, // <--- Applied globally to cross-validate fields
    },
  );

  ngOnInit() {
    if (this.privacyData) {
      this.privacyForm.patchValue(this.privacyData);
    }
  }

  passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword = control.get('newPwd')?.value;
    const confirmPassword = control.get('verifyPwd')?.value;
    return newPassword && confirmPassword && newPassword !== confirmPassword
      ? { passwordMismatch: true }
      : null;
  }

  submitPrivacyForm() {
    var formDataObj = { password: this.privacyForm.value.newPwd };
    const changedData: any = { userDataInfo: formDataObj };

    //return;
    this.userservice.updateUserData(changedData).subscribe({
      next: (res) => {
        (console.log(res, ' res'),
          (this.successMsg = 'User data updated successfully.'),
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
  }
}
