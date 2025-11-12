import { AbstractControl } from "@angular/forms"

export function isPasswordMatch(FormGroup: AbstractControl) {
  const password = FormGroup.get('password')?.value
  const passwordCheck = FormGroup.get('passwordCheck')?.value

  return password === passwordCheck ? null : { passwordMismatch: true }
}