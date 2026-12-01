import "./style.css";
export const metadata = {
  metadataBase: new URL(process.env.SITE_URL || "http://localhost:3000"),
  icons: { apple: "/images/apple-touch-icon.png" },
  openGraph: {
    images: [
      {
        url: "/images/og-share.jpg",
        width: 1200,
        height: 630,
        alt: "Vela wallet overview on a phone",
      },
    ],
  },
  title: "Vela — Your crypto, clear at a glance.",
  description:
    "See your balance, review a transfer and join the Vela private beta.",
};
const init =
  "document.documentElement.classList.add('enhanced');setTimeout(()=>{if(!window.velaReady)document.documentElement.classList.remove('enhanced')},3000)";
export default function Layout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: init }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
