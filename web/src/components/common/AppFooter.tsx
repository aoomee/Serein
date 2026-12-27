import { $gettext } from '@/utils/gettext'

const year = new Date().getFullYear()

export default function AppFooter() {
  return (
    <footer className="text-center text-text-tertiary">
      © 2022 - {year} {$gettext('AcePanel')} {$gettext('All Rights Reserved.')}
    </footer>
  )
}
