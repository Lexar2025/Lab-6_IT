# Лабораторная работа №6 — Валидация форм

## Запуск проекта

```bash
npm install
npm run dev
```

Откроется на `http://localhost:3000`

---

## Что делает проект

Два маршрута с формами:

| URL | Что там |
|-----|---------|
| `/` | Форма регистрации |
| `/posts` | Страница постов с датой и кнопкой |
| `/posts/create` | Форма создания поста |

Сценарий работы: заполняешь регистрацию → попадаешь на `/posts` → жмёшь «Create Post» → попадаешь на `/posts/create` → отправляешь пост → возвращаешься на `/posts`.

---

## Архитектура

```
lab6/
├── app/                        # Next.js App Router
│   ├── layout.tsx              # Корневой layout (html + body)
│   ├── globals.css             # Глобальные стили (Tailwind v4)
│   ├── page.tsx                # Страница "/" — форма регистрации
│   └── posts/
│       ├── page.tsx            # Страница "/posts"
│       └── create/
│           └── page.tsx        # Страница "/posts/create"
├── package.json
├── next.config.ts
├── tsconfig.json
└── postcss.config.mjs
```

Все три страницы — **Client Components** (`"use client"`), потому что они работают с формами, состоянием и навигацией (хуки `useForm`, `useRouter`, `useState`, `useEffect`).

---

## Зависимости и зачем они нужны

```json
"react-hook-form"       — управление состоянием формы
"@hookform/resolvers"   — адаптер, связывающий react-hook-form с Yup
"yup"                   — библиотека для описания и валидации схем данных
```

### Почему React Hook Form, а не обычный useState?

Обычный подход — хранить каждое поле в `useState` и писать `onChange` руками. React Hook Form делает это автоматически: регистрирует поля через `ref`, не перерисовывает компонент при каждом нажатии клавиши и сразу отдаёт объект `errors` с сообщениями.

---

## Разбор кода

### Форма регистрации (`app/page.tsx`)

#### Схема валидации Yup

```ts
const schema = yup.object({
  user_name: yup.string().min(3, "Минимум 3 символа").required("Обязательное поле"),
  email: yup.string().email("Неверный формат email").required("..."),
  age: yup.number()
    .typeError("Введите число")   // срабатывает, если ввели текст в поле number
    .positive("...")
    .integer("...")
    .min(1, "...").max(120, "...")
    .required("..."),
  password: yup.string().min(6, "...").required("..."),
  confirm_password: yup.string()
    .oneOf([yup.ref("password")], "Пароли должны совпадать")  // сравниваем с другим полем
    .required("..."),
}).required();
```

`yup.ref("password")` — ссылка на значение поля `password` в той же схеме. Именно так реализуется проверка совпадения паролей.

#### Хук useForm

```ts
const { register, handleSubmit, formState: { errors } } = useForm<FormData>({
  resolver: yupResolver(schema),   // передаём схему Yup
});
```

- `register` — функция, которая привязывает `<input>` к форме через spread: `{...register("user_name")}`
- `handleSubmit` — обёртка вокруг `onSubmit`, сначала запускает валидацию и вызывает callback только при успехе
- `errors` — объект с ошибками: `errors.user_name.message` вернёт строку из схемы

#### Привязка поля к форме

```tsx
<input {...register("user_name")} placeholder="user_name" />
{errors.user_name && (
  <p role="alert">{errors.user_name.message}</p>
)}
```

`{...register("user_name")}` раскрывается в `{ name, ref, onChange, onBlur }` — стандартные атрибуты HTML input. `role="alert"` нужен для скринридеров.

#### Редирект после успешной валидации

```ts
const onSubmit = (data: FormData) => {
  router.push("/posts");  // вызывается ТОЛЬКО если Yup не нашёл ошибок
};
```

`handleSubmit(onSubmit)` — если есть ошибки, `onSubmit` не вызывается, форма просто показывает сообщения.

---

### Server Action для инвалидации кэша (`app/posts/actions.ts`)

```ts
"use server";

import { revalidatePath } from "next/cache";

export async function revalidatePostsPage() {
  revalidatePath("/posts");
}
```

Директива `"use server"` в начале файла — это маркер для Next.js: все функции в этом файле являются **Server Actions**. Они выполняются исключительно на сервере, даже если их вызывают из клиентских компонентов.

`revalidatePath("/posts")` помечает маршрут `/posts` как устаревший в кэше Next.js. После этого следующий запрос к `/posts` не будет отдан из кэша — Next.js выполнит рендер заново.

---

### Страница постов (`app/posts/page.tsx`)

```tsx
import { revalidatePostsPage } from "./actions";

const PostsPage = async () => {
  await revalidatePostsPage(); // инвалидируем кэш этой страницы
  const date = new Date().toISOString();
  ...
};
```

Это **Server Component** (нет `"use client"`). Компонент стал `async` — это необходимо, чтобы использовать `await` для вызова Server Action.

**Как это работает:**

1. Пользователь открывает `/posts`
2. Server Component рендерится на сервере, вызывает `revalidatePostsPage()`
3. `revalidatePath("/posts")` сбрасывает кэш этого маршрута
4. Дата вычисляется в текущем рендере — всегда свежая
5. При следующем посещении (в т.ч. через кнопку «Назад») кэш уже помечен как устаревший → Next.js делает новый серверный рендер

**Разделение ответственности:**

Логика инвалидации вынесена в отдельный файл `actions.ts`. Страница (`page.tsx`) не знает деталей кэширования — она просто вызывает `revalidatePostsPage()`. Это делает код масштабируемым: ту же функцию можно вызвать и из формы создания поста (`/posts/create`) после успешной отправки.

---

### Форма создания поста (`app/posts/create/page.tsx`)

```ts
const onSubmit = async (data: FormData) => {
  const response = await fetch("https://jsonplaceholder.typicode.com/posts", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...data, userId: 1 }),
  });
  const result = await response.json();
  console.log("Created post:", result);  // API возвращает объект с id: 101

  router.push("/posts");  // редирект обратно
};
```

`jsonplaceholder.typicode.com` — это тестовое API. Оно принимает POST-запрос, имитирует создание ресурса и возвращает объект с `id: 101` (всегда одинаковый, данные реально не сохраняются).

Поле `isSubmitting` из `formState` — `true` во время ожидания ответа от сервера. Используется чтобы задизейблить кнопку и показать «Отправка...».

---

## TypeScript: типизация формы

```ts
type FormData = yup.InferType<typeof schema>;
```

`InferType` автоматически выводит TypeScript-тип из Yup-схемы. Не нужно писать тип вручную — он обновится сам при изменении схемы.

---

## Полезные команды

```bash
npm run dev      # запуск в режиме разработки (localhost:3000)
npm run build    # production сборка
npm run lint     # проверка ESLint
```

---

## Частые вопросы

**Почему `noValidate` на теге `<form>`?**
Отключает браузерную валидацию HTML5 (красные рамки и всплывашки). Вся валидация идёт через Yup — так мы полностью контролируем сообщения об ошибках.

**Почему `type="number"` для поля age, но в Yup стоит `.typeError("Введите число")`?**
`type="number"` в HTML не гарантирует, что значение будет числом (пользователь может вставить текст программно). `.typeError` — это защита на уровне схемы.
