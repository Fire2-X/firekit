import { Metadata } from "next";
import { getTranslations } from 'next-intl/server';
import type { Locale } from "@/i18n.config";
import { DataTable } from "@/components/ui/table";
import { websiteConfig } from "@/constants/website";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: Locale }>
  }
): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: 'seo' });

  return {
    title: t('cookies.title'),
    description: t('cookies.description'),
    openGraph: {
      images: [t('cookies.ogImage')],
    },
  };
}

export default function CookiesPage() {
  const { appName, appUrl, support } = websiteConfig;
  const cookieRows = [
    {
      name: "__session",
      purpose: "Stores the HttpOnly Firebase server session used to keep signed-in users authenticated across protected pages and API requests.",
      duration: "Up to 5 days",
      type: "Essential",
    },
    {
      name: "Firebase client auth storage",
      purpose: "Firebase Authentication may use browser storage to complete Google sign-in, keep the client session in sync, and refresh identity tokens.",
      duration: "Session or persistent, depending on browser and Firebase behavior",
      type: "Essential",
    },
    {
      name: "Cloudflare Turnstile tokens",
      purpose: "When Turnstile is configured, challenge tokens help verify high-risk login and signup attempts before Google sign-in is shown.",
      duration: "Session",
      type: "Security",
    },
    {
      name: "NEXT_LOCALE / locale preference",
      purpose: "Remembers language routing preferences for English and Chinese pages.",
      duration: "Browser-managed or until changed",
      type: "Functional",
    },
    {
      name: "_ga, _ga_*",
      purpose: "Used by Google Analytics, when configured, to measure page views and product usage with IP anonymization enabled.",
      duration: "Typically up to 2 years",
      type: "Analytics",
    },
    {
      name: "Stripe cookies and identifiers",
      purpose: "Stripe may set cookies or similar identifiers during Checkout, customer portal, fraud prevention, payment processing, and webhook-backed billing flows.",
      duration: "Controlled by Stripe",
      type: "Payment / Security",
    },
  ];

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <header className="mb-10 border-b border-border pb-8">
          <h1 className="text-4xl font-bold tracking-normal text-foreground sm:text-5xl">Cookie Policy</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <span>LAST UPDATED: 2026/06/03</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/50" aria-hidden="true" />
            <span>VERSION 1.1.0</span>
          </div>
        </header>
        <article className="space-y-5 text-base leading-8 text-muted-foreground">
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">1. Introduction</p>
          <p>
            {appName} uses cookies and similar technologies to run authenticated AI SaaS workflows, protect user accounts, process payments, remember language choices, and understand product usage. This Cookie Policy explains what we use, why we use it, and how you can control it.
          </p>
          <p>
            Some cookies are required for the service to work. Optional analytics and third-party services are used only when they are configured for a deployment of this starter.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">2. What Are Cookies?</p>
          <p>
            Cookies are small text files that are placed on your device (computer, smartphone, or tablet) when you visit a website. They are widely used to make websites work more efficiently and provide information to website owners.
          </p>
          <p>
            Similar technologies include pixels, scripts, local storage, session storage, and provider-issued identifiers. In this policy, we use cookies as a shorthand for cookies and these related browser technologies.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">3. Types of Cookies We Use</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Essential Cookies</p>
          <p>
            These cookies and storage items are necessary for the website to function properly. They support Firebase Google authentication, HttpOnly server sessions, protected API requests, account security, billing redirects, and credit-based AI tool access. You cannot opt out of these cookies while using authenticated parts of the service.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Server session cookie:</strong> The app sets an HttpOnly <code>__session</code> cookie after successful Google sign-in.</li>
            <li><strong>Firebase auth storage:</strong> Firebase client SDK storage helps complete Google sign-in and keep the browser session synchronized.</li>
            <li><strong>Security checks:</strong> Cloudflare Turnstile may be used as an optional risk gate for login and signup.</li>
            <li><strong>Payment flow support:</strong> Stripe may use cookies or identifiers when you are redirected to Stripe Checkout or related payment pages.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Functional Cookies</p>
          <p>
            Functional cookies and browser storage remember choices that make the product easier to use.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Language preference:</strong> The site supports English and Chinese with <code>next-intl</code> locale routing.</li>
            <li><strong>Interface state:</strong> Browser storage may preserve client-side UI state such as form progress or recent workspace state.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Analytics and Performance Cookies</p>
          <p>
            Analytics cookies help us understand how visitors use marketing pages and product flows. Google Analytics is loaded only when a Google Analytics measurement ID is configured, and the current integration enables IP anonymization.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Google Analytics:</strong> Measures page views and interaction patterns when <code>NEXT_PUBLIC_GOOGLE_ANALYTICS_ID</code> is set.</li>
            <li><strong>Deployment diagnostics:</strong> Hosting and browser logs may help identify availability, performance, or abuse issues.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Marketing and Advertising Cookies</p>
          <p>
            This starter does not include advertising pixels, remarketing tags, social sharing trackers, or A/B testing cookies by default. If a deployment adds those services, this policy should be updated before they are enabled.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">4. Specific Cookies We Use</p>
          <p>Here are the main cookies we use and their purposes:</p>
          
          <DataTable
            className="mt-4 min-w-full"
            columns={[
              { id: "name", header: "Cookie Name", cell: (row) => row.name },
              { id: "purpose", header: "Purpose", cell: (row) => row.purpose },
              { id: "duration", header: "Duration", cell: (row) => row.duration },
              { id: "type", header: "Type", cell: (row) => row.type },
            ]}
            data={cookieRows}
            getRowKey={(row) => row.name}
          />
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">5. Third-Party Cookies</p>
          <p>
            We use third-party services that may set cookies or similar identifiers when their scripts, SDKs, hosted pages, APIs, or embedded flows are used:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Google and Firebase:</strong> Google sign-in and Firebase Authentication are used for account authentication.</li>
            <li><strong>Stripe:</strong> Stripe is used for Checkout, subscription billing, payment processing, and fraud prevention.</li>
            <li><strong>Google Analytics:</strong> Google Analytics is used for product and website analytics when configured.</li>
            <li><strong>Cloudflare Turnstile:</strong> Turnstile is optionally used to reduce automated abuse during login and signup.</li>
            <li><strong>Volcengine:</strong> Volcengine provides the OpenAI-compatible AI generation endpoint used by AI tools.</li>
            <li><strong>Object storage provider:</strong> Cloudflare R2, UCloud US3, or another configured S3-compatible provider may store uploaded images or generated assets.</li>
          </ul>
          <p>
            These services have their own privacy and cookie practices. Third-party cookies may be set on their domains, for example when you authenticate with Google or complete payment through Stripe Checkout.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">6. Your Cookie Choices</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Browser Settings</p>
          <p>
            Most web browsers allow you to control cookies through their settings. You can:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>View what cookies are stored on your device</li>
            <li>Delete cookies individually or entirely</li>
            <li>Block third-party cookies</li>
            <li>Block all cookies from specific websites</li>
            <li>Block all cookies entirely</li>
            <li>Set preferences for specific websites</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Cookie Management Instructions</p>
          <p>Here are links to cookie management instructions for popular browsers:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Chrome:</strong> Settings → Privacy and security → Cookies</li>
            <li><strong>Firefox:</strong> Settings → Privacy & Security → Cookies</li>
            <li><strong>Safari:</strong> Preferences → Privacy → Cookies</li>
            <li><strong>Edge:</strong> Settings → Privacy, search, and services → Cookies</li>
            <li><strong>Opera:</strong> Settings → Advanced → Privacy & security → Cookies</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Opt-Out Options</p>
          <p>
            You can opt out of specific optional technologies:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Google Analytics:</strong> Install the Google Analytics Opt-out Browser Add-on</li>
            <li><strong>Third-party payment or auth cookies:</strong> Review Google, Firebase, Stripe, and Cloudflare privacy controls directly.</li>
            <li><strong>Advertising cookies:</strong> This starter does not include advertising cookies by default. If a deployment adds advertising partners, visit <a href="https://optout.aboutads.info" className="text-primary underline-offset-4 hover:underline">optout.aboutads.info</a> for industry opt-out tools.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Do Not Track</p>
          <p>
            Some browsers offer a Do Not Track (DNT) setting. We currently do not respond to DNT signals, but we respect your cookie choices as described above.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">7. Impact of Disabling Cookies</p>
          <p>
            Please note that if you choose to block or delete cookies and browser storage:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>You may not be able to sign in with Google or stay signed in.</li>
            <li>Protected pages, credit history, AI generation tools, and admin screens may not load.</li>
            <li>Stripe Checkout or subscription management may not work correctly.</li>
            <li>Language preferences and local UI state may not be saved.</li>
            <li>Optional abuse-prevention checks such as Turnstile may not complete.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">8. Mobile and API Usage</p>
          <p>
            {appName} is provided as a web application. If a deployment adds mobile clients or public API clients, those clients may use similar storage, authentication tokens, or device-level identifiers. This policy should be updated to describe those additions before they are released.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">9. Updates to This Cookie Policy</p>
          <p>
            We may update this Cookie Policy from time to time to reflect changes in our practices or for legal, operational, or regulatory reasons. We will post any changes on this page with an updated effective date.
          </p>
          <p>
            We encourage you to review this Cookie Policy periodically to stay informed about our use of cookies.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">10. Contact Us</p>
          <p>
            If you have any questions about our use of cookies or this Cookie Policy, please contact us at:
          </p>
          <ul className="mt-4 list-none space-y-2">
            <li>Website: <a href={appUrl} className="text-primary underline-offset-4 hover:underline">{appUrl}</a></li>
            <li>Support: <a href={`mailto:${support}`} className="text-primary underline-offset-4 hover:underline">{support}</a></li>
          </ul>
        </article>
      </div>
    </div>
  );
}
