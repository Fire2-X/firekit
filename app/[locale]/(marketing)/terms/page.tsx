/* eslint-disable react/no-unescaped-entities */
import { Metadata } from "next";
import { getTranslations } from 'next-intl/server';
import type { Locale } from "@/i18n.config";
import { websiteConfig } from "@/constants/website";

export async function generateMetadata(
  props: {
    params: Promise<{ locale: Locale }>
  }
): Promise<Metadata> {
  const params = await props.params;
  const t = await getTranslations({ locale: params.locale, namespace: 'seo' });

  return {
    title: t('terms.title'),
    description: t('terms.description'),
    openGraph: {
      images: [t('terms.ogImage')],
    },
  };
}

export default function TermsPage() {
  const { appName, appUrl, support } = websiteConfig;
  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <header className="mb-10 border-b border-border pb-8">
        <h1 className="text-4xl font-bold tracking-normal text-foreground sm:text-5xl">Terms of Service</h1>
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
          <span>LAST UPDATED: 2026/04/05</span>
          <span className="h-1 w-1 rounded-full bg-muted-foreground/50" aria-hidden="true" />
          <span>VERSION 1.0.0</span>
        </div>
      </header>
      <article className="space-y-5 text-base leading-8 text-muted-foreground">
        <p className="text-2xl font-semibold leading-9 text-foreground">
          1. Introduction
        </p>
        <p>
          Welcome to {appName}, A New Generation of AI Research Tool
          (the "Service"). By accessing or using our website at {appUrl}. (the "Site"), you agree to be bound by these Terms and Conditions (the "Terms"). These Terms govern your use
          of the Site and the Service provided by {appName} ("we," "us," or "our").
        </p>
        <p>
          Please read these Terms carefully before using the Service. If you do
          not agree with any part of these Terms, you must not use the Site or
          the Service.
        </p>
        <p>
          If you still have any questions or concerns regarding the Terms and
          the products/services we offer, you can also check our Privacy Policy,
          or contact us via {support}.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          2. Eligibility
        </p>
        <p>
          To use our Service, you must be at least 18 years old or have reached
          the age of majority in your jurisdiction. By using the Service, you
          represent and warrant that you meet this eligibility requirement. If
          you are using the Service on behalf of a company, organization, or
          other entity, you represent and warrant that you have the authority to
          bind that entity to these Terms.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          3. Account Registration
        </p>
        <p>
          To access certain features of the Service, you may be required to
          create an account. You agree to provide accurate, complete, and
          up-to-date information during the registration process and to update
          such information as necessary. You are responsible for safeguarding
          your account credentials and for any activities or actions under your
          account, whether authorized or not. You must notify us immediately if
          you suspect any unauthorized use and activities of your account.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          4. Use of the Service
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">4.1 Permitted Use</p>
        <p>
          {appName} grants you a limited, non-exclusive,
          non-transferable, and revocable license to use the Service for
          applicable purposes, subject to these Terms. You agree not to use the
          Service for any purpose that is unlawful or prohibited by these Terms.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">4.2 Prohibited Conduct</p>
        <p><strong>You agree not to:</strong></p>
        <ul>
          <li>
            Use the Service to generate or distribute any content that is
            illegal, harmful, abusive, defamatory, obscene, or otherwise
            objectionable.
          </li>
          <li>
            Attempt to reverse engineer, decompile, or disassemble any part of
            the Service.
          </li>
          <li>
            Use any automated system, including bots, spiders, or scrapers, to
            access the Site or the Service.
          </li>
          <li>
            Engage in any activity that interferes with or disrupts the Service
            or the servers and networks connected to the Service.
          </li>
          <li>
            Use the Service to infringe upon the intellectual property rights of
            others.
          </li>
        </ul>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          5. User Content
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">
          5.1 Ownership and Responsibility
        </p>
        <p>
          You retain ownership of any content, including videos, text, images,
          or other materials, that you upload or generate using the Service
          ("User Content"). You are solely responsible for the User Content you
          create, upload, publish, or share through the Service.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">5.2 Content Restrictions</p>
        <p>
          To maintain a safe, ethical, and responsible platform, we have
          established the following content restrictions for all users of our
          AI-generated content website. These restrictions apply to any content
          generated, uploaded, or shared on our platform.
        </p>
        <p>
          Accordingly, while our Service is designed to avoid adult, violent, or
          sensitive content, the unpredictable nature of AI means it is intended
          for users aged 18 and older.
        </p>
        <p>
          Your Content may not contain nudity, biometric data, violence,
          sexually explicit material, or any harmful, hateful, harassing, or
          otherwise offensive content, as determined by the Company in its sole
          discretion. You may not upload, generate, or make available any image,
          likeness, voice, or other content of another person without that
          person’s permission or without otherwise having sufficient rights to
          do so. The rights granted to you under this Agreement are conditioned
          on your compliance with these restrictions. Any unauthorized use of
          the Service will automatically terminate the licenses granted by the
          Company under this Agreement.
        </p>
        <p className="pt-2 text-lg font-semibold leading-7 text-foreground">5.2.1 Prohibited Content</p>
        <p>We prohibit the following types of content:</p>
        <ul>
          <li>
            Illegal Content: Any content that promotes, facilitates, or engages
            in illegal activities, including but not limited to fraud, violence,
            or the sale of illegal goods or services.
          </li>
          <li>
            Harmful Content: Content that incites hatred, violence, or
            discrimination based on race, religion, gender, sexual orientation,
            terrorist-related material, sensitive political content, or other
            protected characteristics.
          </li>
          <li>
            Explicit or Adult Content: Pornographic, excessively violent, or
            otherwise inappropriate content, including depictions of sexual
            abuse, child exploitation, or animal cruelty.
          </li>
          <li>
            Intellectual Property Infringement: Content that infringes upon the
            copyrights, trademarks, or other intellectual property rights of
            others.
          </li>
          <li>
            False or Misleading Content: Content that is intentionally false,
            misleading, or deceptive, particularly when presented as factual.
          </li>
          <li>
            Privacy Violations: Content that discloses personal information
            without consent or invades someone's privacy.
          </li>
          <li>
            Hate Speech: Content that promotes hatred, discrimination, or
            hostility towards individuals or groups based on protected
            characteristics.
          </li>
          <li>
            Harassment and Bullying: Content that targets individuals or groups
            with the intent to harass, threaten, or bully.
          </li>
          <li>
            Self-Harm and Suicide: Content that promotes or glorifies self-harm,
            suicide, or other dangerous behaviors.
          </li>
          <li>
            Spam and Malware: Spam, content containing malware, or content
            intended to phish, scam, or harm users.
          </li>
          <li>
            Impersonation: Content that impersonates individuals, organizations,
            or entities in a misleading or deceptive manner.
          </li>
          <li>
            Prohibited Uses: Using our services for any illegal or prohibited
            purposes, including but not limited to illegal gambling, spreading
            viruses, or interfering with our services.
          </li>
        </ul>
        <p className="pt-2 text-lg font-semibold leading-7 text-foreground">
          5.2.2 Additional Restrictions for AI-Generated Content
        </p>
        <ul>
          <li>
            No unauthorized use of another person's likeness, voice, or
            biometric data.
          </li>
          <li>
            No deepfakes or impersonation intended to mislead, defraud, or
            manipulate.
          </li>
          <li>
            No use of sensitive personal data as input unless legally permitted
            and user-authorized.
          </li>
          <li>
            No misleading presentation of AI-generated content as factual,
            human-made, or endorsed by any real person or organization.
          </li>
          <li>
            No generation of content involving minors in sexual, exploitative,
            abusive, or dangerous contexts.
          </li>
        </ul>
        <p className="pt-2 text-lg font-semibold leading-7 text-foreground">5.2.3 Enforcement</p>
        <p>
          We actively monitor and enforce these content restrictions to maintain
          a safe and responsible platform. We reserve the right to:
        </p>
        <ul>
          <li>
            Remove or restrict any content that violates these guidelines,
            immediately and without prior notice.
          </li>
          <li>
            Suspend or permanently terminate accounts found in violation, at our
            sole discretion.
          </li>
          <li>
            Pursue legal action where necessary to protect our platform, users,
            and third parties from harm.
          </li>
        </ul>
        <p>
          We take these responsibilities seriously and are committed to swift,
          consistent enforcement. Continued use of our Service constitutes your
          acceptance of these restrictions and our right to enforce them.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          6. Intellectual Property
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">
          6.1 Ownership of {appName} Content
        </p>
        <p>
          All intellectual property rights in the Site, the Service, and any
          content provided by {appName}, including but not limited to
          software, text, graphics, logos, and trademarks, are owned by {appName}
          Master AI or its licensors. You are granted no rights or licenses in
          these materials except as expressly stated in these Terms.
        </p>
        <p>
          To use our Services or User Content in any manner not specified in
          this document, please contact us at {support} for
          permission. If permission is granted, you must acknowledge us as the
          owners or licensors of the content used.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">6.2 User Feedback</p>
        <p>
          Any feedback, suggestions, or ideas you provide to {appName}
          regarding the Service ("Feedback") will be the exclusive property of
          {appName}. You hereby assign all rights in the Feedback to
          {appName} and agree that {appName} is free to use
          such Feedback without any compensation to you.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          7. Payment and Subscription
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">7.1 Fees、AutoRenewal</p>
        <ul>
          <li>
            Certain features of the Service may require payment of fees. You
            agree to pay all applicable fees associated with your use of the
            Service. {appName} reserves the right to change its fees
            and billing methods at any time upon notice to you.
          </li>
          <li>
            {appName} Auto-Renewal Membership Policy：Your membership
            will be auto-renewed upon expiration. If you purchase a membership
            plan via PayPal or credit card, auto-renewal will be enabled by
            default for the same subscription term as your current plan.
          </li>
          <li>
            Once your membership is activated, if you do not explicitly cancel
            auto-renewal within the current subscription period, {appName}
            will automatically charge your selected payment method (PayPal
            account or credit card) 1 day prior to the end of each subscription
            cycle. This will extend your membership validity to the next billing
            cycle.
          </li>
          <li>Subscription terms: 1 month or 1 year.</li>
        </ul>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">7.2 Cancel Subscription</p>
        <ul>
          <li>
            How to cancel auto-renewal: You may log in to the PayPal account you
            used for payment to cancel your subscription, or contact your credit
            card issuer to revoke the automatic payment authorization.
          </li>
          <li>
            After cancellation, your service will remain active until the end of
            the current billing cycle, and no further charges will be applied
            thereafter.
          </li>
          <li>
            Cancellation requests must be submitted before the next billing
            date. Otherwise, you will be charged for the subsequent billing
            cycle, and such fees are non-refundable.
          </li>
          <li>
            Under no circumstances shall we provide partial refunds or prorated
            point compensation for unused subscription time, mid-cycle
            cancellations, or subscription downgrades.
          </li>
        </ul>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">7.3 Refunds</p>
        <ul>
          <li>
            Except in specific circumstances where the AI tool is unavailable
            and cannot function properly for an extended period, all paid
            service fees are non-refundable. {appName} reserves the
            right to offer partial refunds or point compensation at its sole
            discretion under exceptional circumstances.
          </li>
          <li>
            For refund inquiries under special conditions, you may contact our
            official customer support via email at: {support}.
          </li>
        </ul>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          8. Termination
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">8.1 Termination by You</p>
        <p>
          You may terminate your account at any time by following the
          instructions provided on the Site. Upon termination, your right to
          access and use the Service will immediately cease.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">
          8.2 Termination by {appName}
        </p>
        <p>
          {appName} may terminate or suspend your account or access to
          the Service, with or without notice, for any reason, including but not
          limited to your violation of these Terms.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">8.3 Effect of Termination</p>
        <p>
          Upon termination, all licenses granted to you under these Terms will
          immediately terminate, and you must cease all use of the Service. Any
          accrued rights or obligations will survive termination, including
          those related to payment and intellectual property.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          9. Disclaimers and Limitation of Liability
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">
          9.1 Disclaimer of Warranties
        </p>
        <p>
          The Service is provided on an "as is" and "as available" basis without
          any warranties of any kind, whether express, implied, or statutory.
          {appName} does not warrant that the Service will be
          uninterrupted, error-free, or free of harmful components. To the
          fullest extent permitted by law, {appName} disclaims all
          warranties, including, but not limited to, warranties of
          merchantability, fitness for a particular purpose, and
          non-infringement.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">
          9.2 Limitation of Liability
        </p>
        <p>
          To the maximum extent permitted by law, {appName} will not be
          liable for any indirect, incidental, special, consequential, or
          punitive damages, including loss of profits, data, or use, arising out
          of or in connection with your use of the Service, whether based on
          warranty, contract, tort, or any other legal theory, even if {appName}
          has been advised of the possibility of such damages.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">10. Miscellaneous</p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">10.1 Entire Agreement</p>
        <p>
          These Terms constitute the entire agreement between you and {appName} regarding your use of the Service and supersede any prior agreements between you and {appName}.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">10.2 Severability</p>
        <p>
          {appName} regarding your use of the Service and supersede any prior
          agreements between you and {appName}.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">10.2 Severability</p>
        <p>
          If any provision of these Terms is found to be invalid or
          unenforceable, that provision will be enforced to the maximum extent
          possible, and the remaining provisions will remain in full force and
          effect.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">10.3 Waiver</p>
        <p>
          The failure of {appName} to enforce any right or provision of
          these Terms will not be deemed a waiver of such right or provision.
        </p>
        <p className="pt-4 text-xl font-semibold leading-8 text-foreground">10.4 Assignment</p>
        <p>
          You may not assign or transfer these Terms or any of your rights or
          obligations under these Terms without the prior written consent of
          {appName}. {appName} may freely assign these Terms
          without restriction.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          11. Governing Law and Jurisdiction
        </p>
        <ul>
          <li>
            The formation, performance, interpretation of this Agreement and
            settlement of any disputes shall be governed by the laws of the
            mainland of the People's Republic of China.
          </li>
          <li>
            Dispute Resolution: In the event of any dispute arising from the
            conclusion, performance or interpretation of this Agreement, both
            parties shall endeavor to resolve it through friendly negotiation.
            If negotiation fails, either party shall have the right to file a
            lawsuit with the competent court at the domicile of {appName}.
          </li>
        </ul>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          12. Contact Information
        </p>
        <p>
          If you have any questions or concerns about these Terms, please
          contact us at: {support}.
        </p>
        <p>
          These Terms and Conditions are legally binding between you and
          {appName}. By using the Site and the Service, you acknowledge
          that you have read, understood, and agree to be bound by these Terms.
        </p>
        <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">
          13. Updates and Termination of Agreement
        </p>
        <p>
          Your acceptance of this Agreement includes acceptance of any
          amendments we may make to any terms of this Agreement at any time. We
          reserve the right to revise this Agreement at any time. The updated
          Agreement will be published through appropriate means such as
          announcement on our official website.
        </p>
        <p>
          Once published, it shall supersede the original terms. Please check
          the latest version of the Agreement on the official website by
          yourself. If you do not agree to the revised Agreement, you shall
          immediately stop using the Service. Your continued use of the Service
          will be deemed as your acceptance of the revised Agreement.
        </p>
        <p><strong>Last Updated</strong>: May 6, 2026</p>
      </article>
      </div>
    </div>
  );
}
