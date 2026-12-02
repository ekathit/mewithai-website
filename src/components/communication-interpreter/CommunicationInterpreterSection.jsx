import { useEffect, useMemo, useRef, useState } from 'react'
import './communication-interpreter.css'

const productConfig = {
  name: 'TalkDD',
  freeTrialCount: 10,
  maxFileSizeBytes: 5 * 1024 * 1024,
  acceptedFileTypes: ['.pdf', '.docx', '.xlsx', '.jpg', '.jpeg', '.png', '.txt'],
}

const profileOptions = {
  generation: ['Baby Boomer', 'Gen X', 'Gen Y', 'Gen Z', 'Gen Alpha', 'Not sure'],
  hierarchy: ['Management', 'Peer', 'Team Member', 'Client / External partner', 'Family / Friend', 'Not sure'],
  perspective: ['Expert', 'Management', 'Commercial', 'Operation', 'General', 'Not sure'],
  communicationFormat: ['Message', 'Email', 'Conversation'],
  communicationStyle: ['Not sure', 'Direct', 'Diplomatic / Compromising', 'Decisive', 'Strong-minded', 'Dislikes being challenged', 'Detail-oriented / Cautious', 'Informal / Easygoing'],
  currentMood: ['normal', 'disengaged', 'upset', 'wants_details'],
}

const savedPeopleStorageKey = 'mewithai-talkdd-person-presets'

const copy = {
  th: {
    kicker: 'TalkDD',
    subtitle: 'คุณรู้ว่าเขาเป็นคนแบบไหน\nTalkDD ช่วยหาคำที่พูดแล้วไปต่อได้ ^^',
    heroNote: 'AI ช่วยคุณสื่อสารให้เข้าใจกันมากขึ้น\nโดยคำนึงถึงบริบท ความสัมพันธ์\nและสไตล์ของแต่ละคน',
    headline: <>ไม่แน่ใจว่าเราพูดแล้ว<br />อีกฝ่ายจะเข้าใจตรงกันไหม?</>,
    description: 'ใส่บริบท เลือกว่าคุณเป็นใครและกำลังคุยกับใคร แล้วให้ AI ช่วยปรับคำให้เข้าใจกันง่ายขึ้น',
    help: 'Help ?',
    helpTitle: 'TalkDD คืออะไร?',
    helpBody: [
      'บางครั้งปัญหาไม่ได้อยู่ที่สิ่งที่เราอยากพูด',
      'แต่อยู่ที่อีกฝ่ายจะเข้าใจมันยังไง',
      'ลองใส่บริบท บอกว่าคุณเป็นใคร กำลังคุยกับใคร',
      'แล้ว TalkDD จะช่วยเรียงคำให้เหมาะกับคนและสถานการณ์',
      'โดยพยายามรักษาความหมายที่คุณต้องการสื่อไว้',
    ],
    helpNote: 'ไม่ได้ช่วยให้คุณพูดเพราะขึ้น — แค่ช่วยให้พูดแล้วเข้าใจตรงกันมากขึ้น',
    trial: (count) => `ทดลองฟรี ${count} ครั้ง`,
    contextLabel: 'บริบท / CONTEXT',
    contextHelper: 'เกิดอะไรขึ้น? เล่าเรื่องที่จำเป็นให้เรารู้ หรือใส่ไฟล์ให้เราอ่านดูหน่อย',
    contextPlaceholder: 'หัวหน้าต้องการให้ส่งงานวันนี้ แต่ข้อมูลจากอีกฝ่ายยังไม่ครบ และผมไม่อยากรับปากในสิ่งที่ควบคุมไม่ได้...',
    youAre: 'คุณคือ',
    youAreHelper: 'บอก AI ว่าคุณเป็นใคร เพื่อให้คำแนะนำเหมาะกับคุณ',
    talkTo: 'คุณกำลังคุยกับ',
    talkToHelper: 'บอก AI ว่าอีกฝ่ายเป็นใคร เพื่อให้คำแนะนำเหมาะกับเขา',
    moreDetails: '+ เพิ่มเติม',
    generation: 'รุ่น / Generation',
    hierarchy: 'ลำดับ / ความสัมพันธ์',
    perspective: 'บทบาท / ความเชี่ยวชาญ',
    communicationFormat: <>จะสื่อสารแบบไหน?<small>FORMAT</small></>,
    communicationStyle: 'เขาเป็นคนคุยแบบไหน?',
    currentMood: 'อารมณ์ตอนนี้',
    personName: 'ชื่อ / คนที่คุยด้วย',
    personNamePlaceholder: 'ชื่อ...',
    savedPersonPlaceholder: 'เลือกคนที่บันทึกไว้',
    addPerson: '+ เพิ่มคน',
    savePerson: 'บันทึก',
    deletePerson: 'ลบ',
    attachFiles: '+ แนบไฟล์',
    attachHelper: 'ไม่เกิน 5 MB ต่อไฟล์',
    removeFile: 'ลบ',
    fileTooLarge: (name) => `${name} ใหญ่เกิน 5 MB`,
    fileUnsupported: (name) => `${name} ยังไม่รองรับไฟล์ประเภทนี้`,
    attachmentPrototypeNote: '',
    messageLabel: 'สิ่งที่คุณอยากพูด',
    messagePlaceholder: 'ผมส่งวันนี้ไม่ได้ เพราะข้อมูลยังไม่ครบ และไม่อยากรับปากมั่ว ๆ...',
    action: 'ช่วยเรียงคำให้หน่อย',
    resultAnalysisLabel: 'ภาพรวม',
    resultWordingLabel: 'TalkDD wording',
    copyWording: 'Copy',
    copiedWording: 'Copied',
    tryAgain: '🔄 ลองคำใหม่',
    freeAdjustments: 'ลองคำใหม่และปรับสำนวนได้ฟรี ไม่เสียเครดิตเพิ่ม',
    askPrompt: 'ยังไม่แน่ใจว่าอีกฝ่ายจะรู้สึกยังไง?',
    askTeam: 'ลองถาม AI Team ↗',
    adjustments: [
      ['softer', 'นุ่มลง'],
      ['direct', 'ตรงขึ้น'],
      ['shorter', 'สั้นลง'],
      ['professional', 'เป็นทางการขึ้น'],
    ],
    emptyContext: 'เล่าบริบทก่อน แล้วผมจะช่วยปรับคำพูดให้เข้ากับสถานการณ์มากขึ้น',
    emptyMessage: 'ใส่สิ่งที่คุณอยากพูดแบบดิบ ๆ ได้เลย เดี๋ยวค่อยช่วยเกลา',
    quickStartTitle: 'ลองเริ่มจาก...',
    quickStartScenarios: [
      { label: 'ขอความช่วยเหลือจากหัวหน้า', context: 'ต้องขอความช่วยเหลือจากหัวหน้าในเรื่องงานที่ติดอยู่ แต่ไม่อยากให้ดูเหมือนโยนภาระ', message: 'ช่วยดูเรื่องนี้ให้หน่อยได้ไหมครับ ผมติดอยู่ตรงนี้และไม่แน่ใจว่าควรไปต่อแบบไหน' },
      { label: 'แจ้งปัญหากับลูกค้า', context: 'ต้องแจ้งลูกค้าว่ามีปัญหาบางอย่างเกิดขึ้น และอยากรักษาความเชื่อมั่นไว้', message: 'ตอนนี้งานมีปัญหาบางส่วนครับ เลยอาจต้องขอเวลาเพิ่มเพื่อเช็กให้ชัดก่อนส่งต่อ' },
      { label: 'ขอความร่วมมือจากทีม', context: 'ต้องขอให้ทีมช่วยทำบางอย่างให้ทันเวลา โดยไม่อยากให้รู้สึกว่าโดนสั่งอย่างเดียว', message: 'ขอให้ช่วยจัดการส่วนนี้ให้หน่อยนะครับ เพราะถ้าได้วันนี้ งานภาพรวมจะเดินต่อได้เร็วขึ้นมาก' },
      { label: 'ปฏิเสธอย่างสุภาพ', context: 'อยากปฏิเสธคำขอหนึ่งอย่างสุภาพ โดยยังรักษาความสัมพันธ์ไว้', message: 'รอบนี้ผมน่าจะรับเพิ่มไม่ได้ครับ เพราะกลัวว่าจะทำออกมาได้ไม่ดีพอ' },
      { label: 'ต่อรองอย่างมืออาชีพ', context: 'ต้องต่อรองเงื่อนไขงานให้ชัดขึ้น โดยไม่อยากให้ดูแข็งเกินไป', message: 'ถ้าขอบเขตงานเพิ่มขึ้น ผมขอปรับเงื่อนไขและเวลาให้สอดคล้องกันด้วยครับ' },
      { label: 'ให้ feedback อย่างสร้างสรรค์', context: 'ต้องให้ feedback กับอีกฝ่ายแบบตรงไปตรงมา แต่ไม่อยากให้เสียกำลังใจ', message: 'ไอเดียหลักดีแล้วครับ แต่ผมคิดว่ายังมีบางจุดที่ควรปรับเพื่อให้คนอ่านเข้าใจง่ายขึ้น' },
    ],
    emptyStateTitle: 'ยังไม่แน่ใจว่าจะเริ่มยังไงดี?',
    emptyStateText: 'ลองใช้ตัวอย่างเหล่านี้ แล้วปรับให้ตรงกับสถานการณ์ของคุณ',
    emptyStateScenarios: ['ขอเลื่อนกำหนดงาน', 'แจ้งปัญหาที่พบ', 'ขอความคิดเห็น', 'ปฏิเสธงานอย่างสุภาพ'],
  },
  en: {
    kicker: 'TalkDD',
    subtitle: 'You know the person.\nTalkDD helps you find the words.',
    heroNote: 'AI helps you communicate with more shared understanding\nby considering context, relationship,\nand each person’s communication style.',
    headline: <>Not sure they&apos;ll understand<br />what you really mean?</>,
    description: "Add the context, tell us who you are and who you're talking to, and let AI help you find clearer wording.",
    help: 'Help ?',
    helpTitle: 'What is Interpreter?',
    helpBody: [
      "Sometimes the problem isn't what you want to say.",
      'It’s how the other person might understand it.',
      "Give Interpreter the context, tell it who you are and who you're talking to, and it will help phrase your message for the person and situation while preserving what you actually mean.",
    ],
    helpNote: "It doesn't always make you sound nicer — it helps make what you mean easier to understand.",
    trial: (count) => `${count} free tries`,
    contextLabel: 'Context',
    contextHelper: 'What happened? Tell us what we need to know, or attach a file for us to read.',
    contextPlaceholder: "My manager wants the work today, but another team hasn't sent the full information yet, and I don't want to promise something I can't control...",
    youAre: 'You are',
    youAreHelper: 'Tell AI who you are so the advice fits you.',
    talkTo: "You're talking to",
    talkToHelper: 'Tell AI who the other person is so the wording fits them.',
    moreDetails: '+ More details',
    generation: 'Generation',
    hierarchy: 'Hierarchy',
    perspective: 'Role / Knowledge',
    communicationFormat: <>How will you say it?<small>FORMAT</small></>,
    communicationStyle: 'COMMUNICATION STYLE',
    currentMood: 'Current mood',
    personName: 'Name / Person',
    personNamePlaceholder: 'Name...',
    savedPersonPlaceholder: 'Select saved person',
    addPerson: '+ Add person',
    savePerson: 'Save',
    deletePerson: 'Delete',
    attachFiles: '+ Attach files',
    attachHelper: 'Maximum 5 MB per file',
    removeFile: 'Remove',
    fileTooLarge: (name) => `${name} is larger than 5 MB`,
    fileUnsupported: (name) => `${name} is not a supported file type`,
    attachmentPrototypeNote: '',
    messageLabel: 'What you want to say',
    messagePlaceholder: "I can't send this today because the information is incomplete, and I don't want to make a careless promise...",
    action: 'Help me phrase it',
    resultAnalysisLabel: 'Context',
    resultWordingLabel: 'TalkDD wording',
    copyWording: 'Copy',
    copiedWording: 'Copied',
    tryAgain: '🔄 Try another wording',
    freeAdjustments: 'Try different wording and adjustments for free within this interpretation.',
    askPrompt: 'Not sure how the other person might react?',
    askTeam: 'Ask the AI Team ↗',
    adjustments: [
      ['softer', 'Softer'],
      ['direct', 'More direct'],
      ['shorter', 'Shorter'],
      ['professional', 'More professional'],
    ],
    emptyContext: 'Add context first, and I can shape the wording around the situation.',
    emptyMessage: 'Write your raw message here. Casual, emotional, technical, messy — all fine.',
    quickStartTitle: 'Try starting with...',
    quickStartScenarios: [
      { label: 'Ask your manager for help', context: 'You need help from your manager with something blocked, without sounding like you are dumping responsibility on them.', message: 'Could you help me look at this? I am stuck here and not sure what the best next step is.' },
      { label: 'Tell a client about a problem', context: 'You need to tell a client there is an issue while keeping trust and clarity.', message: 'There is an issue with part of the work, so I would like to take a little time to check it clearly before sending the next update.' },
      { label: 'Ask the team to cooperate', context: 'You need the team to help with something on time without making it feel like an order.', message: 'Could you help handle this part today? It would help the whole work move forward much faster.' },
      { label: 'Decline politely', context: 'You want to say no to a request while keeping the relationship intact.', message: 'I probably cannot take this on right now because I am worried I would not be able to do it well enough.' },
      { label: 'Negotiate professionally', context: 'You need to clarify work terms without sounding too rigid.', message: 'If the scope increases, I would like to adjust the timing and conditions so they match the added work.' },
      { label: 'Give constructive feedback', context: 'You need to give honest feedback without discouraging the other person.', message: 'The main idea is good. I think there are a few points we can adjust so it is easier for people to understand.' },
    ],
    emptyStateTitle: 'Not sure where to start?',
    emptyStateText: 'Try one of these examples, then adjust it to your situation.',
    emptyStateScenarios: ['Ask to move a deadline', 'Explain a problem', 'Ask for feedback', 'Say no politely'],
  },
}

const localizedOptionLabels = {
  th: {
    generation: { 'Not sure': 'ไม่แน่ใจ' },
    hierarchy: {
      Management: 'ผู้บริหาร',
      Peer: 'ระดับเดียวกัน',
      'Team Member': 'ทีมที่เราดูแล',
      'Client / External partner': 'ลูกค้า / คู่ค้าภายนอก',
      'Family / Friend': 'ครอบครัว / เพื่อน',
      'Not sure': 'ไม่แน่ใจ',
    },
    perspective: {
      Expert: 'ผู้เชี่ยวชาญ',
      Management: 'ผู้บริหาร',
      Commercial: 'ฝ่ายขาย / ธุรกิจ',
      Operation: 'ฝ่ายปฏิบัติการ',
      General: 'ทั่วไป',
      'Not sure': 'ไม่แน่ใจ',
    },
    communicationStyle: {
      'Not sure': 'ไม่แน่ใจ',
      Direct: 'ตรงไปตรงมา',
      'Diplomatic / Compromising': 'ประนีประนอม',
      Decisive: 'เด็ดขาด',
      'Strong-minded': 'ยึดความคิดตัวเอง',
      'Dislikes being challenged': 'ไม่ชอบถูกโต้แย้ง',
      'Detail-oriented / Cautious': 'ละเอียด / ระมัดระวัง',
      'Informal / Easygoing': 'เป็นกันเอง',
    },
    currentMood: {
      normal: 'ปกติ',
      disengaged: 'เฉยชา / ไม่สนใจ',
      upset: 'กำลังเดือด / ไม่พอใจ',
      wants_details: 'ต้องการรายละเอียด',
    },
  },
  en: {
    hierarchy: {
      Management: 'Executive / Senior',
      Peer: 'Peer',
      'Team Member': 'Team I manage',
      'Client / External partner': 'Client / External partner',
      'Family / Friend': 'Family / Friend',
      'Not sure': 'Not sure',
    },
    currentMood: {
      normal: 'Normal',
      disengaged: 'Disengaged / Not interested',
      upset: 'Angry / Upset',
      wants_details: 'Wants details',
    },
  },
}

const initialProfile = {
  generation: 'Gen Y',
  hierarchy: 'Peer',
  perspective: 'Expert',
  communicationFormat: 'Message',
}

const initialRecipient = {
  generation: 'Gen X',
  hierarchy: 'Management',
  perspective: 'Management',
  communicationStyles: ['Not sure'],
  currentMood: 'normal',
}

const getEffectiveCommunicationStyles = (styles = []) => styles.filter((style) => style && style !== 'Not sure')

const createPresetId = () => `person-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`

const normalizePresetName = (name) => name.trim().toLocaleLowerCase()

const readSavedPeople = () => {
  try {
    const parsed = JSON.parse(window.localStorage.getItem(savedPeopleStorageKey) || '[]')
    return Array.isArray(parsed) ? parsed.filter((preset) => preset?.id && preset?.name) : []
  } catch {
    return []
  }
}

const writeSavedPeople = (presets) => {
  window.localStorage.setItem(savedPeopleStorageKey, JSON.stringify(presets))
}

const getSavableRecipientProfile = (recipient) => ({
  generation: recipient.generation,
  hierarchy: recipient.hierarchy,
  perspective: recipient.perspective,
  communicationStyles: recipient.communicationStyles?.length ? recipient.communicationStyles : ['Not sure'],
})

const restoreSavedRecipientProfile = (preset) => ({
  ...initialRecipient,
  generation: preset.generation || initialRecipient.generation,
  hierarchy: preset.hierarchy || initialRecipient.hierarchy,
  perspective: preset.perspective || initialRecipient.perspective,
  communicationStyles: preset.communicationStyles?.length ? preset.communicationStyles : ['Not sure'],
  currentMood: 'normal',
})

const summarizeCommunicationStyles = (language, styles = []) => {
  const effectiveStyles = getEffectiveCommunicationStyles(styles)
  const displayStyles = effectiveStyles.length ? effectiveStyles : ['Not sure']
  return displayStyles.map((style) => displayOption(language, 'communicationStyle', style)).join(language === 'th' ? ' / ' : ' / ')
}

const extractKeyFacts = (text) => {
  const matches = text.match(/(?:USD|THB|฿)?\s?\d[\d,]*(?:\.\d+)?(?:\s?(?:บาท|THB|USD))?/gi) || []
  return [...new Set(matches.map((match) => match.trim()).filter(Boolean))].slice(0, 4)
}

const formatFileSize = (bytes) => {
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

const getFileExtension = (fileName) => {
  const match = fileName.toLowerCase().match(/\.[^.]+$/)
  return match ? match[0] : ''
}

const displayOption = (language, group, value) => localizedOptionLabels[language]?.[group]?.[value] || value

function ProfileSelect({ label, value, options, optionGroup, language, onChange }) {
  return <label>
    <span>{label}</span>
    <select value={value} onChange={(event) => onChange(event.target.value)}>
      {options.map((option) => <option key={option} value={option}>{displayOption(language, optionGroup, option)}</option>)}
    </select>
  </label>
}

function SavedPersonControl({ labels, savedPeople, selectedPresetId, personName, onSelect, onNameChange, onSave, onDelete }) {
  const canSave = personName.trim().length > 0
  const hasSavedPeople = savedPeople.length > 0

  return <div className="saved-person-control">
    <span>{labels.personName}</span>
    {hasSavedPeople ? <select value={selectedPresetId || ''} onChange={(event) => onSelect(event.target.value)}>
      <option value="">{labels.savedPersonPlaceholder}</option>
      {savedPeople.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
    </select> : null}
    <input value={personName} onChange={(event) => onNameChange(event.target.value)} placeholder={labels.personNamePlaceholder} aria-label={labels.personName} />
    <div className="saved-person-actions">
      <button type="button" onClick={onSave} disabled={!canSave}>{selectedPresetId ? labels.savePerson : labels.addPerson}</button>
      {selectedPresetId ? <button type="button" onClick={onDelete}>{labels.deletePerson}</button> : null}
    </div>
  </div>
}

function CommunicationStyleSelect({ label, language, selectedStyles = ['Not sure'], onChange }) {
  const selected = selectedStyles.length ? selectedStyles : ['Not sure']
  const effectiveCount = getEffectiveCommunicationStyles(selected).length
  const toggle = (option) => {
    if (option === 'Not sure') {
      onChange(['Not sure'])
      return
    }

    const withoutNeutral = selected.filter((style) => style !== 'Not sure')
    const exists = withoutNeutral.includes(option)
    if (exists) {
      const next = withoutNeutral.filter((style) => style !== option)
      onChange(next.length ? next : ['Not sure'])
      return
    }
    if (withoutNeutral.length >= 3) return
    onChange([...withoutNeutral, option])
  }

  return <div className="communication-style-field">
    <span>{label}</span>
    <details className="communication-style-multiselect">
      <summary>{summarizeCommunicationStyles(language, selected)}</summary>
      <div className="communication-style-options">
        {profileOptions.communicationStyle.map((option) => {
          const isChecked = selected.includes(option) || (option === 'Not sure' && !effectiveCount)
          const isDisabled = option !== 'Not sure' && !isChecked && effectiveCount >= 3
          return <label key={option}>
            <input type="checkbox" checked={isChecked} disabled={isDisabled} onChange={() => toggle(option)} />
            <span>{displayOption(language, 'communicationStyle', option)}</span>
          </label>
        })}
      </div>
    </details>
  </div>
}

function CommunicationProfile({ title, helper, labels, language, profile, onChange, includeCommunicationFormat = false, includeCommunicationStyle = false, layoutRole = '', savedPersonProps = null }) {
  const update = (key, value) => onChange({ ...profile, [key]: value })
  return <div className={`communication-profile${layoutRole ? ` communication-profile-${layoutRole}` : ''}`}>
    <div className="communication-profile-heading">
      <p>{title}</p>
      {helper ? <span>{helper}</span> : null}
    </div>
    {savedPersonProps ? <SavedPersonControl labels={labels} {...savedPersonProps} /> : null}
    <ProfileSelect label={labels.generation} value={profile.generation} options={profileOptions.generation} optionGroup="generation" language={language} onChange={(value) => update('generation', value)} />
    <ProfileSelect label={labels.hierarchy} value={profile.hierarchy} options={profileOptions.hierarchy} optionGroup="hierarchy" language={language} onChange={(value) => update('hierarchy', value)} />
    {includeCommunicationStyle ? <CommunicationStyleSelect label={labels.communicationStyle} language={language} selectedStyles={profile.communicationStyles} onChange={(value) => update('communicationStyles', value)} /> : null}
    {includeCommunicationStyle ? <ProfileSelect label={labels.currentMood} value={profile.currentMood || 'normal'} options={profileOptions.currentMood} optionGroup="currentMood" language={language} onChange={(value) => update('currentMood', value)} /> : null}
    <details className="communication-profile-more">
      <summary>{labels.moreDetails}</summary>
      <div>
        <ProfileSelect label={labels.perspective} value={profile.perspective} options={profileOptions.perspective} optionGroup="perspective" language={language} onChange={(value) => update('perspective', value)} />
        {includeCommunicationFormat ? <ProfileSelect label={labels.communicationFormat} value={profile.communicationFormat || 'Message'} options={profileOptions.communicationFormat} optionGroup="communicationFormat" language={language} onChange={(value) => update('communicationFormat', value)} /> : null}
      </div>
    </details>
  </div>
}

function ContextInput({ labels, value, attachments, attachmentErrors, onChange, onAttach, onRemoveAttachment }) {
  const fileInputRef = useRef(null)

  return <div className="communication-field">
    <div>
      <label htmlFor="communication-context">{labels.contextLabel}</label>
      <p>{labels.contextHelper}</p>
    </div>
    <textarea id="communication-context" value={value} onChange={(event) => onChange(event.target.value)} placeholder={labels.contextPlaceholder} rows={4} />
    <div className="communication-attachments">
      <input
        ref={fileInputRef}
        className="sr-only"
        id="communication-attachments"
        type="file"
        multiple
        accept={productConfig.acceptedFileTypes.join(',')}
        onChange={(event) => {
          onAttach(event.target.files)
          event.target.value = ''
        }}
      />
      <div className="attachment-actions">
        <button type="button" onClick={() => fileInputRef.current?.click()}>{labels.attachFiles}</button>
        <span>{labels.attachHelper}</span>
      </div>
      {attachments.length ? <ul className="attachment-list">
        {attachments.map((file) => <li key={file.id}>
          <span>{file.name}</span>
          <small>{formatFileSize(file.size)}</small>
          <button type="button" onClick={() => onRemoveAttachment(file.id)}>{labels.removeFile}</button>
        </li>)}
      </ul> : null}
      {attachmentErrors.length ? <ul className="attachment-errors" aria-live="polite">
        {attachmentErrors.map((error) => <li key={error}>{error}</li>)}
      </ul> : null}
      {labels.attachmentPrototypeNote ? <p className="attachment-prototype-note">{labels.attachmentPrototypeNote}</p> : null}
    </div>
  </div>
}

function MessageInput({ labels, value, onChange, children }) {
  return <div className="communication-field">
    <label htmlFor="communication-message">{labels.messageLabel}</label>
    <textarea id="communication-message" value={value} onChange={(event) => onChange(event.target.value)} placeholder={labels.messagePlaceholder} rows={4} />
    {children}
  </div>
}

function QuickStartPrompts({ labels, onSelect }) {
  return <section className="communication-quick-start" aria-label={labels.quickStartTitle}>
    <p>{labels.quickStartTitle}</p>
    <div>
      {labels.quickStartScenarios.map((scenario) => <button key={scenario.label} type="button" onClick={() => onSelect(scenario)}>{scenario.label}</button>)}
    </div>
  </section>
}

function EmptyResultState({ labels, onSelect }) {
  return <div className="interpretation-empty-state">
    <p>{labels.emptyStateTitle}</p>
    <span>{labels.emptyStateText}</span>
    <div>
      {labels.emptyStateScenarios.map((label) => {
        const scenario = labels.quickStartScenarios.find((item) => item.label.includes(label) || label.includes(item.label)) || labels.quickStartScenarios[0]
        return <button key={label} type="button" onClick={() => onSelect(scenario)}>{label}</button>
      })}
    </div>
  </div>
}

function buildMockInterpretation({ language, context, message, sender, recipient, tone, version }) {
  const labels = copy[language]
  if (!context.trim()) return { context: '', wording: labels.emptyContext }
  if (!message.trim()) return { context: '', wording: labels.emptyMessage }
  const communicationFormat = sender.communicationFormat || 'Message'
  const keyFacts = extractKeyFacts(`${context} ${message}`)
  const overview = buildSituationOverview({ language, sender, recipient, tone, communicationFormat })
  const currentMood = recipient.currentMood || 'normal'

  if (language === 'th') {
    const defaultTonePrefix = {
      softer: 'ขออนุญาตอัปเดตแบบตรงไปตรงมานะครับ',
      direct: 'ขอแจ้งสถานะงานให้ชัดเจนครับ',
      shorter: 'ขอสรุปสั้น ๆ ครับ',
      professional: 'เรียนแจ้งสถานะงานปัจจุบันครับ',
      neutral: 'ขออัปเดตสถานะงานครับ',
    }[tone]
    const moodPrefix = {
      normal: defaultTonePrefix,
      disengaged: 'ขอสรุปเฉพาะประเด็นสำคัญนะครับ',
      upset: 'ผมเข้าใจครับว่าเรื่องนี้ทำให้เสียเวลาและไม่สบายใจ',
      wants_details: 'ขอแจกแจงข้อมูลให้ชัดเป็นข้อ ๆ ครับ',
    }[currentMood] || defaultTonePrefix
    const defaultClosing = version % 2 === 0
      ? 'ถ้าต้องการ ผมสามารถส่งฉบับที่ทำได้ก่อน และตามส่วนที่เหลือให้ทันทีเมื่อข้อมูลครบครับ'
      : 'ผมขอเสนอให้ส่งสิ่งที่พร้อมก่อน พร้อมระบุส่วนที่ยังรอข้อมูล เพื่อไม่ให้เกิดความเข้าใจผิดครับ'
    const moodClosing = {
      normal: defaultClosing,
      disengaged: 'ประเด็นหลักคือผมอยากกันความคาดหวังให้ตรงกัน และจะอัปเดตต่อทันทีเมื่อข้อมูลครบครับ',
      upset: 'เดี๋ยวผมขอเช็กให้ชัดก่อนว่าเกิดตรงไหน แล้วจะสรุปทางแก้ที่ทำได้ให้ครับ',
      wants_details: 'ผมจะแยกส่วนที่พร้อมแล้ว สิ่งที่ยังรอข้อมูล และเวลาที่อัปเดตครั้งถัดไปให้ชัดเจนครับ',
    }[currentMood] || defaultClosing
    const recipientStyle = summarizeCommunicationStyles(language, recipient.communicationStyles)
    const attribution = `(ปรับจาก ${displayOption(language, 'generation', sender.generation)} / ${displayOption(language, 'perspective', sender.perspective)} → ${displayOption(language, 'generation', recipient.generation)} / ${displayOption(language, 'hierarchy', recipient.hierarchy)} · รูปแบบ: ${communicationFormat} · สไตล์การคุย: ${recipientStyle} · อารมณ์ตอนนี้: ${displayOption(language, 'currentMood', currentMood)})`
    const factLine = keyFacts.length ? `\n\nข้อมูลสำคัญที่ต้องไม่หล่น: ${keyFacts.join(' / ')}` : ''

    if (communicationFormat === 'Email') {
      return { context: overview, wording: `${currentMood === 'upset' ? 'เรียนแจ้งเรื่องที่เกิดขึ้นครับ' : 'เรียนแจ้งสถานะงานครับ'}\n\n${moodPrefix}\n\nจากบริบทตอนนี้ ข้อมูลบางส่วนที่จำเป็นยังไม่ครบ จึงอาจมีความเสี่ยงหากยืนยันว่าจะส่งงานทั้งหมดภายในวันนี้แบบแน่นอน${factLine}\n\n${moodClosing}\n\nขอบคุณครับ\n\n${attribution}` }
    }

    if (communicationFormat === 'Conversation') {
      return { context: overview, wording: `${moodPrefix}\n\nตอนนี้ข้อมูลบางส่วนยังไม่ครบ ผมเลยยังไม่อยากรับปากว่าจะส่งทั้งหมดภายในวันนี้ เพราะกลัวว่าจะทำให้เข้าใจผิดกันทีหลัง${factLine}\n\n${moodClosing}\n\n${attribution}` }
    }

    return { context: overview, wording: `${moodPrefix}\n\nข้อมูลตอนนี้ยังไม่ครบครับ เลยยังไม่อยากรับปากว่าจะส่งงานทั้งหมดภายในวันนี้แบบแน่นอน${factLine}\n\n${moodClosing}\n\n${attribution}` }
  }

  const defaultTonePrefix = {
    softer: 'Just to keep expectations clear,',
    direct: 'Here is the current status:',
    shorter: 'Quick update:',
    professional: 'I wanted to share the current status clearly.',
    neutral: 'I wanted to update you on the current situation.',
  }[tone]
  const moodPrefix = {
    normal: defaultTonePrefix,
    disengaged: 'Quickly, the main point is:',
    upset: 'I understand this situation has been frustrating.',
    wants_details: 'Let me break this down clearly.',
  }[currentMood] || defaultTonePrefix
  const defaultClosing = version % 2 === 0
    ? 'I can send the completed part first, then follow up as soon as the remaining information comes in.'
    : 'My suggestion is to share what is ready now, while clearly marking the parts that still depend on the missing information.'
  const moodClosing = {
    normal: defaultClosing,
    disengaged: 'The key point is to keep expectations clear, and I’ll follow up as soon as the missing information is available.',
    upset: 'I’ll check exactly where the issue happened and come back with the clearest next step I can offer.',
    wants_details: 'I’ll separate what is ready, what is still pending, and when I can give the next update.',
  }[currentMood] || defaultClosing
  const recipientStyle = summarizeCommunicationStyles(language, recipient.communicationStyles)
  const attribution = `(Adapted from ${sender.generation} / ${sender.perspective} → ${recipient.generation} / ${recipient.hierarchy} · Format: ${communicationFormat} · Communication style: ${recipientStyle} · Current mood: ${displayOption(language, 'currentMood', currentMood)})`
  const factLine = keyFacts.length ? `\n\nKey facts to preserve: ${keyFacts.join(' / ')}` : ''

  if (communicationFormat === 'Email') {
    return { context: overview, wording: `${currentMood === 'upset' ? 'Dear team,' : 'Dear team,'}\n\n${moodPrefix}\n\nBased on the current context, some required information is still incomplete, so I do not want to overpromise that the full work can be delivered today.${factLine}\n\n${moodClosing}\n\nThank you,\n\n${attribution}` }
  }

  if (communicationFormat === 'Conversation') {
    return { context: overview, wording: `${moodPrefix}\n\nSome of the information we need still is not complete, so I do not want to promise the full delivery today and create the wrong expectation.${factLine}\n\n${moodClosing}\n\n${attribution}` }
  }

  return { context: overview, wording: `${moodPrefix}\n\nSome information is still missing, so I do not want to promise the full work today too early.${factLine}\n\n${moodClosing}\n\n${attribution}` }
}

function buildSituationOverview({ language, sender, recipient, tone, communicationFormat }) {
  const recipientStyles = getEffectiveCommunicationStyles(recipient.communicationStyles)
  const hasStyle = (style) => recipientStyles.includes(style)
  const currentMood = recipient.currentMood || 'normal'
  const isSenior = recipient.hierarchy === 'Management'
  const wantsDetails = currentMood === 'wants_details' || hasStyle('Detail-oriented / Cautious')
  const disengaged = currentMood === 'disengaged' || hasStyle('Informal / Easygoing')
  const upsetOrStrong = currentMood === 'upset' || hasStyle('Strong-minded') || hasStyle('Dislikes being challenged') || tone === 'softer'
  const direct = hasStyle('Direct') || tone === 'direct'

  if (language === 'th') {
    const audience = isSenior ? 'อีกฝ่ายน่าจะให้ความสำคัญกับความชัดเจนและความรับผิดชอบ' : 'อีกฝ่ายน่าจะต้องการเห็นเจตนาและทางไปต่อที่ชัดเจน'
    if (wantsDetails) return `จากข้อมูลที่ให้มา ${audience} และอาจต้องการรายละเอียดมากพอที่จะมั่นใจได้ โดยไม่ควรยืดยาวจนหลุดประเด็น`
    if (upsetOrStrong) return `จากข้อมูลที่ให้มา อีกฝ่ายอาจกำลังรู้สึกหนักกับสถานการณ์นี้ จึงน่าจะเหมาะกับถ้อยคำที่รับรู้ปัญหาก่อน แล้วค่อยพาไปสู่ทางแก้`
    if (disengaged) return `จากข้อมูลที่ให้มา อีกฝ่ายอาจไม่ได้อยากอ่านอะไรที่เป็นทางการมากเกินไป คำตอบควรสั้น เข้าใจง่าย และชัดว่าต้องทำอะไรต่อ`
    if (direct) return `จากข้อมูลที่ให้มา ${audience} จึงน่าจะเหมาะกับข้อความที่ตรง ประหยัดเวลา และไม่ทิ้งความรู้สึกของคนอ่านไว้ข้างหลัง`
    return `จากข้อมูลที่ให้มา สถานการณ์นี้น่าจะต้องรักษาทั้งความหมายเดิมและน้ำเสียงให้ไปต่อได้ โดยปรับให้เหมาะกับรูปแบบ${communicationFormat}`
  }

  const audience = isSenior ? 'the other person may care most about clarity and ownership' : 'the other person may need a clear intention and next step'
  if (wantsDetails) return `Based on the information provided, ${audience}, and may need enough detail to feel confident without turning the message into a long explanation.`
  if (upsetOrStrong) return 'Based on the information provided, the other person may be carrying some frustration or pressure, so it may help to acknowledge the situation before moving toward a practical next step.'
  if (disengaged) return 'Based on the information provided, the other person may not want something overly formal, so the wording should stay simple, clear, and easy to act on.'
  if (direct) return `Based on the information provided, ${audience}, so a direct message that still leaves room for the relationship may work best.`
  return `Based on the information provided, the wording should preserve your original intent while adjusting the delivery for a ${communicationFormat.toLowerCase()}.`
}

function InterpretationResult({ labels, result, onTryAgain, onAdjust, language }) {
  const [copied, setCopied] = useState(false)
  if (!result) return null
  const wording = typeof result === 'string' ? result : result.wording
  const analysis = typeof result === 'string' ? '' : result.context
  const copyWording = async () => {
    if (!wording) return
    await navigator.clipboard?.writeText(wording)
    setCopied(true)
    window.setTimeout(() => setCopied(false), 1400)
  }
  return <div className="interpretation-result" aria-live="polite">
    {analysis ? <section className="interpretation-analysis">
      <p className="communication-result-label">{labels.resultAnalysisLabel}</p>
      <p>{analysis}</p>
    </section> : null}
    <section className="interpretation-wording">
      <div className="interpretation-wording-header">
        <p className="communication-result-label">{labels.resultWordingLabel}</p>
        <button type="button" onClick={copyWording}>{copied ? labels.copiedWording : labels.copyWording}</button>
      </div>
      <div className="interpretation-output">{wording}</div>
    </section>
    <div className="interpretation-adjustments" aria-label={language === 'th' ? 'ปรับสำนวน' : 'Adjust wording'}>
      <button type="button" onClick={onTryAgain}>{labels.tryAgain}</button>
      {labels.adjustments.map(([key, label]) => <button key={key} type="button" onClick={() => onAdjust(key)}>{label}</button>)}
    </div>
    <p className="interpretation-helper">{labels.freeAdjustments}</p>
    <div className="interpretation-team-link">
      <span>{labels.askPrompt}</span>
      <a href="/about-us">{labels.askTeam}</a>
    </div>
  </div>
}

export function CommunicationInterpreterSection({ language = 'en' }) {
  const labels = copy[language] || copy.en
  const [helpOpen, setHelpOpen] = useState(false)
  const [context, setContext] = useState('')
  const [message, setMessage] = useState('')
  const [sender, setSender] = useState(initialProfile)
  const [recipient, setRecipient] = useState(initialRecipient)
  const [tone, setTone] = useState('neutral')
  const [version, setVersion] = useState(1)
  const [hasInterpreted, setHasInterpreted] = useState(false)
  const [attachments, setAttachments] = useState([])
  const [attachmentErrors, setAttachmentErrors] = useState([])
  const [savedPeople, setSavedPeople] = useState([])
  const [selectedPresetId, setSelectedPresetId] = useState('')
  const [personName, setPersonName] = useState('')

  useEffect(() => {
    setSavedPeople(readSavedPeople())
  }, [])

  const result = useMemo(() => {
    if (!hasInterpreted) return ''
    return buildMockInterpretation({ language, context, message, sender, recipient, tone, version })
  }, [context, hasInterpreted, language, message, recipient, sender, tone, version])

  useEffect(() => {
    if (!helpOpen) return undefined
    const closeOnEscape = (event) => {
      if (event.key === 'Escape') setHelpOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [helpOpen])

  const interpret = (event) => {
    event.preventDefault()
    setTone('neutral')
    setVersion(1)
    setHasInterpreted(true)
  }

  const tryAgain = () => {
    setVersion((current) => current + 1)
    setHasInterpreted(true)
  }

  const adjust = (nextTone) => {
    setTone(nextTone)
    setVersion((current) => current + 1)
    setHasInterpreted(true)
  }

  const attachFiles = (fileList) => {
    const nextErrors = []
    const nextFiles = Array.from(fileList || []).reduce((accepted, file) => {
      const extension = getFileExtension(file.name)
      if (!productConfig.acceptedFileTypes.includes(extension)) {
        nextErrors.push(labels.fileUnsupported(file.name))
        return accepted
      }
      if (file.size > productConfig.maxFileSizeBytes) {
        nextErrors.push(labels.fileTooLarge(file.name))
        return accepted
      }
      accepted.push({
        id: `${file.name}-${file.size}-${file.lastModified}`,
        name: file.name,
        size: file.size,
        type: file.type,
      })
      return accepted
    }, [])

    setAttachments((current) => {
      const existingIds = new Set(current.map((file) => file.id))
      return [...current, ...nextFiles.filter((file) => !existingIds.has(file.id))]
    })
    setAttachmentErrors(nextErrors)
  }

  const removeAttachment = (id) => {
    setAttachments((current) => current.filter((file) => file.id !== id))
    setAttachmentErrors([])
  }

  const selectSavedPerson = (presetId) => {
    setSelectedPresetId(presetId)
    const preset = savedPeople.find((person) => person.id === presetId)
    if (!preset) return
    setPersonName(preset.name)
    setRecipient(restoreSavedRecipientProfile(preset))
  }

  const savePerson = () => {
    const name = personName.trim()
    if (!name) return
    const profile = getSavableRecipientProfile(recipient)
    const normalizedName = normalizePresetName(name)
    const existing = savedPeople.find((person) => person.id === selectedPresetId)
      || savedPeople.find((person) => normalizePresetName(person.name) === normalizedName)
    const nextPreset = {
      id: existing?.id || createPresetId(),
      name,
      ...profile,
    }
    const nextPeople = existing
      ? savedPeople.map((person) => person.id === existing.id ? nextPreset : person)
      : [...savedPeople, nextPreset]
    setSavedPeople(nextPeople)
    writeSavedPeople(nextPeople)
    setSelectedPresetId(nextPreset.id)
    setPersonName(nextPreset.name)
  }

  const deletePerson = () => {
    if (!selectedPresetId) return
    const nextPeople = savedPeople.filter((person) => person.id !== selectedPresetId)
    setSavedPeople(nextPeople)
    writeSavedPeople(nextPeople)
    setSelectedPresetId('')
    setPersonName('')
    setRecipient((current) => ({ ...current, currentMood: 'normal' }))
  }

  const applyScenario = (scenario) => {
    if (!scenario) return
    setContext((current) => current.trim() ? current : scenario.context)
    setMessage(scenario.message)
    setHasInterpreted(false)
  }

  return <section className="communication-interpreter-section" aria-labelledby="communication-interpreter-title">
    <header className="communication-tool-header">
      <div>
        <h1 id="communication-interpreter-title">{labels.kicker}</h1>
        <p>{labels.subtitle}</p>
      </div>
      <div className="communication-hero-note" aria-hidden="false">
        <p>{labels.heroNote}</p>
        <span />
      </div>
      <button type="button" onClick={() => setHelpOpen(true)}>{labels.help}</button>
    </header>
    <QuickStartPrompts labels={labels} onSelect={applyScenario} />
    <form className="communication-demo" onSubmit={interpret}>
      <div className="communication-workspace">
        <CommunicationProfile title={labels.youAre} helper={labels.youAreHelper} labels={labels} language={language} profile={sender} onChange={setSender} includeCommunicationFormat layoutRole="sender" />
        <MessageInput labels={labels} value={message} onChange={setMessage}>
          <details className="communication-context-disclosure">
            <summary>{labels.contextLabel}</summary>
            <ContextInput
              labels={labels}
              value={context}
              attachments={attachments}
              attachmentErrors={attachmentErrors}
              onChange={setContext}
              onAttach={attachFiles}
              onRemoveAttachment={removeAttachment}
            />
          </details>
        </MessageInput>
        <CommunicationProfile
          title={labels.talkTo}
          helper={labels.talkToHelper}
          labels={labels}
          language={language}
          profile={recipient}
          onChange={setRecipient}
          includeCommunicationStyle
          layoutRole="recipient"
          savedPersonProps={{
            savedPeople,
            selectedPresetId,
            personName,
            onSelect: selectSavedPerson,
            onNameChange: (name) => {
              setPersonName(name)
              if (selectedPresetId && normalizePresetName(name) !== normalizePresetName(savedPeople.find((person) => person.id === selectedPresetId)?.name || '')) {
                setSelectedPresetId('')
              }
            },
            onSave: savePerson,
            onDelete: deletePerson,
          }}
        />
        <div className="communication-action-row">
          <button className="store-button communication-primary-action" type="submit">{labels.action} <span aria-hidden="true">↗</span></button>
          <span className="communication-trial-badge">{labels.trial(productConfig.freeTrialCount)}</span>
        </div>
        {result ? <InterpretationResult labels={labels} result={result} onTryAgain={tryAgain} onAdjust={adjust} language={language} /> : <EmptyResultState labels={labels} onSelect={applyScenario} />}
      </div>
    </form>
    {helpOpen && <div className="interpreter-help-backdrop" role="presentation" onClick={() => setHelpOpen(false)}>
      <div className="interpreter-help-dialog" role="dialog" aria-modal="true" aria-labelledby="interpreter-help-title" onClick={(event) => event.stopPropagation()}>
        <div className="interpreter-help-dialog-header">
          <h2 id="interpreter-help-title">{labels.helpTitle}</h2>
          <button type="button" aria-label={language === 'th' ? 'ปิด Help' : 'Close Help'} onClick={() => setHelpOpen(false)}>×</button>
        </div>
        <div className="interpreter-help-body">
          {labels.helpBody.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          <p className="interpreter-help-note">{labels.helpNote}</p>
        </div>
      </div>
    </div>}
  </section>
}
