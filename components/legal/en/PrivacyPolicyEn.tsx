// English translation of the Privacy Policy (components/legal/PrivacyPolicy.tsx).
// If the Spanish text changes, update this one too. The Spanish version prevails.

export function PrivacyPolicyEn() {
  const sectionStyle = "space-y-2 px-4"
  const titleStyle = "font-semibold text-foreground"
  const labelStyle = "text-foreground"
  const linkStyle = "font-medium text-foreground underline underline-offset-2 hover:text-primary"

  return (
    <div className="space-y-6 text-sm leading-relaxed text-muted-foreground text-justify">

      {/* Introduction */}
      <section className={sectionStyle}>
        <p>
          The Ateneo Musical de Mieres is committed to protecting the privacy of the people who use this
          website. This Privacy Policy explains how we process the personal data we collect through the
          website, in accordance with Regulation (EU) 2016/679, the General Data Protection Regulation (GDPR),
          and Spanish Organic Law 3/2018, of 5 December, on the Protection of Personal Data and the Guarantee
          of Digital Rights (LOPDGDD).
        </p>
      </section>

      {/* 1. Data controller */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>1. Data controller</h3>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong className={labelStyle}>Controller:</strong> Ateneo Musical de Mieres</li>
          <li><strong className={labelStyle}>Tax ID (NIF):</strong> G74446758</li>
          <li>
            <strong className={labelStyle}>Address:</strong> Lugar Avellanedo 37N. 33618, Mieres (Asturias). Spain.
          </li>
          <li>
            <strong className={labelStyle}>Email:</strong>{" "}
            <a href="mailto:ateneomusicaldemieres@gmail.com" className={linkStyle}>
              ateneomusicaldemieres@gmail.com
            </a>
          </li>
        </ul>
      </section>

      {/* 2. What data we process */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>2. What data we process and how we obtain it</h3>
        <p>
          The personal data we process comes directly from the data subject, who provides it through the
          website’s forms or by email. Depending on the case, it may include:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Identification data:</strong> first name, surname, national ID
            number (DNI) and date of birth.
          </li>
          <li>
            <strong className={labelStyle}>Contact data:</strong> postal address, email address and phone
            number.
          </li>
          <li>
            <strong className={labelStyle}>Bank details:</strong> for paying membership fees by direct debit.
          </li>
          <li>
            <strong className={labelStyle}>Browsing data:</strong> IP address and other technical information
            obtained through cookies, as explained in the{" "}
            <strong className={labelStyle}>Cookie Policy</strong>.
          </li>
        </ul>
        <p>
          We only process the data needed for each purpose. The fields marked as required in the forms are
          essential to handle the request. If they are not provided, we will not be able to process it.
        </p>
      </section>

      {/* 3. Purposes */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>3. Purposes of the processing</h3>
        <p>We process personal data for the following purposes:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Membership registration and management:</strong> processing new
            memberships, keeping the register of members, managing fees and informing members about the life
            of the association, such as general meetings, notices and announcements.
          </li>
          <li>
            <strong className={labelStyle}>Answering enquiries:</strong> replying to questions and requests for
            information received through the contact form or by email.
          </li>
          <li>
            <strong className={labelStyle}>Communications about activities:</strong> sending information about
            the Ateneo’s concerts, activities and news, only to those who have expressly authorised it.
          </li>
          <li>
            <strong className={labelStyle}>Analysis of website use:</strong> obtaining browsing statistics to
            improve the website, always with the user’s consent through the cookie system.
          </li>
        </ul>
      </section>

      {/* 4. Legal basis */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>4. Legal basis</h3>
        <p>
          We process your data on different legal bases depending on the purpose. When you provide your data
          through the website’s forms, you are told which one applies in each case:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Membership registration and management:</strong> the membership
            relationship established when you become a member, and compliance with the association’s legal
            obligations, such as keeping the register of members required by Organic Law 1/2002 regulating the
            Right of Association (Art. 6.1.b and 6.1.c GDPR).
          </li>
          <li>
            <strong className={labelStyle}>Answering enquiries:</strong> the user’s consent when sending us
            their message (Art. 6.1.a GDPR).
          </li>
          <li>
            <strong className={labelStyle}>Communications about activities and web analytics:</strong>{" "}
            the user’s express consent (Art. 6.1.a GDPR), which may be withdrawn at any time without affecting
            the lawfulness of prior processing.
          </li>
        </ul>
      </section>

      {/* 5. Retention */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>5. Data retention</h3>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Members’ data:</strong> kept for as long as the person remains a
            member and, after leaving, for the periods required by law.
          </li>
          <li>
            <strong className={labelStyle}>Enquiries:</strong> kept for as long as needed to handle the
            request.
          </li>
          <li>
            <strong className={labelStyle}>Communications about activities:</strong> kept until the user
            withdraws their consent.
          </li>
        </ul>
        <p>
          In all cases, data will also be kept for the limitation periods of any legal liabilities that may
          arise.
        </p>
      </section>

      {/* 6. Recipients */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>6. Recipients</h3>
        <p>
          Data will not be disclosed to third parties, except where required by law or to the bank for
          collecting membership fees.
        </p>
        <p>
          The providers that supply services to the Ateneo may have access to it, always with the safeguards
          required by law:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Web hosting:</strong> Hostinger International Ltd. (Larnaca, Cyprus, European Union).
          </li>
          <li>
            <strong className={labelStyle}>Email:</strong> Google LLC (Gmail).
          </li>
          <li>
            <strong className={labelStyle}>Web analytics:</strong> Google LLC (Google Analytics).{" "}
            <a
              href="https://policies.google.com/privacy"
              target="_blank"
              rel="noopener noreferrer"
              className={linkStyle}
            >
              Google Privacy Policy
            </a>
          </li>
        </ul>
        <p>
          Some of these providers may be located in the United States. These international data transfers are
          covered by the EU-US Data Privacy Framework, recognised by the European Commission through an
          adequacy decision.
        </p>
      </section>

      {/* 7. User rights */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>7. User rights</h3>
        <p>Users may exercise the following rights at any time:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong className={labelStyle}>Access</strong> to their personal data (Art. 15 GDPR).</li>
          <li>
            <strong className={labelStyle}>Rectification</strong> of inaccurate or incomplete data
            (Art. 16 GDPR).
          </li>
          <li>
            <strong className={labelStyle}>Erasure</strong> of their data when it is no longer needed
            (Art. 17 GDPR).
          </li>
          <li><strong className={labelStyle}>Restriction</strong> of processing (Art. 18 GDPR).</li>
          <li><strong className={labelStyle}>Portability</strong> of their data (Art. 20 GDPR).</li>
          <li><strong className={labelStyle}>Objection</strong> to processing (Art. 21 GDPR).</li>
          <li><strong className={labelStyle}>Withdrawal</strong> of consent given.</li>
        </ul>
        <p>
          To exercise them, you can write to{" "}
          <a href="mailto:ateneomusicaldemieres@gmail.com" className={linkStyle}>
            ateneomusicaldemieres@gmail.com
          </a>{" "}
          or send a letter to the postal address above, stating the right you wish to exercise and enclosing a
          copy of a document proving your identity.
        </p>
        <p>
          If you consider that the processing of your data does not comply with the law, you may file a
          complaint with the Spanish Data Protection Agency (
          <a
            href="https://www.aepd.es"
            target="_blank"
            rel="noopener noreferrer"
            className={linkStyle}
          >
            www.aepd.es
          </a>
          ).
        </p>
      </section>

      {/* 8. Accuracy */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>8. Accuracy of data</h3>
        <p>
          Users guarantee that the data they provide is true and correct, and undertake to inform the Ateneo
          Musical de Mieres of any change so that it is kept up to date.
        </p>
      </section>

      {/* 9. Minors */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>9. Minors</h3>
        <p>
          The membership registration of children under 14, and the submission of any data of a child under
          that age, must be carried out by their father, mother or legal guardian, who will also provide their
          own contact details and give consent on the child’s behalf. If the Ateneo becomes aware that it has
          received data from a child under 14 without such consent, it will delete it.
        </p>
      </section>

      {/* 10. Security */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>10. Security measures</h3>
        <p>
          The Ateneo Musical de Mieres applies appropriate technical and organisational measures to guarantee
          the security, confidentiality and integrity of personal data, in accordance with Article 32 GDPR.
          These include:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Encrypted connection (HTTPS) on the website.</li>
          <li>
            Access control, limited to the members of the board of directors who need the data for their role.
          </li>
          <li>Regular backups.</li>
        </ul>
      </section>

      {/* 11. Third-party links */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>11. Links to third-party sites</h3>
        <p>
          The website may contain links to social networks or other third-party pages. This Privacy Policy
          does not apply to those sites. We recommend reading their own privacy policies.
        </p>
      </section>

      {/* 12. Cookies */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>12. Cookies</h3>
        <p>
          The website uses cookies. Information about which cookies are used, what they are for and how to
          manage them is set out in the <strong className={labelStyle}>Cookie Policy</strong>.
        </p>
      </section>

      {/* 13. Changes */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>13. Changes to this policy</h3>
        <p>
          The Ateneo Musical de Mieres may modify this Privacy Policy to adapt it to new legislation or to
          changes in how the website works. The version in force will always be the one published on this
          page, and changes will take effect from their publication.
        </p>
      </section>

    </div>
  )
}
