// English translation of the Cookie Policy (components/legal/CookiesPolicy.tsx).
// If the Spanish text or the cookie tables change, update this one too. The Spanish version prevails.

type CookieRow = {
  name: string
  owner: string
  purpose: string
  duration: string
}

function CookieTable({ rows }: { rows: CookieRow[] }) {
  return (
    <div className="overflow-x-auto rounded-md border border-border">
      <table className="w-full min-w-140 border-collapse text-left text-sm">
        <thead className="bg-muted">
          <tr>
            <th className="px-3 py-2 font-semibold text-foreground">Cookie</th>
            <th className="px-3 py-2 font-semibold text-foreground">Owner</th>
            <th className="px-3 py-2 font-semibold text-foreground">Purpose</th>
            <th className="px-3 py-2 font-semibold text-foreground">Duration</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.name} className="border-t border-border align-top">
              <td className="px-3 py-2 font-mono text-xs text-foreground">{row.name}</td>
              <td className="px-3 py-2">{row.owner}</td>
              <td className="px-3 py-2">{row.purpose}</td>
              <td className="px-3 py-2 whitespace-nowrap">{row.duration}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const ownCookies: CookieRow[] = [
  {
    name: "cookie_consent",
    owner: "Ateneo Musical de Mieres",
    purpose: "Technical: stores the user’s choice about cookies",
    duration: "1 year",
  },
  {
    name: "PHPSESSID",
    owner: "Ateneo Musical de Mieres",
    purpose: "Technical: keeps the session while forms are sent",
    duration: "Session",
  },
]

const thirdPartyCookies: CookieRow[] = [
  {
    name: "YSC",
    owner: "Google (YouTube)",
    purpose: "Registers an identifier to keep statistics of the videos watched",
    duration: "Session",
  },
  {
    name: "VISITOR_INFO1_LIVE",
    owner: "Google (YouTube)",
    purpose: "Estimates the user’s bandwidth and stores player preferences",
    duration: "6 months",
  },
]

const browserLinks = [
  { name: "Chrome", url: "https://support.google.com/chrome/answer/95647" },
  { name: "Firefox", url: "https://support.mozilla.org/kb/clear-cookies-and-site-data-firefox" },
  { name: "Safari (Mac)", url: "https://support.apple.com/guide/safari/sfri11471/mac" },
  { name: "Safari (iPhone/iPad)", url: "https://support.apple.com/105082" },
  { name: "Edge", url: "https://support.microsoft.com/edge/microsoft-edge-browsing-data-and-privacy" },
  { name: "Opera", url: "https://help.opera.com/latest/web-preferences/#cookies" },
]

export function CookiesPolicyEn() {
  const sectionStyle = "space-y-2 px-4"
  const titleStyle = "font-semibold text-foreground"
  const subtitleStyle = "pt-2 font-medium text-foreground"
  const labelStyle = "text-foreground"
  const linkStyle = "font-medium text-foreground underline underline-offset-2 hover:text-primary"

  return (
    <div className="space-y-6 text-sm leading-relaxed text-muted-foreground text-justify">

      {/* Introduction */}
      <section className={sectionStyle}>
        <p>
          The website of the Ateneo Musical de Mieres uses cookies and similar technologies to make sure it
          works properly and, if the user accepts them, to show third-party multimedia content such as YouTube
          videos. Below we explain what they are, which ones are used and how to manage them.
        </p>
      </section>

      {/* 1. What they are */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>1. What are cookies?</h3>
        <p>
          Cookies are small files that a website stores on the user’s device (computer, mobile phone or
          tablet) when they visit it. Each time the user returns to the page, the browser can retrieve that
          information. This makes it possible, for example, to remember their preferences or to make certain
          services work.
        </p>
        <p>
          This policy also applies to other similar storage technologies, such as the browser’s local storage.
        </p>
      </section>

      {/* 2. Controller */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>2. Controller</h3>
        <p>
          The controller of this website’s own cookies is the Ateneo Musical de Mieres, whose details are set
          out in the <strong className={labelStyle}>Legal Notice</strong>.
        </p>
      </section>

      {/* 3. Types */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>3. Types of cookies</h3>

        <p className={subtitleStyle}>Depending on who manages them:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>First-party cookies:</strong> sent and managed by the Ateneo Musical
            de Mieres itself from this website.
          </li>
          <li>
            <strong className={labelStyle}>Third-party cookies:</strong> sent or managed by another entity that
            processes the data obtained through them, such as Google in the case of YouTube.
          </li>
        </ul>

        <p className={subtitleStyle}>Depending on how long they last:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Session cookies:</strong> deleted when the browser is closed.
          </li>
          <li>
            <strong className={labelStyle}>Persistent cookies:</strong> remain on the device for a set period,
            which may range from a few minutes to several years.
          </li>
        </ul>

        <p className={subtitleStyle}>Depending on their purpose:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>
            <strong className={labelStyle}>Technical or necessary:</strong> allow the basic operation of the
            website, such as remembering the user’s choice about cookies or sending forms. They do not require
            consent.
          </li>
          <li>
            <strong className={labelStyle}>Preference or personalisation:</strong> remember the user’s options,
            such as the language.
          </li>
          <li>
            <strong className={labelStyle}>Analytics or measurement:</strong> provide statistics on how the
            website is used.
          </li>
          <li>
            <strong className={labelStyle}>Behavioural advertising:</strong> build a profile of the user from
            their browsing habits in order to show them personalised advertising.
          </li>
        </ul>

        <p className="pt-2">
          This website uses its own technical cookies and, only if the user accepts them, third-party cookies
          linked to YouTube videos. It does not use its own analytics or advertising cookies. However, the
          cookies set by YouTube may be used by Google for its own purposes, including analytics and
          advertising, according to its policy.
        </p>
      </section>

      {/* 4. Cookies used */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>4. Cookies used on this website</h3>

        <p className={subtitleStyle}>First-party cookies</p>
        <CookieTable rows={ownCookies} />

        <p className={subtitleStyle}>
          Third-party cookies (only set if the user accepts them)
        </p>
        <CookieTable rows={thirdPartyCookies} />

        <p className="pt-2">
          More information about Google’s cookies on its{" "}
          <a
            href="https://policies.google.com/technologies/cookies"
            target="_blank"
            rel="noopener noreferrer"
            className={linkStyle}
          >
            page about how it uses cookies
          </a>
          .
        </p>
        <p>
          Third-party content accessed from this website, such as social networks, video platforms or calendar
          services (for example, Google Calendar), is governed by their own cookie policies.
        </p>
      </section>

      {/* 5. Consent */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>5. Consent</h3>
        <p>When you first visit the website, a cookie notice appears that lets you:</p>
        <ul className="list-disc space-y-1 pl-6">
          <li>Accept all cookies.</li>
          <li>Reject non-necessary cookies.</li>
          <li>Choose which types of cookies to accept.</li>
        </ul>
        <p>
          YouTube videos are not loaded until the user gives their consent, either from the cookie notice or
          from the button shown on the video itself. Technical cookies are always used, because they are
          necessary for the website to work.
        </p>
        <p>
          If the user rejects YouTube cookies, they can continue browsing normally. The videos will be replaced
          by a notice with a link to watch them directly on YouTube.
        </p>
      </section>

      {/* 6. Withdrawing consent */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>6. Withdrawing consent and settings</h3>
        <p>
          Users can change their choice or withdraw their consent at any time through the{" "}
          <strong className={labelStyle}>“Cookie settings”</strong> link in the footer of every page. They can
          also delete cookies from their browser.
        </p>
      </section>

      {/* 7. International transfers */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>7. International transfers</h3>
        <p>
          Google LLC, owner of YouTube, may process data in the United States. These transfers are covered by
          the EU-US Data Privacy Framework, recognised by the European Commission through an adequacy decision.
          More information in{" "}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className={linkStyle}
          >
            Google’s privacy policy
          </a>
          .
        </p>
      </section>

      {/* 8. Browser settings */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>8. How to manage cookies from your browser</h3>
        <p>
          Users can restrict, block or delete cookies from their browser settings:
        </p>
        <ul className="list-disc space-y-1 pl-6">
          {browserLinks.map((browser) => (
            <li key={browser.name}>
              <a
                href={browser.url}
                target="_blank"
                rel="noopener noreferrer"
                className={linkStyle}
              >
                {browser.name}
              </a>
            </li>
          ))}
        </ul>
        <p>
          More information about managing cookies at{" "}
          <a
            href="https://www.aboutcookies.org/how-to-manage-and-delete-cookies"
            target="_blank"
            rel="noopener noreferrer"
            className={linkStyle}
          >
            aboutcookies.org
          </a>
          .
        </p>
        <p>
          If technical cookies are blocked, some features of the website may not be available, such as sending
          forms.
        </p>
      </section>

      {/* 9. Updates */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>9. Updates to this policy</h3>
        <p>
          The Ateneo Musical de Mieres may modify this Cookie Policy to adapt it to regulatory changes or to the
          addition of new tools to the website. The version in force will always be the one published on this
          page.
        </p>
      </section>

      {/* 10. Contact */}
      <section className={sectionStyle}>
        <h3 className={titleStyle}>10. Contact</h3>
        <p>
          If you have any questions about the use of cookies on this website, you can write to{" "}
          <a href="mailto:ateneomusicaldemieres@gmail.com" className={linkStyle}>
            ateneomusicaldemieres@gmail.com
          </a>
          . For more information about how your personal data is processed, see the{" "}
          <strong className={labelStyle}>Privacy Policy</strong>.
        </p>
      </section>

    </div>
  )
}
