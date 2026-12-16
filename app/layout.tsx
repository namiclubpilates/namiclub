import type { Metadata } from "next";
import "./globals.css";
import AuthRedirect from "./auth-redirect";
export const metadata: Metadata = { title: "Nami Pilates Club | Ruch w twoim rytmie.", description: "Nami Pilates Club. Reformer, mata i zajęcia indywidualne. Sprawdź grafik i zarezerwuj zajęcia online." };
export default function RootLayout({children}:{children:React.ReactNode}){return <html lang="pl"><body><AuthRedirect/>{children}</body></html>}
