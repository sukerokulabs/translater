import { useState, useEffect } from 'react'

export function MobileWarning() {
  const [dismissed, setDismissed] = useState(false)
  const [isMobile, setIsMobile] = useState(false)

  useEffect(() => {
    const checkMobile = () => {
      const mobile = window.innerWidth <= 768 || 
        /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
      setIsMobile(mobile)
    }
    
    checkMobile()
    window.addEventListener('resize', checkMobile)
    return () => window.removeEventListener('resize', checkMobile)
  }, [])

  if (!isMobile || dismissed) return null

  return (
    <div className="mobile-warning">
      <div className="mobile-warning-content">
        <span className="mobile-warning-icon">🚧</span>
        <p>Phone & tablet not supported yet — please use a desktop browser</p>
        <button 
          className="mobile-warning-close" 
          onClick={() => setDismissed(true)}
          aria-label="Dismiss"
        >
          ×
        </button>
      </div>
    </div>
  )
}
