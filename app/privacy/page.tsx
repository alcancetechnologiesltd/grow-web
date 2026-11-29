import type { Metadata } from "next";
import LegalDocument, { List, Note, P } from "../components/LegalDocument";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Alcance Technologies Ltd collects, uses, shares and protects personal data on Grow with AlcanceNG, and the choices and rights you have.",
  alternates: { canonical: "/privacy" },
};

const supportEmail =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "help@alcancetech.com";

export default function PrivacyPage() {
  return (
    <LegalDocument
      title="Privacy Policy"
      summary="This policy explains what personal data Alcance Technologies Ltd collects when you use Grow with AlcanceNG, why we use it, who we share it with, and the choices and rights you have."
      lastUpdated="17 November 2026"
      sections={[
        {
          id: "who-we-are",
          title: "Who we are",
          content: (
            <>
              <P>
                Alcance Technologies Ltd (RC 8452701) (“Alcance”, “we”, “us”)
                is the data controller for personal data processed through Grow with
                AlcanceNG at{" "}
                <a
                  href="https://grow.alcance.ng"
                  className="text-[#D84315] underline underline-offset-2"
                >
                  https://grow.alcance.ng
                </a>{" "}
                (the “Platform”). A data controller decides why and how personal
                data is used.
              </P>
              <P>
                For privacy questions, requests or complaints, email{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] underline underline-offset-2"
                >
                  {supportEmail}
                </a>
                . Our company details are available at{" "}
                <a
                  href="https://alcance.ng"
                  className="text-[#D84315] underline underline-offset-2"
                >
                  https://alcance.ng
                </a>
                .
              </P>
            </>
          ),
        },
        {
          id: "the-data-we-collect",
          title: "The data we collect",
          content: (
            <>
              <P>
                We collect only what we need to run the Service, take payments,
                support you and keep the Platform secure.
              </P>
              <List>
                <li>
                  <strong>Account and profile:</strong> your full name, email
                  address and password (stored as a hash). If you choose to add
                  them, we also hold your phone number, date of birth, bio,
                  profile picture, locale and time zone. If you sign in with
                  Google or another provider, we receive your name, email
                  address and profile identifier from that provider.
                </li>
                <li>
                  <strong>Learning data:</strong> courses you enrol in, lessons
                  and modules completed, time spent, quiz answers and scores,
                  project and milestone submissions (including repository
                  links), grades and feedback from tutors, badges, certificates
                  and study sessions.
                </li>
                <li>
                  <strong>Payment data:</strong> transaction reference, amount,
                  currency, payment status and channel, and basic card details
                  such as the brand and last four digits where a payment method
                  is saved by our processor. Full card numbers are handled by
                  our payment provider and are not stored on our systems.
                </li>
                <li>
                  <strong>Technical and security data:</strong> IP address,
                  browser and device information, login times, failed login
                  attempts, one-time codes, request identifiers and server logs.
                </li>
                <li>
                  <strong>Support data:</strong> messages you send us and our
                  replies.
                </li>
                <li>
                  <strong>Analytics data (only with your consent):</strong>{" "}
                  pages viewed, scroll depth, button and link clicks, form
                  interactions, searches, video interactions, downloads and
                  errors, together with approximate device and location
                  information derived by Google Analytics.
                </li>
              </List>
              <Note>
                We do not knowingly collect special categories of personal data,
                such as health, religion or biometric data, through the
                Platform.
              </Note>
            </>
          ),
        },
        {
          id: "how-we-collect-it",
          title: "How we collect it",
          content: (
            <>
              <P>
                <strong>Directly from you</strong> when you register, complete
                your profile, submit work or contact us.
              </P>
              <P>
                <strong>Automatically</strong> when you use the Platform,
                through server logs and, only after you consent, Google
                Analytics cookies.
              </P>
              <P>
                <strong>From third parties</strong>, including sign-in providers
                (your name, email address and profile ID) and our payment
                provider (payment status and limited card details).
              </P>
            </>
          ),
        },
        {
          id: "why-we-use-your-data",
          title: "Why we use your data and our legal bases",
          content: (
            <>
              <P>
                We use personal data only for the purposes below. Where we rely
                on “legitimate interests”, we have considered our interest
                against your rights and privacy.
              </P>
              <List>
                <li>
                  <strong>To provide the Service:</strong> create and secure
                  your account, deliver courses, track progress, grade
                  submissions and issue certificates. Basis: performance of our
                  contract with you.
                </li>
                <li>
                  <strong>To take payments and keep financial records:</strong>{" "}
                  process purchases, prevent duplicate charges and meet tax and
                  accounting duties. Bases: contract, legal obligation and our
                  legitimate interest in accurate records.
                </li>
                <li>
                  <strong>To support you:</strong> answer your questions and
                  resolve problems. Bases: contract and legitimate interest.
                </li>
                <li>
                  <strong>To improve the Platform:</strong> understand which
                  lessons are used and where learners get stuck, using
                  aggregated or consented analytics. Bases: your consent for
                  Google Analytics, and our legitimate interest where the data
                  is aggregated.
                </li>
                <li>
                  <strong>To communicate with you:</strong> send service
                  messages such as verification codes, payment receipts and
                  course updates. Basis: contract. When you create an
                  account we also send you news about new courses, learning
                  tips and offers, unless you tick &ldquo;Don&apos;t send me
                  course news and offers&rdquo; at sign-up. You can
                  unsubscribe from any of these emails with one click, or in
                  your account settings, and we will not add you back. Basis:
                  our legitimate interest in telling our learners about our
                  courses. If you subscribe in the website footer without an
                  account, we email you only after you confirm. Basis:
                  consent.
                </li>
                <li>
                  <strong>To keep the Service secure:</strong> detect fraud,
                  abuse and unauthorised access, and enforce our Terms. Bases:
                  legitimate interest and legal obligation.
                </li>
                <li>
                  <strong>To meet legal requirements:</strong> respond to valid
                  legal requests and comply with Nigerian data protection and
                  consumer laws. Basis: legal obligation.
                </li>
              </List>
            </>
          ),
        },
        {
          id: "cookies-and-analytics",
          title: "Cookies and analytics",
          content: (
            <>
              <P>
                We use a small number of cookies and similar browser storage:
              </P>
              <List>
                <li>
                  <strong>Essential cookies and local storage</strong> keep you
                  signed in and remember your session. We set an HTTP-only
                  access token cookie and store session details in your
                  browser’s local storage. The Service cannot work without
                  them.
                </li>
                <li>
                  <strong>The consent cookie (ga_consent)</strong> remembers
                  your analytics choice so that we do not ask you again. It
                  lasts up to one year.
                </li>
                <li>
                  <strong>Google Analytics (GA4)</strong> loads only if you
                  accept analytics. It helps us understand how the Platform is
                  used. We do not load the Google tag and no analytics events
                  are sent unless ga_consent is “granted”.
                </li>
              </List>
              <P>
                On your first visit you can accept or reject analytics. You can
                change your mind at any time under Member area → Settings →
                Privacy &amp; Analytics, where you can turn analytics off or
                clear your choice. Withdrawing consent does not affect
                processing that already took place.
              </P>
              <P>
                You can also control cookies in your browser settings. Blocking
                essential cookies may prevent you from signing in.
              </P>
            </>
          ),
        },
        {
          id: "who-we-share-data-with",
          title: "Who we share data with",
          content: (
            <>
              <P>
                We do not sell your personal data. We share it only with:
              </P>
              <List>
                <li>
                  <strong>Payment providers</strong> such as Paystack, to
                  process payments and prevent fraud. They act under their own
                  terms.
                </li>
                <li>
                  <strong>Email, SMS and one-time-code providers</strong> to
                  deliver verification and service messages.
                </li>
                <li>
                  <strong>Hosting, cloud and infrastructure providers</strong>{" "}
                  that store and run the Platform and its databases.
                </li>
                <li>
                  <strong>Google Analytics</strong>, if you consent, for usage
                  measurement.
                </li>
                <li>
                  <strong>Tutors, graders and staff</strong> who need access to
                  submissions and progress to teach and assess you. They are
                  bound by confidentiality and access controls.
                </li>
                <li>
                  <strong>Professional advisers, auditors and authorities</strong>{" "}
                  where required by law or to protect our legal rights.
                </li>
                <li>
                  <strong>A buyer or successor</strong> if our business is
                  reorganised, merged or sold, subject to appropriate safeguards
                  and notice.
                </li>
              </List>
              <P>
                Service providers may use your data only on our instructions,
                except where they act as independent controllers under their
                own terms.
              </P>
            </>
          ),
        },
        {
          id: "where-data-is-stored",
          title: "Where data is stored and international transfers",
          content: (
            <>
              <P>
                Your data is stored on servers we or our providers operate,
                which may be in Nigeria or in other countries. Where we transfer
                data outside Nigeria, we take reasonable steps to keep it
                protected, such as using providers with adequate safeguards and
                contractual protections.
              </P>
              <P>
                You can ask us for information about the safeguards that apply
                to a particular transfer by emailing{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] underline underline-offset-2"
                >
                  {supportEmail}
                </a>
                .
              </P>
            </>
          ),
        },
        {
          id: "how-long-we-keep-data",
          title: "How long we keep data",
          content: (
            <>
              <P>
                We keep personal data only for as long as it is needed for the
                purposes described in this policy.
              </P>
              <List>
                <li>
                  <strong>Account and profile data:</strong> while your account
                  is open, and for a short period afterwards to allow
                  reactivation. Deleted accounts are removed or anonymised in
                  line with our retention schedule.
                </li>
                <li>
                  <strong>Learning data</strong> such as progress, submissions
                  and certificates is kept so that you can access your records
                  and we can verify certificates, unless you ask us to delete
                  it.
                </li>
                <li>
                  <strong>Payment and transaction records</strong> are kept for
                  at least seven years to meet tax, accounting and dispute
                  requirements.
                </li>
                <li>
                  <strong>Analytics data</strong> is retained by Google
                  Analytics according to its configured retention period, up to
                  14 months for user-level data.
                </li>
                <li>
                  <strong>Your consent choice</strong> is kept for up to one
                  year, after which we ask again.
                </li>
                <li>
                  <strong>Server logs and security records</strong> are kept for
                  a limited period, typically up to 12 months, unless needed for
                  an investigation.
                </li>
              </List>
              <P>
                We may keep information longer where the law requires it or
                where it is needed for a legal claim, and then delete it.
              </P>
            </>
          ),
        },
        {
          id: "your-rights",
          title: "Your rights",
          content: (
            <>
              <P>Subject to applicable law, you have the right to:</P>
              <List>
                <li>
                  access the personal data we hold about you and get a copy;
                </li>
                <li>correct inaccurate or incomplete data;</li>
                <li>
                  delete your data, including by closing your account in your
                  settings;
                </li>
                <li>
                  restrict or object to certain processing, including
                  processing based on legitimate interests;
                </li>
                <li>
                  receive data you provided to us in a structured, commonly
                  used, machine-readable format (portability);
                </li>
                <li>
                  withdraw consent at any time, including for analytics,
                  without affecting processing that already took place;
                </li>
                <li>
                  not be subject to a decision based solely on automated
                  processing that has legal or similarly significant effects.
                  We do not make such decisions;
                </li>
                <li>
                  complain to the Nigeria Data Protection Commission (NDPC) or
                  the data protection authority where you live.
                </li>
              </List>
              <P>
                To exercise a right, email{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] underline underline-offset-2"
                >
                  {supportEmail}
                </a>{" "}
                or use the controls in Member area → Settings. We may ask you to
                verify your identity. We aim to respond within 30 days, or
                longer where the law allows and we tell you why.
              </P>
              <P>
                Some rights have exceptions. For example, we may need to keep
                transaction records for tax purposes. If we cannot do what you
                ask, we will explain why.
              </P>
            </>
          ),
        },
        {
          id: "security",
          title: "Security",
          content: (
            <>
              <P>
                We use measures such as encryption in transit, hashed passwords,
                role-based access controls, one-time codes, rate limiting and
                monitoring to protect your data. Access is limited to people who
                need it for their work.
              </P>
              <P>
                No system is completely secure. If you believe your account has
                been compromised, contact us immediately at{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] underline underline-offset-2"
                >
                  {supportEmail}
                </a>
                .
              </P>
            </>
          ),
        },
        {
          id: "children",
          title: "Children",
          content: (
            <P>
              The Platform is intended for learners aged 18 and over. We do not
              knowingly collect personal data from children. If you believe a
              child has provided us with data, email us and we will delete it.
            </P>
          ),
        },
        {
          id: "changes-to-this-policy",
          title: "Changes to this policy",
          content: (
            <P>
              We may update this policy to reflect changes to the Service or the
              law. We will post the new version on this page with a new “Last
              updated” date. If a change is significant, we will take reasonable
              steps to notify you.
            </P>
          ),
        },
        {
          id: "contact-us",
          title: "Contact us",
          content: (
            <P>
              Alcance Technologies Ltd (RC 8452701) is the data controller. For
              questions, requests or complaints, email{" "}
              <a
                href={`mailto:${supportEmail}`}
                className="text-[#D84315] underline underline-offset-2"
              >
                {supportEmail}
              </a>
              . You can also find our company details at{" "}
              <a
                href="https://alcance.ng"
                className="text-[#D84315] underline underline-offset-2"
              >
                https://alcance.ng
              </a>
              .
            </P>
          ),
        },
      ]}
    />
  );
}
