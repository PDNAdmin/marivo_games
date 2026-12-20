import { toggleSound, useSound } from '../audio/sound'

export function SoundButton() {
  const muted = useSound((s) => s.muted)
  return (
    <button type="button" className="round" aria-label={muted ? 'Turn sound on' : 'Turn sound off'} onClick={toggleSound}>
      <svg viewBox="0 0 24 24" width="22" height="22" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5Z" fill="currentColor" />
        {muted ? <path d="m16 9.5 5 5m0-5-5 5" /> : <path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11" />}
      </svg>
    </button>
  )
}
