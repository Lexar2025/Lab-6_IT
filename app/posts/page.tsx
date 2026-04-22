import Link from "next/link";

type Post = {
  id: number;
  title: string;
  body: string;
  userId: number;
};

const PostsPage = async () => {
  const date = new Date().toISOString();

  const res = await fetch("https://jsonplaceholder.typicode.com/posts", {
    next: { revalidate: 0 },
  });
  const posts: Post[] = await res.json();

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 gap-6">
      <div className="bg-white rounded-2xl shadow-md p-8 w-full max-w-2xl">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-2xl font-bold text-gray-800">Посты</h1>
          <Link
            href="/posts/create"
            className="bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2 rounded-lg transition-colors text-sm"
          >
            + Создать пост
          </Link>
        </div>

        <div className="bg-gray-50 rounded-lg px-4 py-2 mb-6 text-xs text-gray-500 font-mono">
          Страница отрендерена: {date}
        </div>

        <div className="flex flex-col gap-4">
          {posts.map((post) => (
            <div
              key={post.id}
              className="border border-gray-200 rounded-xl p-4 hover:shadow-sm transition-shadow"
            >
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-sm font-semibold text-gray-800 capitalize">
                  {post.title}
                </h2>
                <span className="text-xs text-gray-400 shrink-0">#{post.id}</span>
              </div>
              <p className="text-xs text-gray-500 mt-1 leading-relaxed">{post.body}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PostsPage;
