import { Footer } from '@/components/layout/Footer';
import { Navbar } from '@/components/layout/Navbar';

export const metadata = {
  title: 'Terms & Conditions',
  description: 'Terms and conditions for BlogSphere',
};

export default function TermsPage() {
  return (
    <>
      <Navbar />
      <main className="container mx-auto px-4 py-10 max-w-3xl">
        <h1 className="text-3xl font-bold mb-4">Terms &amp; Conditions</h1>
        <p className="text-sm text-muted-foreground mb-6">
          These Terms & Conditions govern your use of BlogSphere. By accessing or using the Platform you agree to be bound by these terms.
        </p>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Introduction</h2>
          <p className="text-sm text-muted-foreground">
            BlogSphere is a student/college blogging platform. These Terms set out the rights and responsibilities for users.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">User Accounts</h2>
          <p className="text-sm text-muted-foreground">
            To use certain features you must create an account. You are responsible for maintaining the confidentiality of your account credentials and for all activity that occurs under your account.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">User Responsibilities</h2>
          <p className="text-sm text-muted-foreground">
            Users must comply with all applicable laws and not use the Platform for unlawful purposes. You agree not to impersonate others or to post content that is unlawful, abusive, harassing, or that infringes the rights of others.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Blog Posts and User Content</h2>
          <p className="text-sm text-muted-foreground">
            Users retain ownership of content they publish. By posting content you grant the Platform a non-exclusive license to host, display, and distribute that content on the Platform.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Comments</h2>
          <p className="text-sm text-muted-foreground">
            Comments are user-generated and reflect the opinions of the commenter. The Platform may provide moderation tools and may remove comments that violate the rules.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Prohibited Activities</h2>
          <ul className="list-disc pl-5 text-sm text-muted-foreground space-y-1">
            <li>Posting illegal content or content that infringes intellectual property rights.</li>
            <li>Attempting to disrupt or interfere with the Platform's services.</li>
            <li>Creating multiple accounts to bypass restrictions or bans.</li>
          </ul>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Intellectual Property</h2>
          <p className="text-sm text-muted-foreground">
            The Platform content and branding are protected by intellectual property laws. Users should not use Platform trademarks without permission.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Content Moderation</h2>
          <p className="text-sm text-muted-foreground">
            The Platform may moderate user content and suspend or remove accounts that violate the Terms. Moderation decisions are at the Platform's discretion.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Third-Party Links</h2>
          <p className="text-sm text-muted-foreground">
            The Platform may link to third-party sites. We are not responsible for content or practices of those sites.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Disclaimer</h2>
          <p className="text-sm text-muted-foreground">
            The Platform is provided "as is" without warranties of any kind. We do not guarantee the accuracy or availability of content posted by users.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Limitation of Liability</h2>
          <p className="text-sm text-muted-foreground">
            To the extent permitted by law, the Platform's liability is limited. We are not liable for indirect or consequential damages arising from use of the Platform.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Changes to Terms</h2>
          <p className="text-sm text-muted-foreground">
            We may update these Terms. Continued use after changes indicates acceptance of the updated Terms.
          </p>
        </section>

        <section className="mb-6">
          <h2 className="text-xl font-semibold mb-2">Contact Information</h2>
          <p className="text-sm text-muted-foreground">
            No specific company contact is included in the project files. For questions about these Terms, please use the in-app contact methods or open an issue on the project repository.
          </p>
        </section>
      </main>
      <Footer />
    </>
  );
}
