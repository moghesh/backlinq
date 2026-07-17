import "./globals.css";

export const metadata = {
  title: "LaunchJet - Submit Your AI Startup to 130+ Directories Instantly",
  description: "Get backlinks, domain authority, and organic traffic automatically. The ultimate directory submission engine for AI founders.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <head>
        <link rel="icon" href="/favicon.ico" />
      </head>
      <body>
        {children}
      </body>
    </html>
  );
}
