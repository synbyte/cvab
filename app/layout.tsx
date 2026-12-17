import { Analytics } from "@vercel/analytics/next";
import type { Metadata } from "next";
import { Raleway } from "next/font/google";
import "./globals.scss";
import Nav from "@/components/Nav";
import Footer from "@/components/Footer";
import PublicAnnouncements from "@/components/PublicAnnouncements";
import { StaffAwareAnnouncements } from "@/components/StaffAwareAnnouncements";
import { StaffAwareCopilot } from "@/components/StaffAwareCopilot";
import { StaffAwareFooter } from "@/components/StaffAwareFooter";
import { CopilotKit } from "@copilotkit/react-core";
import "@copilotkit/react-ui/styles.css";

const raleway = Raleway({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "TC-Info",
  description: "Therapeutic Courts Information",
  themeColor: "#1d4ed8",
  manifest: "/manifest.json",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={`${raleway.className} flex min-h-screen flex-col`}>
        <CopilotKit publicApiKey="ck_pub_b6c29a1db431c592d75d490eace6c893">
          <Nav />
          <StaffAwareAnnouncements>
            <PublicAnnouncements />
          </StaffAwareAnnouncements>
          <div className="flex w-full flex-1 flex-col">{children}</div>
          <StaffAwareFooter />
          <StaffAwareCopilot />
        </CopilotKit>
        <Analytics />
      </body>
    </html>
  );
}