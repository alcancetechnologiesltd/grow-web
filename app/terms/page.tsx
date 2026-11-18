import type { Metadata } from "next";
import LegalDocument, {
  List,
  Note,
  P,
} from "../components/LegalDocument";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that govern your use of Grow with AlcanceNG, including accounts, course purchases, content ownership and liability.",
  alternates: { canonical: "/terms" },
};

const supportEmail =
  process.env.NEXT_PUBLIC_SUPPORT_EMAIL ?? "help@alcancetech.com";

export default function TermsPage() {
  return (
    <LegalDocument
      title="Terms of Service"
      summary="These Terms govern your use of Grow with AlcanceNG, our online learning platform for practical AI and technology skills. Please read them before you create an account or buy a course."
      lastUpdated="17 November 2026"
      sections={[
        {
          id: "about-these-terms",
          title: "About these Terms",
          content: (
            <>
              <P>
                These Terms of Service (the “Terms”) are a binding agreement
                between you and Alcance Technologies Ltd (RC 8452701)
                (“Alcance”, “we”, “us”), the operator of Grow with AlcanceNG at{" "}
                <a
                  href="https://grow.alcance.ng"
                  className="text-[#D84315] underline underline-offset-2"
                >
                  https://grow.alcance.ng
                </a>{" "}
                (the “Platform”). They govern your access to and use of the
                Platform, our courses and related services (together, the
                “Service”).
              </P>
              <P>
                By creating an account, ticking the acceptance box, or using
                the Service, you agree to these Terms and to our Privacy
                Policy. If you do not agree, please do not use the Service.
              </P>
              <P>
                We may update these Terms from time to time. The revised
                version will be posted on this page with a new “Last updated”
                date. If a change is material, we will take reasonable steps to
                notify you before it takes effect. Continuing to use the
                Service after a change means you accept the revised Terms.
              </P>
            </>
          ),
        },
        {
          id: "who-may-use-the-service",
          title: "Who may use the Service",
          content: (
            <>
              <P>
                You must be at least 18 years old, or the age of majority where
                you live if that is higher, and legally able to enter into a
                contract to use the Service.
              </P>
              <P>
                If you use the Service on behalf of an organisation, you confirm
                that you have authority to bind that organisation, and “you”
                includes it.
              </P>
              <P>
                You may not use the Service if we have previously suspended or
                terminated your account for a breach of these Terms.
              </P>
            </>
          ),
        },
        {
          id: "your-account",
          title: "Your account",
          content: (
            <>
              <P>
                To enrol in courses and track your progress, you need an
                account. You register with your full name, email address and a
                password, or by using a supported third-party sign-in such as
                Google.
              </P>
              <P>
                You agree to provide accurate and current information and to
                keep it updated. You are responsible for keeping your password
                confidential and for activity that happens under your account,
                including activity by anyone you allow to use it.
              </P>
              <P>
                Tell us promptly at{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] underline underline-offset-2"
                >
                  {supportEmail}
                </a>{" "}
                if you suspect unauthorised use. You may not share, sell or
                transfer your account, or create multiple accounts to bypass
                restrictions or pricing.
              </P>
              <P>
                We may verify your email address and use one-time codes to
                protect sign-in and account changes.
              </P>
            </>
          ),
        },
        {
          id: "the-service",
          title: "The Service",
          content: (
            <>
              <P>
                We provide self-paced online courses, lessons, quizzes,
                projects, milestones, progress tracking and, where offered,
                certificates of completion. Courses may be created by our team
                or by tutors who work with us.
              </P>
              <P>
                We may add, change, improve or remove features and course
                content from time to time. If a change materially reduces what
                you have already bought, we will take reasonable steps to
                notify you and, where appropriate, offer a suitable alternative.
              </P>
              <P>
                The Service depends on the internet and on devices and browsers
                that meet reasonable requirements. You are responsible for
                providing these and for any data charges you incur.
              </P>
            </>
          ),
        },
        {
          id: "enrolment-pricing-and-payment",
          title: "Enrolment, pricing and payment",
          content: (
            <>
              <P>
                Some courses are free. Paid courses are sold one at a time on a
                one-off basis. Buying a course gives you access to it; there is
                no automatic renewal or recurring subscription.
              </P>
              <P>
                Prices are shown at checkout before you pay. Some prices are
                quoted in US dollars and charged in Nigerian naira at the
                exchange rate applied at the time of payment, so the amount you
                pay may differ from an earlier quote. Applicable taxes and any
                bank or payment-provider charges are shown or explained at
                checkout.
              </P>
              <P>
                Payments are processed by Paystack or another payment provider
                we use. By paying, you confirm that you are authorised to use
                the payment method. We keep a record of each transaction,
                including its reference, amount, currency, status and payment
                channel.
              </P>
              <P>
                We may offer discounts or promotional pricing. These apply only
                to the course and period stated and cannot be combined unless
                we say otherwise.
              </P>
              <Note>
                <strong>Memberships:</strong> we previously offered an
                all-access membership, which is no longer sold. Where a
                membership was discontinued, learners keep access to the
                courses they had already started, and no further membership
                charges are taken.
              </Note>
            </>
          ),
        },
        {
          id: "your-content-and-submissions",
          title: "Your content and submissions",
          content: (
            <>
              <P>
                You keep ownership of the work you create and submit as part of
                a course, such as project and milestone submissions, repository
                links, quiz answers and feedback.
              </P>
              <P>
                To run and improve the Service, you grant us a non-exclusive,
                worldwide, royalty-free licence to host, store, reproduce,
                display and process that content, and to share it with tutors
                or graders for assessment. We will not sell your submissions or
                publish them publicly outside the Service without your
                permission.
              </P>
              <P>
                You confirm that you have the right to submit the content and
                that it does not infringe anyone else’s rights. If you send us
                suggestions or feedback, you agree that we may use them without
                obligation or payment to you.
              </P>
            </>
          ),
        },
        {
          id: "our-content-and-intellectual-property",
          title: "Our content and intellectual property",
          content: (
            <>
              <P>
                The Platform, course materials, videos, text, graphics,
                branding and software are owned by Alcance or our licensors and
                are protected by copyright and other intellectual property
                laws.
              </P>
              <P>
                We give you a personal, non-exclusive, non-transferable licence
                to access and use the materials for your own learning while
                your account is active. You may not copy, sell, share publicly,
                sublicense or create derivative works from the materials, or
                remove any copyright or trademark notice.
              </P>
              <P>
                You may not use automated tools to scrape or download course
                content, or attempt to reverse engineer, decompile or interfere
                with the Service, except to the extent a law prohibits us from
                restricting that activity.
              </P>
            </>
          ),
        },
        {
          id: "acceptable-use",
          title: "Acceptable use",
          content: (
            <>
              <P>Use the Service lawfully and respectfully. In particular, do not:</P>
              <List>
                <li>
                  impersonate someone, give false details, or help another
                  learner cheat in an assessment;
                </li>
                <li>
                  upload or share unlawful, harmful, threatening, abusive,
                  discriminatory or sexually explicit material, or content that
                  infringes another person’s rights;
                </li>
                <li>
                  spam or harass other learners, or advertise other products or
                  services to them;
                </li>
                <li>
                  introduce malware, gain unauthorised access to accounts or
                  systems, probe or attack the Platform, or bypass rate limits
                  or security controls;
                </li>
                <li>
                  use the Service in a way that overloads it or interferes with
                  other people’s use.
                </li>
              </List>
              <P>
                We may investigate suspected breaches and take action under
                section 11.
              </P>
            </>
          ),
        },
        {
          id: "tutors-certificates-and-third-parties",
          title: "Tutors, certificates and third parties",
          content: (
            <>
              <P>
                Tutors and guest instructors may contribute courses and
                feedback. They are not employees of Alcance unless we say
                otherwise, and their views are their own.
              </P>
              <P>
                Where a course includes an assessment, a certificate may be
                issued when you meet the stated requirements. Certificates can
                be verified using the details shown on them. We may withhold or
                revoke a certificate where there is evidence of cheating or
                misrepresentation. Unless expressly stated, our certificates
                are certificates of completion and are not accredited academic
                qualifications.
              </P>
              <P>
                The Service may link to external websites or tools. We do not
                control them and are not responsible for their content or
                practices. Their terms and privacy policies apply when you use
                them.
              </P>
            </>
          ),
        },
        {
          id: "availability-and-changes",
          title: "Availability and changes",
          content: (
            <>
              <P>
                We aim to keep the Service available but do not promise
                uninterrupted access. Access may be affected by maintenance,
                updates, network or provider outages, or events outside our
                control.
              </P>
              <P>
                We may suspend or discontinue all or part of the Service for
                legal, security, commercial or technical reasons. Where
                practicable, we will give reasonable notice and take reasonable
                steps to minimise the impact on you.
              </P>
            </>
          ),
        },
        {
          id: "suspension-and-termination",
          title: "Suspension and termination",
          content: (
            <>
              <P>
                You may close your account at any time from your account
                settings. Closing your account does not cancel a transaction
                that has already completed.
              </P>
              <P>
                We may suspend or terminate your access if you materially
                breach these Terms, use the Service fraudulently or unlawfully,
                fail to pay amounts due, or where we are required to by law.
                Where reasonable, we will warn you first and give you a chance
                to put things right.
              </P>
              <P>
                On termination, your right to use the Service ends. Sections
                that by their nature should continue, including payment
                obligations, ownership, disclaimers, liability limits and
                dispute terms, remain in force.
              </P>
            </>
          ),
        },
        {
          id: "disclaimers",
          title: "Disclaimers",
          content: (
            <>
              <P>
                The Service is provided “as is” and “as available”. We do not
                warrant that it will always be available, error-free or
                secure, or that course content will be free from inaccuracies.
              </P>
              <P>
                Courses are for learning and skills development. We do not
                guarantee any particular job, income, business result or
                qualification. Results depend on your effort and circumstances.
              </P>
              <P>
                Nothing in these Terms excludes any warranty or right that you
                cannot lawfully exclude.
              </P>
            </>
          ),
        },
        {
          id: "limitation-of-liability",
          title: "Limitation of liability",
          content: (
            <>
              <P>
                To the fullest extent permitted by law, Alcance and its staff,
                tutors and partners are not liable for indirect, incidental,
                special or consequential losses, or for loss of profit,
                revenue, data or goodwill, arising out of your use of the
                Service.
              </P>
              <P>
                Our total liability for any claim arising out of or relating to
                the Service is limited to the amount you paid us for the course
                giving rise to the claim in the 12 months before the claim.
              </P>
              <P>
                Nothing in these Terms limits liability for fraud, fraudulent
                misrepresentation, death or personal injury caused by
                negligence, or any other liability that cannot lawfully be
                limited.
              </P>
            </>
          ),
        },
        {
          id: "indemnity",
          title: "Indemnity",
          content: (
            <P>
              If your use of the Service, or content you submit, causes a third
              party to bring a claim against us, you agree to indemnify us
              against reasonable losses and costs, to the extent the claim
              arises from your breach of these Terms or of someone else’s
              rights. This does not apply where the claim arises from our own
              negligence or breach.
            </P>
          ),
        },
        {
          id: "privacy",
          title: "Privacy",
          content: (
            <P>
              We handle your personal data as described in our Privacy Policy.
              It explains what we collect, why we use it, who we share it with
              and the rights you have. We only load analytics after you give
              consent, and you can change your choice at any time in your
              account settings.
            </P>
          ),
        },
        {
          id: "governing-law-and-disputes",
          title: "Governing law and disputes",
          content: (
            <>
              <P>
                These Terms are governed by the laws of the Federal Republic of
                Nigeria, without regard to conflict-of-laws rules. The courts
                of Lagos, Nigeria have exclusive jurisdiction, except where the
                law gives you the right to bring a claim elsewhere.
              </P>
              <P>
                If a problem arises, please email{" "}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-[#D84315] underline underline-offset-2"
                >
                  {supportEmail}
                </a>{" "}
                first. We will try to resolve it informally within 30 days. You
                may also have the right to complain to a consumer protection
                authority in your country.
              </P>
            </>
          ),
        },
        {
          id: "changes-and-contact",
          title: "Changes and contact",
          content: (
            <>
              <P>
                We may revise these Terms as described in section 1. The current
                version is always available on this page.
              </P>
              <P>
                Alcance Technologies Ltd (RC 8452701) operates the Service. For
                questions about these Terms, email{" "}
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
      ]}
    />
  );
}
