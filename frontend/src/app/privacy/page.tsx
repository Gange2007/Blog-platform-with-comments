import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';

export const metadata = {
  title: 'Privacy Policy',
  description: 'Privacy Policy for BlogSphere',
};

export default function PrivacyPage() {
  return (
    <>
      <Navbar />
      <main className="container mx-auto px-4 py-10 max-w-3xl">
        <h1 className="text-3xl font-bold mb-4">Privacy Policy</h1>
        <p className="text-sm text-muted-foreground mb-6">
          This Privacy Policy describes how BlogSphere (the "Platform") collects, uses, and discloses information when you use our website and services. This policy is written for a student/college blog platform and aims to be concise and clear.
        </p>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Introduction</h2>
          <p className="text-sm text-muted-foreground">
            By using BlogSphere, you agree to the collection and use of information in accordance with this policy. If contact information is needed, please use the in-app contact options or the project repository issue tracker.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Information We Collect</h2>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
            <li>Account information (name, email, profile image) when you register.</li>
            <li>User-generated content such as blog posts, comments, and profile data.</li>
            <li>Usage data including pages visited, interactions, and analytics data.</li>
            <li>Technical data such as IP address, browser type, and device information.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">How We Use Information</h2>
          <p className="text-sm text-muted-foreground">
            We use collected information to provide, maintain, and improve the Platform, to personalize the experience, handle authentication, send notifications, and to communicate about updates and policy changes.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">User Accounts</h2>
          <p className="text-sm text-muted-foreground">
            Account holders provide personal information during registration. Keep your account credentials secure. We store only the information required for account management and authentication.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Blog Posts and Comments</h2>
          <p className="text-sm text-muted-foreground">
            Content you publish (posts, comments) is visible to other users as governed by the Platform's visibility settings. Content may be cached or stored in backups.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Cookies and Similar Technologies</h2>
          <p className="text-sm text-muted-foreground">
            Cookies and local storage are used to manage sessions, preferences, and analytics. You can control cookies via your browser settings.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Third-Party Services</h2>
          <p className="text-sm text-muted-foreground">
            We may use third-party services (analytics, hosting, identity providers). These services have their own privacy policies; this Platform is not responsible for their practices.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Data Security</h2>
          <p className="text-sm text-muted-foreground">
            We implement reasonable measures to protect data. However, no transmission or storage system is completely secure.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Data Retention</h2>
          <p className="text-sm text-muted-foreground">
            We retain data as necessary to provide the service and comply with legal obligations. User content may be retained until it is removed by the user or the account is deleted.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">User Rights</h2>
          <p className="text-sm text-muted-foreground">
            Users can access, correct, or delete their account information via account settings where available. To request data removal or corrections if not available in the UI, please use the in-app contact options or repository issue tracker.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Children's Privacy</h2>
          <p className="text-sm text-muted-foreground">
            This Platform is not intended for children under 13. If you believe a child under 13 has provided personal information, contact the administrators to request deletion.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Changes to This Policy</h2>
          <p className="text-sm text-muted-foreground">
            We may update this policy. We will post changes on the Platform and update the effective date.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Contact Information</h2>
          <p className="text-sm text-muted-foreground">
            No specific company contact is included in the project files. For questions about this policy, please use the in-app contact methods or open an issue on the project repository.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
