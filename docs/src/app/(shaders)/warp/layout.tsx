import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Warp Shader • Collab.ly Lab',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
