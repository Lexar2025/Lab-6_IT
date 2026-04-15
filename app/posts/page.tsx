import Link from "next/link";
import { revalidatePostsPage } from "./actions";

const PostsPage = async () => {
  // Вызываем Server Action — она инвалидирует кэш /posts через revalidatePath.
  // Это гарантирует: каждый раз когда мы рендерим эту страницу,
  // Next.js знает что кэш устарел и при следующем запросе пересчитает её заново.
  await revalidatePostsPage();

  const date = new Date().toISOString();

  return (
    <div className="min-h-screen flex flex-col items-center justify-center gap-6 p-8">
      <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-md text-center">
        <h1 className="text-2xl font-bold text-gray-800 mb-4">Посты</h1>

        <div className="bg-gray-50 rounded-lg p-4 mb-6">
          <p className="text-xs text-gray-500 mb-1">Текущая дата и время:</p>
          <span className="text-sm font-mono text-gray-700">{date}</span>
        </div>

        <Link
          href="/posts/create"
          className="inline-block bg-blue-600 hover:bg-blue-700 text-white font-semibold px-6 py-2 rounded-lg transition-colors"
        >
          Create Post
        </Link>
      </div>
    </div>
  );
};

export default PostsPage;
