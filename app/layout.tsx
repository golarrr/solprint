import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'SOLPRINT — Every wallet has a story', description: 'Discover the trader behind the wallet.' };
export default function Layout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
