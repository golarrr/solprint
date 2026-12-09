import type { Metadata } from 'next';
import './globals.css';
export const metadata: Metadata = { title: 'SOLPRINT — Public Solana wallet lookup', description: 'Look up a public Solana address: current SOL and SPL token balances, CoinGecko token prices when available, and recent activity.', icons: { icon: '/brand/approved-square.svg' } };
export default function Layout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="en"><body>{children}</body></html>; }
