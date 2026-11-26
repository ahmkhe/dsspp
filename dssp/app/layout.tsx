import "./globals.css";
import {Fraunces, Inter} from 'next/font/google';
const defaultUrl = 'https://www.dssp.app'

  export const metadata = {
    metadataBase: new URL(defaultUrl),
    title: "Decolonizing Social Sciences",
    description: "DSSP",
    image: "https://www.dssp.app/twitter-image.png"
  };
  

const inter = Inter({subsets:['latin'], variable:'--font-sans'})
// Editorial display face for headings on the landing and about pages.
const fraunces = Fraunces({subsets:['latin'], style:['normal','italic'], axes:['opsz','SOFT'], variable:'--font-display'})

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${inter.className} ${inter.variable} ${fraunces.variable}`}>
      <body className="bg-background text-foreground">
        <div className="min-h-screen min-h-dvh flex flex-col items-center">
          {children}
        </div>
      </body>
    </html>
  );
}
