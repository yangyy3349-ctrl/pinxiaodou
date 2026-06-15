import type { Metadata } from "next";

import { Toaster } from "sonner";

import "./globals.css";

export const metadata: Metadata = {
  title: "拼小豆",
  description: "把图片转换成拼豆像素方案，并自动计算颜色库存。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN" className="h-full antialiased">
      <body className="flex min-h-full flex-col">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-panel focus:px-4 focus:py-2 focus:text-sm focus:shadow-lg"
        >
          跳到主内容
        </a>
        {children}
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
