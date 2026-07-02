import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Mesh Gradient Shader • Collab.ly Lab',
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
