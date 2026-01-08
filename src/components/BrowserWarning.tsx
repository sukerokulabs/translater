export function BrowserWarning() {
  return (
    <div className="browser-warning">
      <div className="warning-content">
        <h1>Oops! Wrong Browser</h1>
        <p className="message">
          TransLater uses the File System Access API to read your project files directly.
          Unfortunately, this is only supported in Chromium-based browsers.
        </p>

        <div className="supported-browsers">
          <h2>Supported Browsers</h2>
          <ul>
            <li>Google Chrome (86+)</li>
            <li>Microsoft Edge (86+)</li>
            <li>Opera (72+)</li>
            <li>Brave</li>
          </ul>
        </div>

        <div className="not-supported">
          <h2>Not Supported</h2>
          <ul>
            <li>Firefox (sorry, blame Mozilla)</li>
            <li>Safari (sorry, blame Apple)</li>
          </ul>
        </div>

        <p className="suggestion">
          Please open this page in Chrome or Edge to continue.
        </p>

        <p className="joke">
          We'd add a fallback, but that would require extra work.
          <br />
          Kind of like those translations your partner promised.
        </p>
      </div>
    </div>
  )
}
