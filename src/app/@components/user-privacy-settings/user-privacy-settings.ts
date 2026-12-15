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
  showNewPwd: Boolean = false;
  verifyNewPwd: Boolean = false;

  //private fb = inject(NonNullableFormBuilder);
  private fb = inject(FormBuilder);
  privacyForm = this.fb.group(
    {
      oldPwd: { value: '', disabled: true },
      newPwd: [
        '',
        {
          nonNullable: true,
          Validators: [
            Validators.required,
            Validators.minLength(10),
            Validators.maxLength(250),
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

  //   loginForm = this.fb.nonNullable.group({
  //   username: ['', Validators.required],
  //   password: ['', Validators.required],
  // });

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
    console.log('privacy form submitting');
  }
}
