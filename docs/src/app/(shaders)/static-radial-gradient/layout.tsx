import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Static Radial Gradient Shader • Collab.ly Lab',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
