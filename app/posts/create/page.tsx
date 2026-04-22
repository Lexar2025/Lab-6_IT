"use client";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { revalidatePostsPage } from "../actions";

const schema = yup
  .object({
    title: yup
      .string()
      .min(3, "Минимум 3 символа")
      .required("Обязательное поле"),
    body: yup
      .string()
      .min(10, "Минимум 10 символов")
      .required("Обязательное поле"),
  })
  .required();

type FormData = yup.InferType<typeof schema>;

export default function CreatePostPage() {
  const router = useRouter();
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormData>({
    resolver: yupResolver(schema),
  });

  const onSubmit = async (data: FormData) => {
    const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...data, userId: 1 }),
    });

    const result = await response.json();
    console.log("Created post:", result);

    revalidatePostsPage(); // Инвалидируем кэш страницы /posts
  };

  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-md p-8">
        <div className="flex items-center gap-3 mb-6">
          <Link
            href="/posts"
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            ← Назад
          </Link>
          <h1 className="text-2xl font-bold text-gray-800">Создать пост</h1>
        </div>

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
          {/* title */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Заголовок
            </label>
            <input
              {...register("title")}
              placeholder="title"
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.title && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.title.message}
              </p>
            )}
          </div>

          {/* body */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              Текст поста
            </label>
            <textarea
              {...register("body")}
              placeholder="body"
              rows={5}
              className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
            />
            {errors.body && (
              <p role="alert" className="text-red-500 text-xs mt-1">
                {errors.body.message}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-2 rounded-lg transition-colors"
          >
            {isSubmitting ? "Отправка..." : "Опубликовать"}
          </button>
        </form>
      </div>
    </div>
  );
}
