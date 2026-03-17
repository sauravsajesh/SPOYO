import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { AnimatedBackground } from "../components/AnimatedBackground";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "SPOYO | Spotify to YouTube Playlist Converter",
  description: "Instantly convert Spotify playlists to YouTube without login. 100% free.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className={`${inter.className} min-h-screen bg-black text-white selection:bg-spotify-green selection:text-black`}>
        <AnimatedBackground />
        {children}
      </body>
    </html>
  );
}
