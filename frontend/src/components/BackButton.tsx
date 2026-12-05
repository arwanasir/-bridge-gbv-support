import { useI18n } from '../i18n'

// Goes back one screen. Never leaves the private area (that is what Leave quickly is for).
export default function BackButton({ onClick }: { onClick: () => void }) {
  const { t } = useI18n()
  return (
    <button type="button" className="back-btn" onClick={onClick}>
      <span aria-hidden="true">←</span> {t('nav.back')}
    </button>
  )
}
