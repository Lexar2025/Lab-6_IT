import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Лабораторная работа №6 | Валидация форм",
  description: "React Hook Form + Yup валидация",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body className="antialiased min-h-screen bg-gray-50">
        {children}
      </body>
    </html>
  );
}
