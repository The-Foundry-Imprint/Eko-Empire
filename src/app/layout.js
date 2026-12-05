import './globals.css';

export const metadata = {
  title: 'Eko Empire 3D',
  description: 'Drive Lagos, build empires, save cash, and challenge friends in 60s duels.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="bg-slate-950 text-white antialiased overflow-hidden m-0 p-0">
        {children}
      </body>
    </html>
  );
}
