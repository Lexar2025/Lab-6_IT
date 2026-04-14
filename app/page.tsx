"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useRouter } from "next/navigation";

const schema = yup
  .object({
    user_name: yup
      .string()
      .min(3, "Минимум 3 символа")
      .required("Обязательное поле"),
    email: yup
      .string()
      .email("Неверный формат email")
      .required("Обязательное поле"),
    age: yup
      .number()
      .typeError("Введите число")
      .positive("Возраст должен быть положительным")
      .integer("Возраст должен быть целым числом")
      .min(1, "Минимальный возраст — 1")
      .max(120, "Максимальный возраст — 120")
      .required("Обязательное поле"),
    password: yup
      .string()
      .min(6, "Минимум 6 символов")
      .required("Обязательное поле"),
    confirm_password: yup
      .string()
      .oneOf([yup.ref("password")], "Пароли должны совпадать")
      .required("Обязательное поле"),
  })
  .required();

type FormData = yup.InferType<typeof schema>;

export default function RegisterPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = (data: FormData) => {
    console.log("Registration data:", data);
    router.push("/posts");
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
        <h1 className="text-2xl font-bold text-center text-gray-800 mb-6">
          Регистрация
        </h1>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {/* user_name */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Имя пользователя
            </label>
            <input
              {...register("user_name")}
              placeholder="user_name"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.user_name && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.user_name.message}
              </p>
            )}
          </div>

          {/* email */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Email
            </label>
            <input
              {...register("email")}
              type="email"
              placeholder="example@mail.com"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.email && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* age */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Возраст
            </label>
            <input
              {...register("age")}
              type="number"
              placeholder="age"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.age && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.age.message}
              </p>
            )}
          </div>

          {/* password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Пароль
            </label>
            <input
              {...register("password")}
              type="password"
              placeholder="••••••"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.password && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.password.message}
              </p>
            )}
          </div>

          {/* confirm_password */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Подтвердите пароль
            </label>
            <input
              {...register("confirm_password")}
              type="password"
              placeholder="••••••"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.confirm_password && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.confirm_password.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 rounded-lg transition-colors mt-2"
          >
            Зарегистрироваться
          </button>
        </form>
      </div>
    </div>
  );
}
