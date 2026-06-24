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
    title: t('refund.title'),
    description: t('refund.description'),
    openGraph: {
      images: [t('refund.ogImage')],
    },
  };
}

export default function RefundPage() {
  const { appName, appUrl, support } = websiteConfig;
  const supportHref = support ? `mailto:${support}` : appUrl;

  return (
    <div className="container mx-auto max-w-4xl px-4 py-16">
      <div className="prose prose-gray dark:prose-invert max-w-none">
        <header className="mb-10 border-b border-border pb-8">
          <h1 className="text-4xl font-bold tracking-normal text-foreground sm:text-5xl">Refund Policy</h1>
          <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium uppercase tracking-wider text-muted-foreground">
            <span>LAST UPDATED: 2026/06/03</span>
            <span className="h-1 w-1 rounded-full bg-muted-foreground/50" aria-hidden="true" />
            <span>VERSION 1.0.0</span>
          </div>
        </header>
        <article className="space-y-5 text-base leading-8 text-muted-foreground">
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">1. Overview</p>
          <p>
            This Refund Policy explains how {appName} handles refund requests for subscription plans, billing errors, and credit-based AI services. Our goal is to be fair to customers while keeping billing, credits, generation history, and subscription records consistent.
          </p>
          <p>
            Because {appName} provides digital access, account services, AI generation capacity, and subscription credits, refunds are reviewed based on payment status, account activity, credit usage, service availability, and applicable law.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">2. Products Covered</p>
          <p>
            This policy applies to purchases made directly through {appName}, including Stripe-powered subscription payments and paid plan renewals.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Monthly subscriptions:</strong> Recurring access to paid features and monthly credits.</li>
            <li><strong>Yearly subscriptions:</strong> Annual access with scheduled credit grants across the subscription cycle.</li>
            <li><strong>Credit-based AI usage:</strong> Credits consumed by AI tools, generation jobs, upload workflows, and related product activity.</li>
            <li><strong>Promotional or discounted plans:</strong> Refunds, when approved, are based on the actual amount paid after discounts.</li>
          </ul>

          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">3. Refund Eligibility</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Full Refunds Are Available For:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Duplicate or incorrect charges:</strong> You were charged more than once for the same purchase or charged an incorrect amount.</li>
            <li><strong>Unauthorized payment:</strong> A payment was made without your authorization, subject to identity and account verification.</li>
            <li><strong>Failed activation:</strong> A paid plan was charged but the paid subscription or credits were not delivered.</li>
            <li><strong>Major service failure:</strong> A verified platform issue prevented access to core paid features for a material period.</li>
            <li><strong>Pre-use cancellation:</strong> You request a refund shortly after purchase and have not used paid credits, generated outputs, or premium features.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Partial Refunds May Be Considered For:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Verified service interruptions that affected paid functionality but did not fully block access.</li>
            <li>Annual subscription issues where a meaningful unused portion remains and credits have not been consumed.</li>
            <li>Billing plan changes that produced an unintended charge and can be reconciled cleanly in Stripe and the credit ledger.</li>
            <li>Goodwill adjustments, service extensions, or account credits when a cash refund is not the best operational remedy.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Refunds Are Not Available For:</p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Consumed credits:</strong> Credits, tokens, or generation capacity already used to create AI outputs.</li>
            <li><strong>Completed digital delivery:</strong> Generated content, downloaded assets, or accessible digital results that have already been delivered.</li>
            <li><strong>Change of mind:</strong> Deciding that you no longer need the service after paid access has been used.</li>
            <li><strong>Incorrect prompts or user inputs:</strong> Output quality issues caused by incomplete, inaccurate, or unsuitable instructions.</li>
            <li><strong>Third-party constraints:</strong> Issues caused by external platforms, payment providers, email providers, storage providers, model providers, or customer-side network conditions.</li>
            <li><strong>Terms violations:</strong> Suspensions, bans, or restrictions caused by prohibited use, abuse, fraud, chargeback misuse, or violation of the Terms of Service.</li>
            <li><strong>Late requests:</strong> Requests submitted after the relevant review window, unless required by applicable law.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">4. Refund Request Timeframe</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Standard Review Windows</p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Billing errors:</strong> Contact us within 30 days of the charge.</li>
            <li><strong>Monthly subscriptions:</strong> Contact us within 7 days of the initial purchase or renewal.</li>
            <li><strong>Yearly subscriptions:</strong> Contact us within 14 days of the initial purchase or renewal.</li>
            <li><strong>Failed delivery or access issues:</strong> Contact us as soon as reasonably possible, ideally within 7 days of discovering the issue.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Special Circumstances:</p>
          <p>
            Extended timeframes may apply for:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Documented billing errors or duplicate charges.</li>
            <li>Verified platform outages that materially affected paid access.</li>
            <li>Legal requirements in your jurisdiction.</li>
            <li>Account security investigations involving unauthorized payment activity.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">5. Subscriptions and Cancellations</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Cancellation vs. Refund</p>
          <p>
            Cancelling a subscription stops future renewals. A refund reverses all or part of a past charge. These are separate actions.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Cancellation:</strong> Your subscription remains active until the end of the current billing period unless otherwise stated in your account flow.</li>
            <li><strong>Refund:</strong> If approved, we may revoke paid access, remove unused credits, cancel future scheduled credit grants, or adjust the credit ledger.</li>
            <li><strong>Renewals:</strong> Renewal charges are generally non-refundable once a new billing period begins and paid features or credits have been used.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Monthly Plans</p>
          <p>
            Monthly subscription fees are generally non-refundable after credits or paid features have been used. If you cancel, access normally continues until the current billing period ends.
          </p>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Yearly Plans</p>
          <p>
            Yearly plans may grant credits in scheduled installments. If a yearly refund is approved, unused scheduled grants may be canceled and unused credits may be removed or offset before the refund amount is calculated.
          </p>

          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">6. Credits and AI Outputs</p>
          <p>
            Credits are part of the paid service. When credits are consumed, the service has been delivered for that portion of the purchase. We do not guarantee that AI outputs will match every expectation, and refunds are not granted solely because you are dissatisfied with an output created from a valid generation request.
          </p>
          <p>
            If a generation fails after credits are deducted because of a verified provider or system error, the platform may automatically refund credits to your account ledger. Credit refunds are not always the same as cash refunds.
          </p>

          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">7. How to Request a Refund</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Step 1: Contact Support</p>
          <p>
            Contact support with the following information:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Your account email address.</li>
            <li>Stripe receipt, invoice, order number, or transaction ID.</li>
            <li>Date and amount of the charge.</li>
            <li>The plan name and billing cycle involved.</li>
            <li>A clear reason for the refund request.</li>
            <li>Relevant screenshots, error messages, or support history.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Step 2: Review Process</p>
          <p>
            Our support team will:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Acknowledge your request within 1-2 business days.</li>
            <li>Review your payment, subscription status, credit ledger, and product usage.</li>
            <li>Request additional information if needed.</li>
            <li>Attempt to fix access or billing issues before processing a refund when appropriate.</li>
            <li>Communicate an approval, denial, or alternative remedy within 5 business days when possible.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Step 3: Resolution</p>
          <p>
            Once approved, refunds are processed as follows:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Refunds are issued through Stripe when the original charge was processed by Stripe.</li>
            <li>Refunds are sent back to the original payment method when supported by the payment provider.</li>
            <li>Card refunds commonly appear on the customer statement in about 5-10 business days after issuance, depending on the bank.</li>
            <li>Approved refunds may be accompanied by plan cancellation, credit removal, or subscription schedule updates.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">8. Refund Methods</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Original Payment Method</p>
          <p>
            Refunds are typically issued to the original payment method used for the charge. Timing depends on Stripe, the payment method, card network, bank, and local processing rules.
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li><strong>Cards:</strong> Usually 5-10 business days after the refund is issued.</li>
            <li><strong>Other Stripe-supported methods:</strong> Timing and availability vary by payment method and region.</li>
            <li><strong>Failed or expired payment methods:</strong> The payment provider may determine whether the refund can be completed.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Alternative Options</p>
          <p>
            In certain cases, we may offer:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Account credits for future use.</li>
            <li>Service extensions.</li>
            <li>Manual credit ledger adjustments.</li>
            <li>Plan correction or subscription schedule repair.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">9. Dispute Resolution</p>
          
          <p>
            If you disagree with our refund decision:
          </p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Internal Review</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Request a second review.</li>
            <li>Provide additional documentation.</li>
            <li>Allow 5 business days for review when possible.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">External Options</p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Contact your payment provider or card issuer.</li>
            <li>Use consumer protection channels available in your jurisdiction.</li>
            <li>Exercise any non-waivable rights provided by applicable law.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">10. Special Circumstances</p>
          
          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Promotional Offers</p>
          <p>
            Products purchased with promotional discounts:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Are refunded, if approved, at the discounted price actually paid.</li>
            <li>May have specific campaign terms shown at purchase.</li>
            <li>May be adjusted proportionally if bundled with other benefits.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Enterprise Accounts</p>
          <p>
            Business and enterprise customers may have:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Custom refund terms in signed order forms or contracts.</li>
            <li>Service level credits instead of cash refunds.</li>
            <li>Different notice, review, and dispute procedures.</li>
          </ul>

          <p className="pt-4 text-xl font-semibold leading-8 text-foreground">Free Trials</p>
          <p>
            If free trials are offered in a specific deployment, trial conversion terms should be shown at signup. Trial-related refund requests are reviewed based on the displayed trial terms, usage after conversion, and applicable law.
          </p>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">11. Fraudulent Refund Requests</p>
          <p>
            We reserve the right to:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Deny refunds for suspected fraud, abuse, or policy manipulation.</li>
            <li>Suspend or restrict accounts with excessive refund requests or chargeback misuse.</li>
            <li>Preserve payment, account, and generation records for investigation.</li>
            <li>Report fraudulent behavior to payment providers or authorities when appropriate.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">12. Policy Modifications</p>
          <p>
            We reserve the right to modify this refund policy at any time. Changes will be:
          </p>
          <ul className="list-disc space-y-2 pl-6">
            <li>Posted on this page with an updated effective date.</li>
            <li>Applied to purchases made after the effective date unless stated otherwise.</li>
            <li>Communicated by email or in-product notice for material changes when appropriate.</li>
            <li>Subject to any non-waivable legal rights that apply to you.</li>
          </ul>
          <p className="pt-8 text-2xl font-semibold leading-9 text-foreground">13. Contact Information</p>
          <p>
            For refund requests and questions about this policy:
          </p>
          <ul className="mt-4 list-none space-y-2">
            <li>
              <strong>Support:</strong>{" "}
              <a href={supportHref} className="text-primary underline-offset-4 hover:underline">
                {support || appUrl}
              </a>
            </li>
            <li><strong>Billing Disputes:</strong> Include your Stripe receipt, invoice, or transaction ID.</li>
            <li><strong>Response Time:</strong> 1-2 business days</li>
            <li><strong>Website:</strong> <a href={appUrl} className="text-primary underline-offset-4 hover:underline">{appUrl}</a></li>
          </ul>
          
          <p className="mt-6 rounded-lg bg-primary/10 p-4 text-foreground">
            <strong>Note:</strong> Contact us before opening a payment dispute whenever possible. Many billing, access, and credit issues can be resolved faster through support than through a bank dispute process.
          </p>
        </article>
      </div>
    </div>
  );
}
