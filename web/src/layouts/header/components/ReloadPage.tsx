import { ReloadOutlined } from '@ant-design/icons'
import { Button } from 'antd'

import { useTabStore } from '@/stores'
import { $gettext } from '@/utils/gettext'

export default function ReloadPage() {
  const reloadTab = useTabStore((state) => state.reloadTab)

  return (
    <Button
      type="text"
      className="serein-icon-btn"
      icon={<ReloadOutlined />}
      title={$gettext('Refresh Tab')}
      onClick={reloadTab}
    />
  )
}
