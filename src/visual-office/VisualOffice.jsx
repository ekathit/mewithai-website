import { OfficeMap } from './OfficeMap'
import { OfficeTimeHud } from './OfficeTimeHud'
import { useOfficeTime } from './useOfficeTime'

export function VisualOffice({ language }) {
  const officeTime = useOfficeTime()

  return <div className="visual-office">
    <OfficeTimeHud clock={officeTime.clock} timeOfDay={officeTime.timeOfDay} language={language} />
    <OfficeMap
      language={language}
    />
  </div>
}
