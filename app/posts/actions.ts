"use server";

import { revalidatePath } from "next/cache";

/**
 * Server Action — инвалидирует кэш страницы /posts.
 * После вызова Next.js пометит маршрут как устаревший:
 * следующий запрос к /posts будет обработан заново на сервере,
 * а не отдан из кэша.
 */
export async function revalidatePostsPage() {
  revalidatePath("/posts");
}
