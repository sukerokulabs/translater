export function NotFound() {
  return (
    <div className="not-found">
      <div className="not-found-content">
        <h1>404</h1>
        <p className="not-found-title">Page not found</p>
        <p className="not-found-message">
          Looks like this translation is missing too...
        </p>
        <a href="/" className="not-found-link">
          Back to TransLater
        </a>
      </div>
    </div>
  )
}
