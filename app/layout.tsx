import type { Metadata, Viewport } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter" });
const jetbrains = JetBrains_Mono({ subsets: ["latin"], variable: "--font-jetbrains" });

export const metadata: Metadata = {
  title: "Parineeta Rao · AI & Data Science",
  description:
    "Final-year AI & Data Science student in Mumbai. I build, evaluate and ship AI systems, then try to break them.",
};

export const viewport: Viewport = { themeColor: "#090b0c" };

/* Sets the motion preference before first paint. If the app never starts, shows everything. */
const motionScript = `(function(){var m;try{m=localStorage.getItem("motion")}catch(e){}
if(m!=="on"&&m!=="off")m=matchMedia("(prefers-reduced-motion: reduce)").matches?"off":"on";
document.documentElement.dataset.motion=m;
setTimeout(function(){var d=document.documentElement.dataset;if(d.ready===undefined){d.motion="off";d.noapp=""}},6000)})()`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={`${inter.variable} ${jetbrains.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: motionScript }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
