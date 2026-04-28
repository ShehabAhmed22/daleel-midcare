import { useMutation } from "@tanstack/react-query";
import {
  loginApi,
  registerApi,
  forgotPasswordApi,
  verifyOTPApi,
  resetPasswordApi,
} from "../../shared/api/auth.api";
import { useAuth } from "../../app/providers/AuthProvider";

export const useLogin = () => {
  const { login } = useAuth();
  return useMutation({
    mutationFn: loginApi,
    onSuccess: (res) => login(res.data),
  });
};

export const useRegister = () => useMutation({ mutationFn: registerApi });

export const useForgotPassword = () =>
  useMutation({ mutationFn: forgotPasswordApi });

export const useVerifyOTP = () => useMutation({ mutationFn: verifyOTPApi });

export const useResetPassword = () =>
  useMutation({ mutationFn: resetPasswordApi });
