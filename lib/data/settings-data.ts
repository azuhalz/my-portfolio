export const MIN_PASSWORD_LENGTH = 8;

export type AccountData = {
  name: string;
  email: string;
};

export type PasswordFormData = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export const initialPasswordFormData: PasswordFormData = {
  currentPassword: "",
  newPassword: "",
  confirmPassword: "",
};
