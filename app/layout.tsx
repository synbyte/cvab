import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import "./globals.scss";
import Nav from "@/components/Nav";
import PublicAnnouncements from "@/components/PublicAnnouncements";
import { StaffAwareAnnouncements } from "@/components/StaffAwareAnnouncements";
import Head from "next/head";
import { CopilotKit } from "@copilotkit/react-core";
import { StaffAwareCopilot } from "@/components/StaffAwareCopilot";
import "@copilotkit/react-ui/styles.css";

const raleway = Raleway({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TC-Info",
  description: "Therapeutic Courts Information",
  themeColor: "#000000",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <Head>
      <link rel="manifest" href="/manifest.json" />
      <meta name="theme-color" content="#000000" />
      </Head>
      <body
        style={{
          backgroundColor: "#f0f4f8",
          minHeight: "100vh",
          color: "#2d3748",
          margin: 0,
          padding: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "stretch",
        }}
        className={`${raleway.className}`}
      ><CopilotKit publicApiKey="ck_pub_b6c29a1db431c592d75d490eace6c893"><Nav />
        <StaffAwareAnnouncements>
          <PublicAnnouncements />
        </StaffAwareAnnouncements>
        <div className="w-full flex-1 flex flex-col">
          {children}
          <StaffAwareCopilot />
        </div></CopilotKit><Analytics/>
      </body>
    </html>
  );
}
