// English translation of the Legal Notice (components/legal/LegalNotice.tsx).
// If the Spanish text changes, update this one too. The Spanish version prevails.

export function LegalNoticeEn() {
  return (
    <div className="space-y-6 text-sm leading-relaxed text-muted-foreground">

      {/* Identification details */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">1. Identification details</h3>
        <p className="text-justify">
          This website (hereinafter, “the website”) belongs to the Ateneo Musical de Mieres, a cultural
          association. In compliance with Spanish Law 34/2002, of 11 July, on Information Society Services
          and Electronic Commerce (LSSICE), all users are informed that the website belongs to:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          <li><strong className="text-foreground">Owner:</strong> ATENEO MUSICAL DE MIERES</li>
          <li><strong className="text-foreground">Tax ID (CIF):</strong> G74446758</li>
          <li><strong className="text-foreground">Registered address:</strong> Lugar Avellanedo 37N. 33618, Mieres (Asturias). Spain.</li>
          <li>
            <strong className="text-foreground">Email:</strong>{" "}
            <a href="mailto:ateneomusicaldemieres@gmail.com" className="font-medium text-foreground underline underline-offset-2 hover:text-primary">
              ateneomusicaldemieres@gmail.com
            </a>
          </li>
          <li><strong className="text-foreground">Phone:</strong> +34 681188519</li>
        </ul>
      </section>

      {/* Purpose */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">2. Purpose</h3>
        <p className="text-justify">
          The purpose of this website is to publish informative content, articles and resources of general
          interest about the activities and projects of the Ateneo Musical de Mieres and its groups, and to
          provide a way to contact the association. It is informative in nature and does not in itself
          constitute a commercial activity.
        </p>
      </section>

      {/* Terms of use */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">3. Terms of use</h3>
        <p className="text-justify">
          Access to the website is free of charge and makes whoever accesses it a user. Accessing and using
          the website implies full and unreserved acceptance of the provisions of this Legal Notice, in the
          version published at the time the user accesses it. The ATENEO MUSICAL DE MIERES may modify the
          content of the website and this Legal Notice at any time.
        </p>
      </section>

      {/* Intellectual and industrial property */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">4. Intellectual and industrial property</h3>
        <p className="text-justify">
          All content on this website (texts, photographs, graphics, images, technology, software, graphic
          design, source code and other elements) is the intellectual property of the ATENEO MUSICAL DE MIERES
          or of third parties who have authorised its use. None of the exploitation rights recognised by current
          intellectual and industrial property law are transferred to the user.
        </p>
        <p className="text-justify">
          The total or partial reproduction, transformation, distribution, public communication, making
          available, extraction and/or reuse of the content of this website is expressly prohibited without
          the express authorisation of its owner.
        </p>
      </section>

      {/* Data protection and cookies */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">5. Data protection and cookies</h3>
        <p className="text-justify">
          The processing of users’ personal data is governed by the{" "}
          <strong className="text-foreground">Privacy Policy</strong>. The use of cookies on the website is
          described in the <strong className="text-foreground">Cookie Policy</strong>.
        </p>
      </section>

      {/* Liability for content */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">6. Liability for content</h3>
        <p className="text-justify">
          The ATENEO MUSICAL DE MIERES strives to keep the information on the website accurate and up to date,
          but is not responsible for any errors or omissions in the content. Nor is it liable for technical
          interruptions of the service or for damage resulting from improper use of the website.
        </p>
        <p className="text-justify">
          The website may include links to third-party pages. The ATENEO MUSICAL DE MIERES is not responsible
          for the content of those pages, and the links do not imply any relationship with their owners.
        </p>
      </section>

      {/* Applicable law and jurisdiction */}
      <section className="space-y-2 px-4">
        <h3 className="font-semibold text-foreground">7. Applicable law and jurisdiction</h3>
        <p className="text-justify">
          The relationship between the ATENEO MUSICAL DE MIERES and the user is governed by current Spanish law.
          Any dispute that may arise in connection with this website shall be submitted to the competent courts
          and tribunals in accordance with the applicable regulations, without prejudice to any mandatory
          consumer and user protection rules.
        </p>
      </section>
    </div>
  )
}
