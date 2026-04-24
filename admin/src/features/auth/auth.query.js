import { useMutation } from "@tanstack/react-query";
import { loginApi, registerApi } from "../../shared/api/auth.api";
import { useAuth } from "../../app/providers/AuthProvider";

export const useLogin = () => {
  const { login } = useAuth();

  return useMutation({
    mutationFn: loginApi,
    onSuccess: (res) => {
      login(res.data);
    },
  });
};

export const useRegister = () =>
  useMutation({
    mutationFn: registerApi,
  });
