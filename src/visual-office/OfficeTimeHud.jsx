export function OfficeTimeHud({ clock, timeOfDay, language }) {
  return <div className="office-time-hud" aria-label={language === 'th' ? 'เวลาท้องถิ่นของผู้ใช้' : 'User local time'}>
    <span>{clock}</span>
    <em>{timeOfDay.label[language]}</em>
  </div>
}
