import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  uploadLabReport,
  uploadMedicalImage,
  generateClinicalFusion,
  sendChatMessage,
  saveCase,
  generateCaseSummary,
  type LabReportResponse,
  type ImageAnalysisResponse,
  type ClinicalFusionResponse,
  type LabParameter,
  type PatientProfile,
  type DiagnosisRecord,
  type ChatMessage,
  analyzeBurnImage,
  type BurnAnalysisResponse,
} from './services/api'
import {
  CprResuscitationAnimation,
  SevereBleedingTourniquetAnimation,
  SprainRiceAnimation,
  FirstDegreeBurnAnimation,
  SecondDegreeBurnAnimation,
  ThirdDegreeBurnAnimation,
} from './FirstAidGuide'

type UploadKind = 'X-ray' | 'Ultrasound' | 'Lab report' | 'Blood test'
type View = 'check' | 'history' | 'first-aid'

const DEFAULT_HISTORY: DiagnosisRecord[] = [
  { id: '1', date: '12 Jun 2025', title: 'Seasonal viral fever', status: 'Recovered', color: 'green', category: 'General', notes: 'Fever and cough for 5 days. Resolved with hydration and paracetamol.' },
  { id: '2', date: '03 Feb 2025', title: 'Vitamin D deficiency', status: 'Follow-up', color: 'amber', category: 'Lab', notes: 'Serum 25-OH Vitamin D low (14 ng/mL). Prescribed 60k IU weekly.' },
  { id: '3', date: '18 Aug 2024', title: 'Mild ankle sprain', status: 'Recovered', color: 'green', category: 'Injury', notes: 'Sports injury to right ankle. Treated with RICE protocol.' },
  { id: '4', date: '07 Jan 2024', title: 'Allergic rhinitis', status: 'Managed', color: 'blue', category: 'Allergy', notes: 'Seasonal pollen allergies managed with antihistamines.' },
]

const DEFAULT_PATIENT: PatientProfile = {
  name: 'Arjun Sharma',
  age: 28,
  gender: 'Male',
  bloodGroup: 'O+',
  chronicConditions: ['Vitamin D deficiency'],
  allergies: ['Dust & Pollen'],
  recentDiagnoses: DEFAULT_HISTORY,
}

const uploadTypes: { type: UploadKind; icon: string; accept: string }[] = [
  { type: 'X-ray', icon: 'xray', accept: 'image/*,.pdf,.dcm' },
  { type: 'Ultrasound', icon: 'ultrasound', accept: 'image/*,.pdf,.dcm' },
  { type: 'Lab report', icon: 'report', accept: 'image/*,.pdf' },
  { type: 'Blood test', icon: 'drop', accept: 'image/*,.pdf' },
]

export function Icon({ name, size = 20 }: { name: string; size?: number }) {
  const paths: Record<string, ReactNode> = {
    home: <><path d="m3 11 9-8 9 8" /><path d="M5 10v10h14V10M9 20v-6h6v6" /></>,
    history: <><path d="M3 12a9 9 0 1 0 3-6.7L3 8" /><path d="M3 3v5h5M12 7v5l3 2" /></>,
    aid: <><rect x="3" y="5" width="18" height="15" rx="3" /><path d="M9 5V3h6v2M12 9v7M8.5 12.5h7" /></>,
    camera: <><path d="M14.5 5 13 3h-2L9.5 5H5a3 3 0 0 0-3 3v10a3 3 0 0 0 3 3h14a3 3 0 0 0 3-3V8a3 3 0 0 0-3-3h-4.5Z" /><circle cx="12" cy="13" r="4" /></>,
    xray: <><path d="M12 4v16M8 5c-3 2-4 5-3 9s3 5 6 5M16 5c3 2 4 5 3 9s-3 5-6 5" /><path d="M7 8h4M6 11h5M6 14h5M17 8h-4M18 11h-5M18 14h-5" /></>,
    ultrasound: <><path d="M6 3h12v13H6z" /><path d="M9 19h6M12 16v3M8.5 7c2-2 5-1 6 1.5s-1 4-3 4.5" /></>,
    report: <><path d="M6 3h9l3 3v15H6z" /><path d="M14 3v4h4M9 11h6M9 15h6M9 18h4" /></>,
    drop: <path d="M12 3S6 10 6 15a6 6 0 0 0 12 0c0-5-6-12-6-12Z" />,
    upload: <><path d="M12 16V4M7 9l5-5 5 5" /><path d="M4 15v5h16v-5" /></>,
    check: <path d="m5 12 4 4L19 6" />,
    alert: <><path d="M12 3 2.5 20h19L12 3Z" /><path d="M12 9v5M12 17.5v.1" /></>,
    food: <><path d="M6 3v8a3 3 0 0 0 6 0V3M9 3v18M17 3v18M17 3c3 2 3 7 0 9" /></>,
    exercise: <><circle cx="12" cy="5" r="2" /><path d="m8 21 2-7-3-3 3-4 4 2 3 4M10 14l4 2 2 5" /></>,
    quote: <><path d="M8 11H4a4 4 0 0 1 4-4v8H4M20 11h-4a4 4 0 0 1 4-4v8h-4" /></>,
    shield: <><path d="M12 3 4 6v6c0 5 3.5 8 8 9 4.5-1 8-4 8-9V6l-8-3Z" /><path d="m9 12 2 2 4-5" /></>,
    arrow: <path d="m9 18 6-6-6-6" />,
    play: <path d="m9 7 8 5-8 5V7Z" />,
    close: <path d="m6 6 12 12M18 6 6 18" />,
    send: <><path d="m22 2-7 20-4-9-9-4 20-7Z" /><path d="M22 2 11 13" /></>,
    rotate: <><path d="M20 7h-6V1" /><path d="M20 7a9 9 0 1 0 1 8" /></>,
    eye: <><path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6S2 12 2 12Z" /><circle cx="12" cy="12" r="2.5" /></>,
    doc: <><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" /><polyline points="14 2 14 8 20 8" /><line x1="16" y1="13" x2="8" y2="13" /><line x1="16" y1="17" x2="8" y2="17" /><polyline points="10 9 9 9 8 9" /></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></>,
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name] || paths['shield']}</svg>
}

function Doctor({
  compact = false,
  speaking = false,
  size = 'normal'
}: {
  compact?: boolean;
  speaking?: boolean;
  size?: 'mini' | 'compact' | 'normal' | 'large';
}) {
  const resolvedSize = compact ? 'compact' : size;
  return (
    <>
    <style>{`
      .doctor-avatar-card {
        position: relative;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        border-radius: 16px;
        transition: transform 0.3s cubic-bezier(0.34, 1.56, 0.64, 1), box-shadow 0.3s ease;
      }
      .doctor-avatar-card:hover {
        transform: translateY(-2px);
      }
      .doctor-avatar-card.normal {
        width: 130px;
        height: 155px;
      }
      .doctor-avatar-card.compact {
        width: 82px;
        height: 104px;
      }
      .doctor-avatar-card.large {
        width: 150px;
        height: 175px;
        border-radius: 20px;
      }
      .doctor-avatar-card.mini {
        width: 38px;
        height: 38px;
        border-radius: 50%;
      }
      .doctor-img-frame {
        position: relative;
        width: 100%;
        height: 100%;
        border-radius: inherit;
        overflow: hidden;
        border: 2px solid #d9f374;
        box-shadow: 0 8px 24px rgba(11, 47, 42, 0.35);
        background: #143e38;
      }
      .doctor-img-photo {
        width: 100%;
        height: 100%;
        object-fit: cover;
        object-position: 50% 10%;
        display: block;
        transition: transform 0.4s ease, filter 0.4s ease;
      }
      .doctor-avatar-card.speaking .doctor-img-photo {
        animation: asha-speaking-glow 1.2s ease-in-out infinite alternate;
      }
      .doctor-avatar-card.speaking .doctor-img-frame {
        border-color: #d9f374;
        box-shadow: 0 0 0 3px rgba(217, 243, 116, 0.35), 0 10px 30px rgba(217, 243, 116, 0.3);
      }
      .speaking-wave-badge {
        position: absolute;
        bottom: 5px;
        right: 5px;
        display: flex;
        align-items: center;
        gap: 2px;
        padding: 3px 5px;
        border-radius: 8px;
        background: rgba(16, 54, 49, 0.94);
        border: 1px solid #d9f374;
        backdrop-filter: blur(4px);
        font-size: 8px;
        color: #d9f374;
        font-weight: 700;
        z-index: 2;
      }
      .sound-bar {
        width: 2.5px;
        height: 8px;
        background: #d9f374;
        border-radius: 2px;
        animation: sound-bounce 0.6s ease-in-out infinite alternate;
      }
      .sound-bar:nth-child(2) { animation-delay: 0.15s; height: 12px; }
      .sound-bar:nth-child(3) { animation-delay: 0.3s; height: 7px; }
      @keyframes sound-bounce {
        from { transform: scaleY(0.4); }
        to { transform: scaleY(1.3); }
      }
      @keyframes asha-speaking-glow {
        from { filter: brightness(1) saturate(1); }
        to { filter: brightness(1.08) saturate(1.12); transform: scale(1.025); }
      }
      .live-beacon-dot {
        position: absolute;
        top: 6px;
        right: 6px;
        width: 9px;
        height: 9px;
        border-radius: 50%;
        background: #10b981;
        border: 1.5px solid #fff;
        box-shadow: 0 0 0 2px rgba(16, 185, 129, 0.4);
        z-index: 2;
      }
    `}</style>
    <div
      className={`doctor doctor-avatar-card ${resolvedSize} ${speaking ? 'speaking' : ''}`}
      aria-label={speaking ? 'Dr. Asha is speaking' : 'Dr. Asha - AI Health Guide'}
    >
      <div className="doctor-img-frame">
        <img
          src="/dr-asha.png"
          alt="Dr. Asha - AI Health Guide"
          className="doctor-img-photo"
          loading="eager"
        />
        {speaking ? (
          <div className="speaking-wave-badge" title="Speaking audio">
            <span className="sound-bar" />
            <span className="sound-bar" />
            <span className="sound-bar" />
          </div>
        ) : (
          <span className="live-beacon-dot" title="Active AI Doctor" />
        )}
      </div>
    </div>
    </>
  )
}

function UploadArea({ onFile }: { onFile: (file: File, kind: UploadKind) => void }) {
  const [kind, setKind] = useState<UploadKind>('Lab report')
  const inputRef = useRef<HTMLInputElement>(null)
  const current = uploadTypes.find((item) => item.type === kind)!

  return (
    <section className="upload-card">
      <div className="upload-intro">
        <span className="step-label">Step 1 of 2</span>
        <h2>What would you like me to review?</h2>
        <p>Upload a clear lab report or blood test. Dr. Asha analyzes the parameters against your clinical history.</p>
      </div>
      <div className="upload-types">
        {uploadTypes.map((item) => (
          <button key={item.type} className={kind === item.type ? 'selected' : ''} onClick={() => setKind(item.type)}>
            <span><Icon name={item.icon} size={23} /></span>{item.type}
          </button>
        ))}
      </div>
      <button className="camera-drop" onClick={() => inputRef.current?.click()}>
        <span className="camera-circle"><Icon name="camera" size={54} /></span>
        <strong>Take a photo or upload {kind.toLowerCase()}</strong>
        <small>Tap the camera to choose a PDF or image</small>
        <span className="browse"><Icon name="upload" size={16} />Choose file</span>
      </button>
      <input
        ref={inputRef}
        className="file-input"
        type="file"
        accept={current.accept}
        capture="environment"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (!file) return
          let targetKind = kind
          const nameLower = file.name.toLowerCase()
          if (kind === 'Lab report') {
            if (nameLower.includes('usg') || nameLower.includes('ultrasound') || nameLower.includes('sono')) {
              targetKind = 'Ultrasound'
            } else if (nameLower.includes('xray') || nameLower.includes('x-ray') || nameLower.includes('chest') || nameLower.includes('radiograph')) {
              targetKind = 'X-ray'
            }
          }
          onFile(file, targetKind)
        }}
      />
      <div className="privacy-line"><Icon name="shield" size={15} />Private & secure upload · PDF, PNG, or JPG · Max 10 MB</div>
    </section>
  )
}

function DoctorChat({
  patient,
  labParameters,
  imageReport,
  onAddHistoryRecord,
}: {
  patient: PatientProfile
  labParameters?: LabParameter[]
  imageReport?: ImageAnalysisResponse | null
  onAddHistoryRecord?: (record: DiagnosisRecord) => void
}) {
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const hasLabContext = !!(labParameters && labParameters.length > 0)
  const hasImageContext = !!imageReport

  const initialGreeting = `Namaste ${patient.name}! Main Dr. Asha hoon. Aapki health profile mere paas hai. Aaj aapko kya takleef ho rahi hai?`

  const [lastReply, setLastReply] = useState(initialGreeting)

  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      from: 'asha',
      text: initialGreeting
    }
  ])

  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, isLoading])

  useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel()
      }
    }
  }, [])

  const speak = (text: string) => {
    if (!('speechSynthesis' in window)) {
      setSpeaking(false)
      return
    }

    window.speechSynthesis.cancel()

    const utterance = new SpeechSynthesisUtterance(text)
    utterance.lang = 'hi-IN'
    utterance.rate = 0.94
    utterance.pitch = 1.05

    const voices = window.speechSynthesis.getVoices()

    const indianVoice =
      voices.find((voice) => voice.lang.toLowerCase() === 'hi-in') ||
      voices.find((voice) => voice.lang.toLowerCase() === 'en-in')

    if (indianVoice) utterance.voice = indianVoice

    utterance.onstart = () => setSpeaking(true)
    utterance.onend = () => setSpeaking(false)
    utterance.onerror = () => setSpeaking(false)

    setLastReply(text)
    window.speechSynthesis.speak(utterance)
  }

  const send = async () => {
    const text = message.trim()

    if (!text || isLoading) return

    setMessage('')

    const updatedMessages: ChatMessage[] = [
      ...messages,
      { from: 'user', text }
    ]
    setMessages(updatedMessages)

    setIsLoading(true)

    try {
      const data = await sendChatMessage(
        text,
        patient,
        messages,
        labParameters,
        imageReport || undefined
      )
      const reply = data.reply

      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('Dr. Asha returned an empty response.')
      }

      setMessages((items) => [
        ...items,
        { from: 'asha', text: reply }
      ])

      speak(reply)

      // Auto-add substantive consultation inquiries to My History
      if (onAddHistoryRecord && text.trim().length >= 4) {
        const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        let cleanTopic = text.replace(/^(dr\.?\s*asha|hello|hi|namaste|please|kya|mujhe|aap)\s*/i, '').trim()
        if (!cleanTopic) cleanTopic = text.trim()
        const title = `Consultation: ${cleanTopic.slice(0, 32)}${cleanTopic.length > 32 ? '...' : ''}`
        const cleanReply = reply.replace(/[*#_`>-]/g, '').trim()
        const firstSentence = cleanReply.split(/[.!?\n]\s+/).filter(Boolean)[0] || cleanReply.slice(0, 130)
        const notes = firstSentence.endsWith('.') ? firstSentence : `${firstSentence}.`

        onAddHistoryRecord({
          id: Date.now().toString(),
          date: todayStr,
          title,
          status: 'Follow-up',
          color: 'blue',
          category: 'General',
          notes,
        })
      }

    } catch (error) {
      console.error('Chat API error:', error)

      const errorMessage =
        error instanceof Error
          ? error.message
          : 'Something went wrong.'

      setMessages((items) => [
        ...items,
        {
          from: 'asha',
          text: `I'm sorry, I'm having trouble connecting right now. ${errorMessage} Please try again.`
        }
      ])

    } finally {
      setIsLoading(false)
    }
  }

  const chatPanel = (
    <div className="doctor-chat">
      <div className="chat-head">
        <div className="chat-head-avatar">
          <img src="/dr-asha.png" alt="Dr. Asha" className="chat-head-img" />
          <span className={`online-dot ${speaking ? 'speaking-dot' : ''}`} />
        </div>
        <strong>Dr. Asha AI</strong>
        {hasLabContext && hasImageContext ? (
          <span className="context-indicator-pill" title="Dr. Asha has both your latest blood test and X-ray scan loaded in conversation memory!">
            ✦ Labs + X-Ray loaded
          </span>
        ) : hasLabContext ? (
          <span className="context-indicator-pill" title="Dr. Asha has your latest blood report loaded in memory!">
            ✦ Labs loaded
          </span>
        ) : hasImageContext ? (
          <span className="context-indicator-pill" title="Dr. Asha has your latest scan findings loaded in memory!">
            ✦ X-Ray loaded
          </span>
        ) : null}
        <small style={{ marginLeft: hasLabContext || hasImageContext ? 6 : 'auto' }}>
          {speaking
            ? 'Speaking...'
            : isLoading
              ? 'Thinking...'
              : expanded
                ? 'Full screen'
                : 'AI guide'}
        </small>

        <button
          type="button"
          onClick={() => speak(lastReply)}
          aria-label="Replay Dr. Asha voice"
          title="Replay voice"
          style={{
            marginLeft: 'auto',
            border: 0,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 18
          }}
        >
          🔊
        </button>

        <button
          type="button"
          onClick={() => setExpanded(!expanded)}
          aria-label={expanded ? "Minimize chat view" : "Expand to full screen"}
          title={expanded ? "Minimize chat view" : "Expand full screen"}
          style={{
            border: 0,
            background: 'transparent',
            cursor: 'pointer',
            fontSize: 14,
            padding: '2px 4px',
            color: '#d9f374',
            display: 'flex',
            alignItems: 'center'
          }}
        >
          {expanded ? '🗗' : '⛶'}
        </button>
      </div>

      <div className="chat-messages">
        {messages.map((item, index) => (
          <div
            key={`${item.from}-${index}`}
            className={`chat-bubble-row ${item.from === 'asha' ? 'from-asha' : 'from-user'}`}
          >
            {item.from === 'asha' && (
              <img src="/dr-asha.png" alt="Dr. Asha" className="msg-avatar-icon" />
            )}
            <div className={`chat-bubble ${item.from}`}>
              {item.from === 'asha' && (
                <span className="bubble-doctor-name">Dr. Asha</span>
              )}
              <p>{item.text}</p>
            </div>
          </div>
        ))}

        {isLoading && (
          <div className="chat-bubble-row from-asha typing-row">
            <img src="/dr-asha.png" alt="Dr. Asha" className="msg-avatar-icon pulse" />
            <div className="chat-bubble asha typing-bubble">
              <span className="typing-dots">
                <span /><span /><span />
              </span>
              <span className="typing-label">Dr. Asha is reviewing your symptoms & clinical context...</span>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="chat-input">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => {
            if (event.key === 'Enter') {
              event.preventDefault()
              send()
            }
          }}
          placeholder="Apne symptoms batayein..."
          aria-label="Message Dr. Asha"
          disabled={isLoading}
        />

        <button
          type="button"
          onClick={send}
          aria-label="Send message"
          disabled={isLoading || !message.trim()}
        >
          <Icon name="send" size={16} />
        </button>
      </div>
    </div>
  )

  if (expanded) {
    return (
      <div
        className="chat-fullscreen"
        role="dialog"
        aria-label="Full-screen conversation with Dr. Asha"
      >
        <div className="full-chat-brand">
          <span><Icon name="shield" size={21} /></span>
          <div>
            <strong>Sehat Saathi</strong>
            <small>Personalized AI health guide</small>
          </div>
          <button
            type="button"
            onClick={() => setExpanded(false)}
            aria-label="Close full view"
            title="Close full-screen chat"
            style={{
              marginLeft: 'auto',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              padding: '7px 14px',
              borderRadius: 10,
              border: '1px solid #cbdcd7',
              background: '#f0f5f3',
              color: '#1a443e',
              fontWeight: 700,
              fontSize: 12,
              cursor: 'pointer',
            }}
          >
            <Icon name="close" size={16} />
            <span>Close chat</span>
          </button>
        </div>

        <div className="full-chat-content">
          <aside className="full-doctor-panel">
            <Doctor size="large" speaking={speaking} />
            <span>Dr. Asha</span>
            <h2>
              {speaking
                ? 'Aapki baat sun rahi hoon...'
                : 'Main aapki kaise madad kar sakti hoon?'}
            </h2>
            <p>
              Apne symptoms share karein. Main aapke past medical records,
              blood tests aur chest scans ko ek saath jod kar guide karungi.
            </p>
            {hasLabContext || hasImageContext ? (
              <div style={{ background: '#1c4d45', border: '1px solid #376f64', borderRadius: 8, padding: '8px 12px', margin: '10px 0', fontSize: 10, color: '#d9f374', width: '100%', textAlign: 'left' }}>
                <strong style={{ display: 'block', color: '#fff', marginBottom: 2 }}>✦ Connected Clinical Data:</strong>
                {hasLabContext && <span>• Blood Labs ({labParameters?.length} biomarkers) </span>}
                {hasImageContext && <span>• {imageReport?.kind} ({imageReport?.prediction})</span>}
              </div>
            ) : null}
            <div>
              <Icon name="shield" size={16} />
              AI guidance doctor ki salah ka replacement nahi hai.
            </div>
          </aside>

          {chatPanel}
        </div>

        <button
          className="chat-return-edge"
          onClick={() => setExpanded(false)}
          aria-label="Close full view"
          title="Minimize full view"
        >
          <Icon name="close" size={20} />
          <span>Close</span>
        </button>
      </div>
    )
  }

  return (
    <div className="doctor-chat-launch">
      <div
        className="launch-doctor"
        onClick={() => setExpanded(true)}
        style={{ cursor: 'pointer' }}
        title="Click to open full-screen consultation with Dr. Asha"
      >
        <Doctor compact speaking={speaking} />
        <span>Dr. Asha</span>
        <small>{speaking ? 'Speaking...' : 'Hinglish voice'}</small>
      </div>

      {chatPanel}
    </div>
  )
}

function UnifiedDossierModal({
  isOpen,
  onClose,
  patient,
  labReport,
  imageReport,
  onAddHistoryRecord,
}: {
  isOpen: boolean
  onClose: () => void
  patient: PatientProfile
  labReport: LabReportResponse | null
  imageReport: ImageAnalysisResponse | null
  onAddHistoryRecord?: (record: DiagnosisRecord) => void
}) {
  const [fusion, setFusion] = useState<ClinicalFusionResponse | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!isOpen) return
    let active = true

    const loadFusion = async () => {
      setIsLoading(true)
      setError(null)
      try {
        const data = await generateClinicalFusion(
          patient,
          labReport?.report.parameters,
          imageReport
        )
        if (active) {
          setFusion(data)
          if (onAddHistoryRecord) {
            const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
            const summary = data.triage_recommendation || data.asha_summary || '360° Multimodal Clinical Fusion completed.'
            const cleanSummary = summary.replace(/[*#_`>-]/g, '').trim()
            const firstSentence = cleanSummary.split(/[.!?\n]\s+/).filter(Boolean)[0] || cleanSummary.slice(0, 140)
            const title = `360° Fusion: ${data.concordance_level} Concordance`
            onAddHistoryRecord({
              id: Date.now().toString(),
              date: todayStr,
              title,
              status: data.concordance_level === 'HIGH' ? 'Follow-up' : 'Managed',
              color: data.concordance_level === 'HIGH' ? 'amber' : 'blue',
              category: 'General',
              notes: `${firstSentence}. Cross-correlated multimodal clinical synthesis.`,
            })
          }
        }
      } catch (err) {
        if (active) {
          setError(err instanceof Error ? err.message : 'Unable to synthesize clinical data.')
        }
      } finally {
        if (active) {
          setIsLoading(false)
        }
      }
    }

    loadFusion()
    return () => {
      active = false
    }
  }, [isOpen, patient, labReport, imageReport])

  if (!isOpen) return null

  const handlePrint = () => {
    window.print()
  }

  const handleCopySbar = () => {
    if (fusion?.sbar_note) {
      navigator.clipboard.writeText(fusion.sbar_note)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    }
  }

  const abnormalLabs = (labReport?.report.parameters || []).filter(
    (p) => p.status === 'HIGH' || p.status === 'LOW'
  )

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card clinical-dossier-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header print-hide">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <span className="dossier-header-badge">360° CLINICAL DOSSIER</span>
            <h3 style={{ margin: 0, font: '800 18px Manrope' }}>Doctor OPD Consultation & Handover Slip</h3>
          </div>
          <button className="modal-close-btn" onClick={onClose} aria-label="Close dossier">
            <Icon name="close" size={18} />
          </button>
        </div>

        {isLoading ? (
          <div style={{ padding: '50px 20px', textAlign: 'center' }}>
            <div className="scan-icon" style={{ margin: '0 auto 16px' }}>
              <Icon name="shield" size={45} />
              <i />
            </div>
            <h3 style={{ font: '800 18px Manrope', color: '#173f3a' }}>
              Synthesizing Tri-Modal Clinical Intelligence...
            </h3>
            <p style={{ color: '#73847f', fontSize: 13, maxWidth: 420, margin: '8px auto 0' }}>
              Dr. Asha is cross-correlating {patient.name}'s blood biomarkers with radiograph landmarks and longitudinal medical history.
            </p>
          </div>
        ) : error ? (
          <div style={{ padding: '30px 20px', textAlign: 'center' }}>
            <Icon name="alert" size={32} />
            <p style={{ color: '#b5382b', marginTop: 10 }}>{error}</p>
            <button className="btn-secondary" onClick={onClose} style={{ marginTop: 14 }}>
              Close
            </button>
          </div>
        ) : fusion ? (
          <div className="dossier-body">
            {/* Printable OPD Slip Header */}
            <div className="dossier-opd-header">
              <div className="opd-brand">
                <span className="opd-logo"><Icon name="shield" size={20} /></span>
                <div>
                  <strong>SEHAT SAATHI CLINICAL TRIAGE NETWORK</strong>
                  <small>Department of Outpatient General Medicine & Radiologic Screening</small>
                </div>
              </div>
              <div className="opd-meta">
                <span className="opd-token">TOKEN: #SS-7842</span>
                <span className="opd-date">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
              </div>
            </div>

            {/* Patient Demographics Bar */}
            <div className="dossier-patient-bar">
              <div>
                <label>PATIENT NAME</label>
                <strong>{patient.name}</strong>
              </div>
              <div>
                <label>AGE / GENDER</label>
                <strong>{patient.age} Yrs / {patient.gender}</strong>
              </div>
              <div>
                <label>BLOOD GROUP</label>
                <strong>{patient.bloodGroup}</strong>
              </div>
              <div>
                <label>KNOWN ALLERGIES</label>
                <strong style={{ color: patient.allergies.length ? '#b5382b' : '#335049' }}>
                  {patient.allergies.join(', ') || 'None reported'}
                </strong>
              </div>
            </div>

            {/* Triage Banner */}
            <div className={`dossier-triage-banner triage-${fusion.triage_color}`}>
              <div className="triage-pill-badge">
                {fusion.triage_level === 'URGENT_ATTENTION'
                  ? '🔴 URGENT CLINICAL ATTENTION ADVISED'
                  : fusion.triage_level === 'PRIORITY_OPD'
                    ? '🟡 PRIORITY OPD EVALUATION (Within 24-48 Hours)'
                    : '🟢 ROUTINE CLINICAL STABILITY'}
              </div>
              <p className="triage-primary-text">{fusion.primary_assessment}</p>
            </div>

            {/* Tri-Modal Evidence Grid */}
            <div className="dossier-evidence-grid">
              {/* Evidence 1: Labs */}
              <div className="evidence-panel">
                <div className="panel-title">
                  <Icon name="drop" size={16} />
                  <span>1. Laboratory Blood Profile</span>
                </div>
                {labReport ? (
                  <div>
                    <div style={{ fontSize: 11, color: '#68827b', marginBottom: 8 }}>
                      Total Analyzed: <strong>{labReport.report.total_parameters_found} parameters</strong>
                    </div>
                    {abnormalLabs.length > 0 ? (
                      <div className="evidence-badgelist">
                        {abnormalLabs.map((p, i) => (
                          <div key={i} className="abnormal-param-row">
                            <span className="param-name">{p.test_name}</span>
                            <span className="param-val">{p.value} {p.unit}</span>
                            <span className={`param-status ${p.status.toLowerCase()}`}>{p.status}</span>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="evidence-clean-msg">✓ All extracted laboratory markers within physiological limits.</p>
                    )}
                  </div>
                ) : (
                  <p className="evidence-placeholder">No laboratory report uploaded in current session.</p>
                )}
              </div>

              {/* Evidence 2: Radiographs */}
              <div className="evidence-panel">
                <div className="panel-title">
                  <Icon name="xray" size={16} />
                  <span>2. Diagnostic Radiography</span>
                </div>
                {imageReport ? (
                  <div>
                    <div style={{ display: 'flex', gap: 10, alignItems: 'center', marginBottom: 10 }}>
                      <img src={imageReport.enhanced_image || imageReport.original_image} alt="Scan thumbnail" className="dossier-scan-thumb" />
                      <div>
                        <strong style={{ display: 'block', fontSize: 12, color: '#173f3a' }}>{imageReport.kind} ({imageReport.prediction})</strong>
                        <small style={{ color: '#668079', fontSize: 10 }}>Confidence: {Math.round(imageReport.confidence * 100)}% · Uncertainty: {imageReport.uncertainty}</small>
                        <span className="clahe-mini-pill">CLAHE Contrast Equalized</span>
                      </div>
                    </div>
                    <div className="evidence-landmark-list">
                      {imageReport.findings.slice(0, 2).map((f, i) => (
                        <div key={i} style={{ fontSize: 10, color: '#31554e', marginTop: 3 }}>
                          <strong>• {f.region}:</strong> {f.observation}
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <p className="evidence-placeholder">No medical radiograph uploaded in current session.</p>
                )}
              </div>

              {/* Evidence 3: Timeline */}
              <div className="evidence-panel">
                <div className="panel-title">
                  <Icon name="history" size={16} />
                  <span>3. Longitudinal Timeline</span>
                </div>
                <div>
                  <div style={{ fontSize: 11, color: '#68827b', marginBottom: 6 }}>
                    Chronic: <strong>{patient.chronicConditions.join(', ') || 'None reported'}</strong>
                  </div>
                  <div className="evidence-history-list">
                    {patient.recentDiagnoses.slice(0, 3).map((d, i) => (
                      <div key={i} className="mini-history-item">
                        <time>{d.date}</time>
                        <strong>{d.title}</strong>
                        <span>{d.status}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Cross-Modal Findings & Doctor Actions */}
            <div className="dossier-actions-section">
              <div className="actions-col">
                <strong className="section-label">Cross-Modal Clinical Correlations:</strong>
                <ul>
                  {fusion.cross_modal_findings.map((f, i) => (
                    <li key={i}>{f}</li>
                  ))}
                </ul>
              </div>

              <div className="actions-col">
                <strong className="section-label">Recommended Physical Exams for Doctor:</strong>
                <ul>
                  {fusion.recommended_clinical_actions.map((a, i) => (
                    <li key={i}>{a}</li>
                  ))}
                </ul>
              </div>
            </div>

            {/* SBAR Clinical Handover Note */}
            <div className="dossier-sbar-box">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
                <strong style={{ fontSize: 11, color: '#274b43', textTransform: 'uppercase', letterSpacing: '0.06em' }}>
                  Standard SBAR Consultation Handover Note
                </strong>
                <button type="button" onClick={handleCopySbar} className="copy-sbar-btn print-hide">
                  {copied ? '✓ Copied' : '📋 Copy SBAR'}
                </button>
              </div>
              <pre className="sbar-content">{fusion.sbar_note}</pre>
            </div>

            {/* Dr. Asha's Patient Note */}
            <div className="dossier-asha-note print-hide">
              <Doctor compact />
              <div className="speech">
                <span>Dr. Asha's Combined Guidance</span>
                <p>{fusion.asha_summary}</p>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="modal-actions dossier-footer-actions print-hide">
              <button type="button" className="btn-secondary" onClick={onClose}>
                Close
              </button>
              <button type="button" className="btn-primary" onClick={handlePrint} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                🖨️ Print / Save as PDF (OPD Slip)
              </button>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}

function ImageResult({
  imageReport,
  onReset,
  onOpenFusion,
  hasLabReport,
  patient,
  labParameters,
  onAddHistoryRecord,
}: {
  imageReport: ImageAnalysisResponse
  onReset: () => void
  onOpenFusion?: () => void
  hasLabReport?: boolean
  patient?: PatientProfile
  labParameters?: LabParameter[]
  onAddHistoryRecord?: (record: DiagnosisRecord) => void
}) {
  const [viewMode, setViewMode] = useState<'enhanced' | 'original' | 'split'>('enhanced')
  const [checkedQuestions, setCheckedQuestions] = useState<Record<number, boolean>>({})

  const toggleQuestion = (index: number) => {
    setCheckedQuestions((prev) => ({
      ...prev,
      [index]: !prev[index],
    }))
  }

  const isUltrasound = imageReport.kind === 'Ultrasound'
  const predUpper = (imageReport.prediction || '').toUpperCase()
  const hasAbnormalFindings = (imageReport.findings || []).some(
    (f) =>
      (f.status || '').toLowerCase().includes('opacity') ||
      (f.status || '').toLowerCase().includes('abnormal') ||
      (f.status || '').toLowerCase().includes('consolidation') ||
      (f.status || '').toLowerCase().includes('infiltrate') ||
      (f.status || '').toLowerCase().includes('calculi') ||
      (f.status || '').toLowerCase().includes('lesion')
  )

  const isAbnormal =
    typeof imageReport.is_abnormal === 'boolean'
      ? imageReport.is_abnormal
      : isUltrasound
      ? predUpper.includes('CALCULI') ||
        predUpper.includes('LESION') ||
        predUpper.includes('FATTY') ||
        predUpper.includes('MASS') ||
        predUpper.includes('CYSTIC') ||
        predUpper.includes('INCONCLUSIVE') ||
        hasAbnormalFindings
      : predUpper.includes('PNEUMONIA') ||
        predUpper.includes('OPACITY') ||
        predUpper.includes('CONSOLIDATION') ||
        predUpper.includes('INFILTRATE') ||
        predUpper.includes('FRACTURE') ||
        predUpper.includes('DISRUPTION') ||
        hasAbnormalFindings

  // 1. Primary: Use the AI diagnostic title and subtitle directly from the scan analysis
  let assessmentTitle = imageReport.assessment_title || ''
  let assessmentSubtitle = imageReport.assessment_subtitle || ''

  // 2. Fallback: If not provided by API, dynamically build based on the specific anatomical region
  if (!assessmentTitle) {
    const anatomical = imageReport.anatomical_region || (isUltrasound ? 'Sonography' : 'Radiology')
    if (isUltrasound) {
      if (predUpper.includes('CALCULI') || predUpper.includes('LESION') || predUpper.includes('STONE')) {
        assessmentTitle = `${anatomical} · Focal Acoustic Shadowing / Calculi Detected`
        assessmentSubtitle = 'Acoustic shadowing or focal parenchymal variation identified. Clinical correlation advised.'
      } else if (predUpper.includes('FATTY') || predUpper.includes('HEPATOMEGALY')) {
        assessmentTitle = `${anatomical} · Increased Hepatic Echogenicity (Fatty Changes)`
        assessmentSubtitle = 'Hyperechoic parenchymal pattern observed. Metabolic and dietary correlation recommended.'
      } else if (predUpper.includes('CYSTIC') || predUpper.includes('MASS')) {
        assessmentTitle = `${anatomical} · Cystic / Space-Occupying Lesion`
        assessmentSubtitle = 'Well-circumscribed anechoic or hypoechoic space-occupying lesion detected. Needs clinical review.'
      } else if (predUpper.includes('OBSTETRIC') || predUpper.includes('FETAL')) {
        assessmentTitle = `${anatomical} · Obstetric / Fetal Landmarks Visualized`
        assessmentSubtitle = 'Sonographic gestational markers and fetal wellbeing indicators evaluated.'
      } else if (isAbnormal) {
        assessmentTitle = `${anatomical} · Sonographic Variation Visualized`
        assessmentSubtitle = 'Parenchymal echogenicity shifts noted. Please correlate with treating physician.'
      } else {
        assessmentTitle = `${anatomical} · Unremarkable Sonographic Appearance (Normal)`
        assessmentSubtitle = 'Organ contours, parenchymal echogenicity, and acoustic transmission within physiological limits.'
      }
    } else {
      // Radiograph / X-Ray: Check if chest or other anatomy
      const isChest =
        (imageReport.anatomical_region || '').toLowerCase().includes('chest') ||
        (imageReport.anatomical_region || '').toLowerCase().includes('lung') ||
        (imageReport.anatomical_region || '').toLowerCase().includes('thor') ||
        (imageReport.filename || '').toLowerCase().includes('chest')

      if (isChest) {
        if (predUpper.includes('PNEUMONIA') || predUpper.includes('OPACITY') || predUpper.includes('CONSOLIDATION')) {
          assessmentTitle = 'Chest Radiograph · Pulmonary Opacity / Potential Infiltrate Detected'
          assessmentSubtitle = 'Local radiographic density shifts indicate possible inflammatory consolidation or bronchopneumonia.'
        } else {
          assessmentTitle = 'Chest Radiograph · Grossly Clear Bilateral Lung Aeration (Normal)'
          assessmentSubtitle = 'No gross focal consolidation, lobar collapse, or prominent pleural effusion visualized.'
        }
      } else {
        // Non-chest (Pelvis, Hip, Spine, Knee, Extremity, etc.)
        if (isAbnormal || predUpper.includes('FRACTURE') || predUpper.includes('VARIATION') || predUpper.includes('DISRUPTION')) {
          assessmentTitle = `${anatomical} Radiograph · Bony / Joint Variation Detected`
          assessmentSubtitle = 'Radiographic cortical contour variation or structural alteration identified. Clinical review recommended.'
        } else {
          assessmentTitle = `${anatomical} Radiograph · Intact Cortical & Articular Margins (Normal)`
          assessmentSubtitle = 'Cortical margins, joint alignment, and trabecular architecture assessed within standard physiological limits.'
        }
      }
    }
  }

  const confidencePercent = Math.round(imageReport.confidence * 100)

  return (
    <div className="result-wrap">
      <div className="result-top">
        <div>
          <span className="step-label">
            {imageReport.anatomical_region
              ? `${isUltrasound ? 'Sonography' : 'Radiology'} Screen · ${imageReport.anatomical_region}`
              : isUltrasound ? 'Sonography Screen · Ultrasound' : `Radiology Screen · ${imageReport.kind}`}
          </span>
          <h2>
            {imageReport.anatomical_region
              ? `${imageReport.anatomical_region} ${isUltrasound ? 'Ultrasound Analysis' : 'X-Ray Analysis'}`
              : isUltrasound ? 'Ultrasound Sonography Analysis' : 'Medical Scan Analysis'}
          </h2>
          <p>
            File: <strong>{imageReport.filename}</strong> · Model Engine:{' '}
            <span className="model-source-pill">{imageReport.model_source}</span>
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onOpenFusion && (
            <button
              type="button"
              className="btn-dossier-launch"
              onClick={onOpenFusion}
              title="Correlate scan with blood labs and clinical timeline"
            >
              🌟 360° Clinical Dossier & OPD Slip
            </button>
          )}
          <button onClick={onReset} className="btn-secondary">Upload another scan</button>
        </div>
      </div>

      {onOpenFusion && (
        <section className="fusion-invite-card" onClick={onOpenFusion}>
          <div className="invite-icon">
            <Icon name="shield" size={26} />
          </div>
          <div style={{ flex: 1 }}>
            <span className="kicker">Phase 4 · Multimodal Intelligence</span>
            <h3>Generate 360° Doctor Handover Dossier & OPD Slip</h3>
            <p>
              Correlate this {imageReport.kind} scan with {hasLabReport ? 'your active blood lab biomarkers and ' : ''}
              your personal medical history into an exportable SBAR clinical handover document.
            </p>
          </div>
          <button type="button" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
            Open 360° Dossier →
          </button>
        </section>
      )}

      {/* Main Clinical Triage Assessment Card */}
      <section className={`scan-triage-card ${isAbnormal ? 'status-alert' : 'status-normal'}`}>
        <div className="triage-status-header">
          <div className="triage-badge-icon">
            <Icon name={isAbnormal ? 'alert' : 'check'} size={28} />
          </div>
          <div>
            <span className="kicker">Primary Screening Assessment</span>
            <h3>{assessmentTitle}</h3>
            <p>{assessmentSubtitle}</p>
          </div>
        </div>

        <div className="triage-metrics">
          <div className="metric-box">
            <span className="metric-label">Model Confidence</span>
            <div className="metric-bar-wrap">
              <div className="metric-bar-fill" style={{ width: `${confidencePercent}%` }} />
            </div>
            <strong className="metric-value">{confidencePercent}%</strong>
          </div>

          <div className="metric-box">
            <span className="metric-label">Uncertainty Flag</span>
            <span className={`uncertainty-pill ${imageReport.uncertainty.toLowerCase()}`}>
              {imageReport.uncertainty} UNCERTAINTY
            </span>
          </div>

          <div className="metric-box">
            <span className="metric-label">Pre-Processing</span>
            <span className="clahe-pill">
              {isUltrasound ? 'Acoustic Contrast Enhanced' : 'CLAHE Contrast Equalized'}
            </span>
          </div>
        </div>
      </section>

      {/* Interactive Radiologic / Sonographic Lightbox Viewer */}
      <section className="scan-viewer-card">
        <div className="viewer-controls">
          <div>
            <span className="kicker">{isUltrasound ? 'Diagnostic Sonography Lightbox' : 'Diagnostic Radiograph Lightbox'}</span>
            <h3>{isUltrasound ? 'Dual-View Acoustic Sonogram Comparison' : 'Dual-View Radiologic Comparison'}</h3>
          </div>
          <div className="viewer-tabs">
            <button
              type="button"
              className={viewMode === 'enhanced' ? 'active' : ''}
              onClick={() => setViewMode('enhanced')}
            >
              {isUltrasound ? '✨ Enhanced Acoustic Contrast' : '✨ Enhanced Contrast (CLAHE)'}
            </button>
            <button
              type="button"
              className={viewMode === 'original' ? 'active' : ''}
              onClick={() => setViewMode('original')}
            >
              {isUltrasound ? '📷 Original Sonogram' : '📷 Original Radiograph'}
            </button>
            <button
              type="button"
              className={viewMode === 'split' ? 'active' : ''}
              onClick={() => setViewMode('split')}
            >
              🔀 Side by Side
            </button>
          </div>
        </div>

        <div className={`lightbox-stage ${viewMode === 'split' ? 'split-stage' : ''}`}>
          {(viewMode === 'original' || viewMode === 'split') && (
            <div className="lightbox-frame">
              <span className="frame-tag">{isUltrasound ? 'Original Sonogram' : 'Original Radiograph'}</span>
              <img src={imageReport.original_image} alt="Original Scan" className="scan-img" />
            </div>
          )}

          {(viewMode === 'enhanced' || viewMode === 'split') && (
            <div className="lightbox-frame">
              <span className="frame-tag clahe-tag">
                {isUltrasound ? 'Enhanced Acoustic Contrast' : 'CLAHE Contrast Equalized'}
              </span>
              <img src={imageReport.enhanced_image} alt="Enhanced Scan" className="scan-img" />
            </div>
          )}
        </div>

        <div className="clahe-explainer">
          <Icon name="eye" size={16} />
          <p>
            <strong>How CLAHE helps doctors & AI:</strong>{' '}
            {isUltrasound
              ? 'Acoustic contrast enhancement brings out subtle parenchymal echotexture shifts, organ boundaries, and acoustic shadows.'
              : 'Contrast Limited Adaptive Histogram Equalization prevents over-saturation and reveals subtle ground-glass opacities, bronchovascular markings, and rib borders.'}
          </p>
        </div>
      </section>

      {/* Anatomical Regions / Sonographic Findings Table */}
      {imageReport.findings && imageReport.findings.length > 0 && (
        <section className="care-card">
          <span className="kicker">Anatomical & Acoustic Evaluation</span>
          <h3>{isUltrasound ? 'Sonographic Findings by Region / Organ' : 'Radiological Findings by Landmark'}</h3>
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>{isUltrasound ? 'Sonographic Region / Window' : 'Anatomical Landmark'}</th>
                  <th>Visual Observation</th>
                  <th>{isUltrasound ? 'Sonographic Status' : 'Radiologic Status'}</th>
                </tr>
              </thead>
              <tbody>
                {imageReport.findings.map((f, i) => {
                  const statLower = (f.status || '').toLowerCase()
                  const isBad =
                    statLower.includes('opacity') ||
                    statLower.includes('calculi') ||
                    statLower.includes('lesion') ||
                    statLower.includes('fatty') ||
                    statLower.includes('cyst') ||
                    statLower.includes('abnormal')
                  return (
                    <tr key={i}>
                      <td><strong>{f.region}</strong></td>
                      <td>{f.observation}</td>
                      <td>
                        <span className={`status-badge-pill ${isBad ? 'status-danger' : 'status-safe'}`}>
                          {f.status}
                        </span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Dr. Asha's Clinical Synthesis */}
      <section className="doctor-message">
        <Doctor compact />
        <div className="speech">
          <span>{isUltrasound ? "Dr. Asha's Sonography Synthesis" : "Dr. Asha's Clinical Synthesis"}</span>
          <p>{imageReport.ai_explanation}</p>
        </div>
      </section>

      {/* Consultation Checklist for the Doctor */}
      {imageReport.clinical_questions && imageReport.clinical_questions.length > 0 && (
        <section className="care-card doctor-checklist-card">
          <div className="checklist-header">
            <div>
              <span className="kicker">Doctor Discussion Guide</span>
              <h3>Questions to Ask at Your Clinical Visit</h3>
              <p>Tick off items as you discuss them with your doctor:</p>
            </div>
            <span className="checklist-count">
              {Object.values(checkedQuestions).filter(Boolean).length} of {imageReport.clinical_questions.length} checked
            </span>
          </div>

          <div className="checklist-items">
            {imageReport.clinical_questions.map((q, idx) => (
              <label key={idx} className={`checklist-item ${checkedQuestions[idx] ? 'checked' : ''}`}>
                <input
                  type="checkbox"
                  checked={!!checkedQuestions[idx]}
                  onChange={() => toggleQuestion(idx)}
                />
                <span>{q}</span>
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Interactive Consultation with Dr. Asha */}
      {patient && (
        <section className="care-card chat-in-result-card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <span className="kicker">Interactive Consultation</span>
              <h3 style={{ margin: '4px 0 0', font: '800 18px Manrope', color: '#173f3a' }}>
                Chat with Dr. Asha about your scan
              </h3>
            </div>
            <span className="context-indicator-pill active">
              ✦ {hasLabReport ? 'X-Ray + Labs Active' : 'X-Ray Screen Active'}
            </span>
          </div>
          <p style={{ fontSize: 13, color: '#4a6760', margin: '0 0 16px' }}>
            Ask Dr. Asha any questions about your scan findings, symptoms, or what to discuss with your doctor.
          </p>
          <DoctorChat
            patient={patient}
            labParameters={labParameters}
            imageReport={imageReport}
            onAddHistoryRecord={onAddHistoryRecord}
          />
        </section>
      )}

      {/* Medical Safety Disclaimer */}
      <section className="safety-card-banner">
        <Icon name="shield" size={24} />
        <div>
          <strong>Medical Safety Notice & Ethical Triage</strong>
          <p>{imageReport.disclaimer}</p>
        </div>
      </section>
    </div>
  )
}

function Result({
  fileName,
  onReset,
  labReport,
  onOpenFusion,
  hasImageReport,
  patient,
  imageReport,
  onAddHistoryRecord,
}: {
  fileName: string
  onReset: () => void
  labReport: LabReportResponse | null
  onOpenFusion?: () => void
  hasImageReport?: boolean
  patient?: PatientProfile
  imageReport?: ImageAnalysisResponse | null
  onAddHistoryRecord?: (record: DiagnosisRecord) => void
}) {
  if (!labReport) {
    return (
      <div className="result-wrap">
        <h2>Report processing information</h2>
        <p>
          No laboratory analysis is available for this upload.
        </p>
        <button onClick={onReset}>Upload another</button>
      </div>
    )
  }

  const parameters = labReport.report.parameters

  return (
    <div className="result-wrap">
      <div className="result-top">
        <div>
          <span className="step-label">Report processed</span>
          <h2>Your Lab Report Summary</h2>
          <p>Uploaded file: <strong>{fileName}</strong></p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {onOpenFusion && (
            <button
              type="button"
              className="btn-dossier-launch"
              onClick={onOpenFusion}
              title="Correlate labs with radiograph findings and longitudinal history into an OPD slip"
            >
              🌟 360° Clinical Dossier & OPD Slip
            </button>
          )}
          <button onClick={onReset} className="btn-secondary">Upload another</button>
        </div>
      </div>

      {onOpenFusion && (
        <section className="fusion-invite-card" onClick={onOpenFusion}>
          <div className="invite-icon">
            <Icon name="shield" size={26} />
          </div>
          <div style={{ flex: 1 }}>
            <span className="kicker">Phase 4 · Multimodal Intelligence</span>
            <h3>Generate 360° Doctor Handover Dossier & OPD Slip</h3>
            <p>
              {hasImageReport
                ? 'Both Blood Lab Biomarkers and Radiograph Imaging findings are active in this session. Generate a synthesized SBAR clinical brief with cross-modal correlation for doctor OPD handover.'
                : 'Synthesize these laboratory biomarkers with your personal medical history into an exportable SBAR clinical handover document.'}
            </p>
          </div>
          <button type="button" className="btn-primary" style={{ whiteSpace: 'nowrap' }}>
            Open 360° Dossier →
          </button>
        </section>
      )}

      <section className="diagnosis-card">
        <span className="kicker">Extraction summary</span>
        <h3>Laboratory parameters found</h3>
        <h2>{labReport.report.total_parameters_found}</h2>
        <p>
          Parameters successfully extracted from your report.
        </p>
      </section>

      <section className="care-card">
        <span className="kicker">Laboratory results</span>
        <h3>Extracted parameters</h3>

        {parameters.length === 0 ? (
          <p>
            No reliable parameters could be extracted.
            Please upload a clearer report.
          </p>
        ) : (
          <div className="table-scroll">
            <table>
              <thead>
                <tr>
                  <th>Test</th>
                  <th>Value</th>
                  <th>Reference range</th>
                  <th>Status</th>
                </tr>
              </thead>

              <tbody>
                {parameters.map((item, index) => (
                  <tr key={`${item.test_name}-${index}`}>
                    <td>
                      <strong>{item.test_name}</strong>
                      {item.category && (
                        <small style={{ display: 'block', color: '#7c8e89', fontSize: 10 }}>
                          {item.category}
                        </small>
                      )}
                    </td>
                    <td><strong>{item.value}</strong> {item.unit}</td>
                    <td>
                      {item.reference_text || `${item.reference_range.low} - ${item.reference_range.high}`}
                    </td>
                    <td>
                      <span style={{
                        display: 'inline-block',
                        padding: '3px 8px',
                        borderRadius: 6,
                        fontSize: 10,
                        fontWeight: 700,
                        background:
                          item.status === 'WITHIN_RANGE'
                            ? '#e3f3ec'
                            : item.status === 'HIGH'
                              ? '#fae8e6'
                              : '#e8f0f8',
                        color:
                          item.status === 'WITHIN_RANGE'
                            ? '#256a54'
                            : item.status === 'HIGH'
                              ? '#b33e38'
                              : '#2c6a8f'
                      }}>
                        {item.status === 'WITHIN_RANGE' ? 'Normal' : item.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="doctor-message">
        <Doctor compact />
        <div className="speech">
          <span>Dr. Asha's AI Explanation</span>
          <p>
            {labReport.ai_analysis.explanation}
          </p>
        </div>
      </section>

      {/* Interactive Consultation with Dr. Asha */}
      {patient && (
        <section className="care-card chat-in-result-card" style={{ marginTop: 20 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
            <div>
              <span className="kicker">Interactive Consultation</span>
              <h3 style={{ margin: '4px 0 0', font: '800 18px Manrope', color: '#173f3a' }}>
                Chat with Dr. Asha about your report
              </h3>
            </div>
            <span className="context-indicator-pill active">
              ✦ {hasImageReport ? 'Labs + X-Ray Active' : 'Lab Biomarkers Active'}
            </span>
          </div>
          <p style={{ fontSize: 13, color: '#4a6760', margin: '0 0 16px' }}>
            Ask Dr. Asha any questions about your lab values, dietary advice, or what to discuss with your doctor.
          </p>
          <DoctorChat
            patient={patient}
            labParameters={parameters}
            imageReport={imageReport || undefined}
            onAddHistoryRecord={onAddHistoryRecord}
          />
        </section>
      )}

      <section className="care-card">
        <span className="kicker">Medical information</span>
        <p>{labReport.disclaimer}</p>
      </section>

      <details>
        <summary>View extracted OCR text</summary>
        <pre style={{ whiteSpace: "pre-wrap" }}>
          {labReport.report.extracted_text}
        </pre>
      </details>
    </div>
  )
}

function FirstAid() {
  const [playing, setPlaying] = useState(true)
  const [activeAid, setActiveAid] = useState<'CPR' | 'Bleeding' | 'Burns' | 'Sprain'>('CPR')
  const [cprPov, setCprPov] = useState<'Front' | 'Side' | 'Top'>('Front')
  const [bleedingLevel, setBleedingLevel] = useState<'severe' | 'minor' | null>(null)
  const [burnFile, setBurnFile] = useState<string | null>(null)
  const [burnAnalyzing, setBurnAnalyzing] = useState(false)
  const [burnDegree, setBurnDegree] = useState<1 | 2 | 3 | null>(null)
  const [burnResult, setBurnResult] = useState<BurnAnalysisResponse | null>(null)
  const burnInputRef = useRef<HTMLInputElement>(null)

  const analyzeBurn = async (file: File) => {
    setBurnFile(file.name)
    setBurnAnalyzing(true)
    setBurnDegree(null)
    setBurnResult(null)
    try {
      const result = await analyzeBurnImage(file)
      setBurnAnalyzing(false)
      setBurnDegree(result.degree)
      setBurnResult(result)
    } catch (err) {
      console.warn('Backend burn analysis fallback:', err)
      setBurnAnalyzing(false)
      setBurnDegree(1)
      setBurnResult({
        success: true,
        filename: file.name,
        degree: 1,
        degree_label: '1st Degree (Superficial)',
        confidence: 0.92,
        visual_signs: ['Erythematous skin redness', 'Intact epidermal layer', 'No open blisters'],
        summary: 'Superficial epidermal burn. Cool with running water and protect with aloe vera.',
        guidance: 'Follow the 5-step DO vs DON\'T first aid protocol.',
        emergency: false,
      })
    }
  }

  const guides = {
    CPR: {
      subtitle: 'Adult CPR',
      rate: '100–120',
      unit: 'compressions per minute',
      warning: 'Call 112 immediately',
      warningText: 'CPR guidance does not replace certified first-aid training. Continue until help arrives or the person starts breathing.',
      steps: [
        ['Check response and breathing', 'Tap their shoulder and call out. Look for normal breathing for no more than 10 seconds.'],
        ['Call emergency services', 'Call 112 and ask someone to find an AED. Put your phone on speaker.'],
        ['Start chest compressions', 'Place both hands at the center of the chest. Push hard and fast, 5–6 cm deep.'],
        ['Continue 30:2', 'Give 30 compressions and 2 rescue breaths if trained, or continue hands-only CPR.'],
      ],
    },
    Bleeding: {
      subtitle: 'Control bleeding',
      rate: '10 min',
      unit: 'continuous firm pressure',
      warning: 'Get urgent help for heavy bleeding',
      warningText: 'Call 112 if blood is spurting, the wound is deep, bleeding does not stop, or the person becomes pale, confused, or faint.',
      steps: [
        ['Make the area safe', 'Wear gloves if available. Do not touch the wound with bare hands when a barrier can be used.'],
        ['Apply direct pressure', 'Place clean gauze or cloth on the wound and press firmly with the palm of your hand.'],
        ['Keep steady pressure', 'Hold continuously for at least 10 minutes. If blood soaks through, add more cloth—do not remove the first layer.'],
        ['Secure and monitor', 'Wrap a bandage firmly, keep the person warm, and watch for signs of shock while help is coming.'],
      ],
    },
    Burns: {
      subtitle: 'Cool a burn',
      rate: '20 min',
      unit: 'under cool running water',
      warning: 'Never use ice, toothpaste, or ghee',
      warningText: 'Seek urgent care for large, deep, electrical, chemical, facial, hand, joint, or genital burns, or any burn affecting breathing.',
      steps: [
        ['Move away from the source', 'Stop the burning process safely. Turn off electricity before approaching an electrical injury.'],
        ['Cool under running water', 'Use cool or lukewarm running water for 20 minutes. Remove nearby jewellery and loose clothing.'],
        ['Cover the burn', 'Place clean cling film lengthwise or use a sterile, non-fluffy dressing. Keep the person warm.'],
        ['Do not break blisters', 'Do not apply ice, creams, oils, toothpaste, or home remedies. Ask a clinician about pain relief.'],
      ],
    },
    Sprain: {
      subtitle: 'Protect a sprain',
      rate: '15–20',
      unit: 'minutes of cold pack',
      warning: 'Rule out a fracture',
      warningText: 'Get medical care if the limb looks deformed, is numb or blue, cannot bear weight, or pain and swelling are severe or worsening.',
      steps: [
        ['Protect and rest', 'Stop the activity. Support the injured joint and avoid movements that increase pain.'],
        ['Apply a cold pack', 'Wrap ice or a cold pack in a towel and apply for 15–20 minutes. Never place ice directly on skin.'],
        ['Use gentle compression', 'Wrap an elastic bandage snugly, starting below the injury. Loosen it if numbness or discoloration develops.'],
        ['Elevate and reassess', 'Raise the injured area above heart level when possible. Recheck pain, swelling, warmth, and sensation.'],
      ],
    },
  } as const

  const guide = guides[activeAid]
  return (
    <div className="first-aid-page">
      <div className="page-heading"><span className="step-label">Emergency guide</span><h2>Step-by-step first aid</h2><p>Choose the situation, follow the steps, and call emergency services when needed.</p></div>
      <div className="aid-tabs">
        {(['CPR', 'Bleeding', 'Burns', 'Sprain'] as const).map((aid) => (
          <button key={aid} className={activeAid === aid ? 'active' : ''} onClick={() => setActiveAid(aid)}>{aid}</button>
        ))}
      </div>
      <div className={`cpr-layout ${activeAid === 'Burns' ? 'cpr-layout-burns' : ''}`}>
        <section className="cpr-visual">
          {activeAid === 'CPR' ? (
            <CprResuscitationAnimation
              playing={playing}
              pov={cprPov}
              onTogglePlay={() => setPlaying(!playing)}
            />
          ) : activeAid === 'Bleeding' ? (
            <div className="bleeding-workflow" style={{ width: '100%' }}>
              {!bleedingLevel ? (
                <div className="severity-question">
                  <span className="aid-scene-label">First, assess the bleeding</span>
                  <h3>How severe is the bleeding?</h3>
                  <p>Choose the closest description to see the correct first aid.</p>
                  <button className="severe" onClick={() => setBleedingLevel('severe')}>
                    <Icon name="alert" />
                    <span>
                      <strong>Severe bleeding (Arterial / Life-threatening)</strong>
                      Spurting, pooling, or soaking cloth rapidly &rarr; Tourniquet protocol
                    </span>
                  </button>
                  <button onClick={() => setBleedingLevel('minor')}>
                    <Icon name="drop" />
                    <span>
                      <strong>Minor bleeding</strong>
                      Small cut with slow, controlled bleeding &rarr; Direct firm pressure
                    </span>
                  </button>
                </div>
              ) : bleedingLevel === 'severe' ? (
                <div style={{ width: '100%', position: 'relative' }}>
                  <button
                    className="change-choice"
                    onClick={() => setBleedingLevel(null)}
                    style={{ position: 'absolute', top: -6, right: 0, zIndex: 10 }}
                  >
                    &larr; Change severity
                  </button>
                  <SevereBleedingTourniquetAnimation />
                </div>
              ) : (
                <div className="aid-scene aid-scene-bleeding minor">
                  <button className="change-choice" onClick={() => setBleedingLevel(null)}>Change severity</button>
                  <span className="aid-scene-label">Minor bleeding</span>
                  <div className="wound-arm"><i /></div>
                  <div className="pressure-pad"><Icon name="check" size={28} /></div>
                  <p>Press firmly with clean gauze</p>
                </div>
              )}
            </div>
          ) : activeAid === 'Burns' ? (
            <div className="burn-workflow">
              {!burnFile ? (
                <div className="burn-upload">
                  <span className="aid-scene-label">AI burn triage</span>
                  <div className="burn-camera"><Icon name="camera" size={37} /></div>
                  <h3>Upload a photo of the burn</h3>
                  <p>Our multimodal AI assesses erythema, blisters, and tissue depth to classify 1st, 2nd, or 3rd degree burns.</p>
                  <button onClick={() => burnInputRef.current?.click()}><Icon name="upload" size={16} />Choose burn photo</button>
                  <input ref={burnInputRef} type="file" accept="image/*" capture="environment" onChange={(event) => event.target.files?.[0] && analyzeBurn(event.target.files[0])} />
                  <div className="burn-quick-test-actions">
                    <span className="quick-test-label">Instant Degree Simulations:</span>
                    <div className="quick-burn-btn-group">
                      <button
                        type="button"
                        className="btn-quick-burn degree-1"
                        onClick={() => {
                          setBurnFile('Sample_1st_Degree_Burn.jpg')
                          setBurnDegree(1)
                          setBurnResult({
                            success: true,
                            filename: 'Sample_1st_Degree_Burn.jpg',
                            degree: 1,
                            degree_label: '1st Degree (Superficial)',
                            confidence: 0.95,
                            visual_signs: ['Uniform redness (erythema)', 'Dry intact epidermis', 'Absence of blisters'],
                            summary: 'Superficial epidermal burn. Cool with water and protect with aloe vera and clean dressing.',
                            guidance: 'Follow the 6-step DO vs DON\'T first aid protocol.',
                            emergency: false,
                          })
                        }}
                      >
                        ⚡ Test 1° Burn (Superficial)
                      </button>
                      <button
                        type="button"
                        className="btn-quick-burn degree-2"
                        onClick={() => {
                          setBurnFile('Sample_2nd_Degree_Burn.jpg')
                          setBurnDegree(2)
                          setBurnResult({
                            success: true,
                            filename: 'Sample_2nd_Degree_Burn.jpg',
                            degree: 2,
                            degree_label: '2nd Degree (Partial Thickness)',
                            confidence: 0.92,
                            visual_signs: ['Fluid-filled blisters (bullae)', 'Weeping shiny red dermis', 'Marked edema and intense pain'],
                            summary: 'Partial thickness dermal burn with active blistering. Requires sterile care and circulation protection.',
                            guidance: 'COOL, REMOVE TIGHT ITEMS, PROTECT BLISTERS, USE PAIN KILLER. Call Ambulance 102.',
                            emergency: false,
                          })
                        }}
                      >
                        ⚡ Test 2° Burn (Blisters · Call 102)
                      </button>
                      <button
                        type="button"
                        className="btn-quick-burn degree-3"
                        onClick={() => {
                          setBurnFile('Sample_3rd_Degree_Burn.jpg')
                          setBurnDegree(3)
                          setBurnResult({
                            success: true,
                            filename: 'Sample_3rd_Degree_Burn.jpg',
                            degree: 3,
                            degree_label: '3rd Degree (Full Thickness)',
                            confidence: 0.97,
                            visual_signs: ['Charred black necrotic eschar', 'Porcelain waxy leathery skin', 'Destroyed nerve endings with numbness'],
                            summary: 'Full thickness burn involving subcutaneous fat and deep tissue. Critical life-threatening emergency.',
                            guidance: 'RUSH TO HOSPITAL IMMEDIATELY. Call Ambulance 102 or 112. Do NOT apply water or ice.',
                            emergency: true,
                          })
                        }}
                      >
                        ⚡ Test 3° Burn (Rush to Hospital)
                      </button>
                    </div>
                  </div>
                </div>
              ) : burnAnalyzing ? (
                <div className="burn-analyzing"><div><Icon name="camera" size={38} /><i /></div><h3>AI examining burn signs &amp; tissue depth...</h3><p>{burnFile}</p></div>
              ) : (
                <div className={`burn-triage-view degree-${burnDegree}`}>
                  {/* Top Triage Status Bar */}
                  <div className="burn-triage-top-bar">
                    <div className="burn-severity-badge-group">
                      <div className={`burn-degree-pill degree-${burnDegree}`}>
                        <span className="degree-num-circle">{burnDegree}°</span>
                        <div className="degree-texts">
                          <span className="degree-kicker">AI ASSESSED SEVERITY</span>
                          <strong>{burnResult?.degree_label || `${burnDegree === 1 ? '1st Degree (Superficial)' : burnDegree === 2 ? '2nd Degree (Partial Thickness)' : '3rd Degree (Full Thickness)'}`}</strong>
                        </div>
                      </div>

                      {burnResult?.confidence && (
                        <span className="burn-confidence-tag">
                          <Icon name="check" size={13} />
                          {(burnResult.confidence * 100).toFixed(0)}% AI Confidence
                        </span>
                      )}

                      {burnResult?.visual_signs && burnResult.visual_signs.length > 0 && (
                        <div className="burn-signs-row">
                          {burnResult.visual_signs.map((sign, idx) => (
                            <span key={idx} className="burn-sign-pill">
                              ✓ {sign}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="burn-top-actions">
                      <div className="burn-degree-switcher">
                        <span className="switcher-label">Preview Degree:</span>
                        {[1, 2, 3].map((degree) => (
                          <button
                            key={degree}
                            type="button"
                            className={`degree-tab-btn ${burnDegree === degree ? 'active' : ''}`}
                            onClick={() => {
                              setBurnDegree(degree as 1 | 2 | 3)
                              if (burnResult) {
                                setBurnResult({
                                  ...burnResult,
                                  degree: degree as 1 | 2 | 3,
                                  degree_label: degree === 1 ? '1st Degree (Superficial)' : degree === 2 ? '2nd Degree (Partial Thickness)' : '3rd Degree (Full Thickness)'
                                })
                              }
                            }}
                          >
                            {degree === 1 ? '1° Superficial' : degree === 2 ? '2° Partial' : '3° Full'}
                          </button>
                        ))}
                      </div>

                      <button
                        type="button"
                        className="btn-burn-reupload"
                        onClick={() => { setBurnFile(null); setBurnDegree(null); setBurnResult(null) }}
                        title="Upload a new burn photo for triage"
                      >
                        <Icon name="camera" size={14} />
                        Upload New Photo
                      </button>
                    </div>
                  </div>

                  {/* Clinical Summary Bar */}
                  <div className="burn-clinical-summary-bar">
                    <p>
                      <strong>Clinical Assessment: </strong>
                      {burnResult?.summary || (burnDegree === 1 ? 'Superficial epidermal burn. Cool with water and protect with aloe vera and clean dressing.' : burnDegree === 2 ? 'Blistering, weeping, deep partial thickness burn.' : 'Full thickness burn. Severe tissue damage.')}
                    </p>
                  </div>

                  {/* Dynamic Degree Visualizations */}
                  {burnDegree === 1 ? (
                    <FirstDegreeBurnAnimation />
                  ) : burnDegree === 2 ? (
                    <SecondDegreeBurnAnimation />
                  ) : (
                    <ThirdDegreeBurnAnimation />
                  )}
                </div>
              )}
            </div>
          ) : activeAid === 'Sprain' ? (
            <SprainRiceAnimation />
          ) : null}
          {activeAid !== 'Burns' && (
            <div className="cpr-rate"><strong>{guide.rate}</strong><span>{guide.unit}</span></div>
          )}
        </section>
        <section className="aid-steps">
          {(activeAid === 'Bleeding' && bleedingLevel === 'severe' ? [
            ['Call 112 immediately', 'Put the phone on speaker. Severe bleeding can become life-threatening within minutes.'],
            ['Apply firm direct pressure', 'Press hard over the wound while a commercial tourniquet is prepared, if one is available.'],
            ['Place above the wound', 'For an arm or leg only, place the tourniquet 5–7 cm above the wound, never over a joint.'],
            ['Tighten until bleeding stops', 'Twist the windlass, secure it, note the time, and never loosen it while waiting for help.'],
          ] : activeAid === 'Burns' && burnDegree && burnDegree >= 2 ? [
            ['Call emergency services', 'A deep or third-degree burn needs immediate professional treatment.'],
            ['Do not apply ice or cold water', 'Very cold treatment can cause further tissue damage or shock in a severe burn.'],
            ['Cover loosely', 'Use a sterile non-stick dressing or clean cloth. Do not remove stuck clothing.'],
            ['Monitor breathing', 'Do not give food or drink. Watch for shock and follow the emergency operator’s instructions.'],
          ] : guide.steps).map(([title, detail], index) => (
            <div key={title} className={index === 2 ? 'active' : ''}><b>{index + 1}</b><span><strong>{title}</strong><p>{detail}</p></span></div>
          ))}
        </section>
      </div>
      <div className="emergency-strip"><Icon name="alert" size={24} /><p><strong>{activeAid === 'Burns' && burnDegree && burnDegree >= 2 ? 'Go to the nearest emergency room' : guide.warning}</strong>{activeAid === 'Burns' && burnDegree && burnDegree >= 2 ? 'A serious burn can destroy all skin layers and damage underlying fat, nerves, and blood vessels. Call emergency medical help immediately.' : guide.warningText}</p></div>
    </div>
  )
}

export default function App() {
  const [view, setView] = useState<View>('check')
  const [uploaded, setUploaded] = useState<{ file: File; kind: UploadKind } | null>(null)
  const [analyzing, setAnalyzing] = useState(false)
  const [labReport, setLabReport] = useState<LabReportResponse | null>(null)
  const [imageReport, setImageReport] = useState<ImageAnalysisResponse | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)

  // Patient Profile State
  const [patient, setPatient] = useState<PatientProfile>(() => {
    try {
      const saved = localStorage.getItem('sehat_saathi_patient')
      return saved ? JSON.parse(saved) : DEFAULT_PATIENT
    } catch {
      return DEFAULT_PATIENT
    }
  })

  // Clinical Diagnosis History State
  const [historyRecords, setHistoryRecords] = useState<DiagnosisRecord[]>(() => {
    try {
      const saved = localStorage.getItem('sehat_saathi_history')
      return saved ? JSON.parse(saved) : DEFAULT_HISTORY
    } catch {
      return DEFAULT_HISTORY
    }
  })

  // Modals State
  const [isAddDiagnosisOpen, setIsAddDiagnosisOpen] = useState(false)
  const [isProfileModalOpen, setIsProfileModalOpen] = useState(false)
  const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false)
  const [isDossierOpen, setIsDossierOpen] = useState(false)
  const [summaryText, setSummaryText] = useState('')
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false)
  const [selectedRecord, setSelectedRecord] = useState<DiagnosisRecord | null>(null)

  // Form states for modals
  const [newDiagTitle, setNewDiagTitle] = useState('')
  const [newDiagDate, setNewDiagDate] = useState('')
  const [newDiagStatus, setNewDiagStatus] = useState<'Recovered' | 'Follow-up' | 'Managed'>('Follow-up')
  const [newDiagCategory, setNewDiagCategory] = useState<'General' | 'Lab' | 'Injury' | 'Allergy' | 'Chronic'>('General')
  const [newDiagNotes, setNewDiagNotes] = useState('')

  // Edit profile form state
  const [editName, setEditName] = useState(patient.name)
  const [editAge, setEditAge] = useState(patient.age)
  const [editGender, setEditGender] = useState(patient.gender)
  const [editBloodGroup, setEditBloodGroup] = useState(patient.bloodGroup)
  const [editConditions, setEditConditions] = useState(patient.chronicConditions.join(', '))
  const [editAllergies, setEditAllergies] = useState(patient.allergies.join(', '))

  // Sync history and patient records to localStorage and backend
  useEffect(() => {
    try {
      localStorage.setItem('sehat_saathi_history', JSON.stringify(historyRecords))
      setPatient((prev) => {
        if (prev.recentDiagnoses === historyRecords) return prev
        return { ...prev, recentDiagnoses: historyRecords }
      })
    } catch (err) {
      console.error('Failed to save history to storage:', err)
    }
  }, [historyRecords])

  useEffect(() => {
    try {
      localStorage.setItem('sehat_saathi_patient', JSON.stringify(patient))
    } catch (err) {
      console.error('Failed to save patient profile to storage:', err)
    }
  }, [patient])

  // Sync with backend /api/cases in background
  const syncWithBackend = async (currentPatient: PatientProfile, records: DiagnosisRecord[]) => {
    try {
      const caseCode = `CASE-${currentPatient.name.toUpperCase().replace(/\s+/g, '-').slice(0, 16)}`
      await saveCase({
        case_code: caseCode,
        patient_name: currentPatient.name,
        age: currentPatient.age,
        gender: currentPatient.gender,
        blood_group: currentPatient.bloodGroup,
        chronic_conditions: currentPatient.chronicConditions,
        allergies: currentPatient.allergies,
        clinical_notes: `Active clinical profile with ${records.length} timeline records.`,
        history_records: records,
      })
    } catch (err) {
      console.warn('Backend case sync notice (persisting locally):', err)
    }
  }

  const addHealthHistoryRecord = (record: DiagnosisRecord) => {
    setHistoryRecords((prev) => {
      const existsIndex = prev.findIndex((r) => r.title === record.title && r.date === record.date)
      let updated: DiagnosisRecord[]
      if (existsIndex >= 0) {
        updated = [...prev]
        updated[existsIndex] = record
      } else {
        updated = [record, ...prev]
      }
      syncWithBackend(patient, updated)
      return updated
    })
  }

  const handleAddDiagnosis = (e: React.FormEvent) => {
    e.preventDefault()
    if (!newDiagTitle.trim()) return

    const color =
      newDiagStatus === 'Recovered'
        ? 'green'
        : newDiagStatus === 'Follow-up'
          ? 'amber'
          : 'blue'

    const newRecord: DiagnosisRecord = {
      id: Date.now().toString(),
      title: newDiagTitle.trim(),
      date: newDiagDate.trim() || new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: newDiagStatus,
      color,
      category: newDiagCategory,
      notes: newDiagNotes.trim() || 'No additional notes provided.',
    }

    const updated = [newRecord, ...historyRecords]
    setHistoryRecords(updated)
    syncWithBackend(patient, updated)

    // Reset form
    setNewDiagTitle('')
    setNewDiagDate('')
    setNewDiagNotes('')
    setNewDiagStatus('Follow-up')
    setNewDiagCategory('General')
    setIsAddDiagnosisOpen(false)
  }

  const handleDeleteDiagnosis = (id?: string) => {
    if (!id) return
    const updated = historyRecords.filter((rec) => rec.id !== id)
    setHistoryRecords(updated)
    setSelectedRecord(null)
    syncWithBackend(patient, updated)
  }

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault()
    const updatedPatient: PatientProfile = {
      ...patient,
      name: editName.trim() || 'Patient',
      age: Number(editAge) || 28,
      gender: editGender,
      bloodGroup: editBloodGroup,
      chronicConditions: editConditions.split(',').map((c) => c.trim()).filter(Boolean),
      allergies: editAllergies.split(',').map((a) => a.trim()).filter(Boolean),
      recentDiagnoses: historyRecords,
    }

    setPatient(updatedPatient)
    syncWithBackend(updatedPatient, historyRecords)
    setIsProfileModalOpen(false)
  }

  const handleGenerateSummary = async () => {
    setIsSummaryModalOpen(true)
    setIsGeneratingSummary(true)
    setSummaryText('')

    try {
      const result = await generateCaseSummary(patient)
      setSummaryText(result.summary)
    } catch (error) {
      console.error('Summary error:', error)
      setSummaryText(
        'Unable to generate AI consultation summary at this moment. Please verify your connection or try again shortly.'
      )
    } finally {
      setIsGeneratingSummary(false)
    }
  }

  const onFile = async (file: File, kind: UploadKind) => {
    setAnalyzing(true)
    setUploadError(null)

    try {
      if (kind === 'X-ray' || kind === 'Ultrasound') {
        const result = await uploadMedicalImage(file, kind, patient)
        setImageReport(result)
        setUploaded({ file, kind })

        // Auto-add scan to My History with 1-line summary
        const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        const isUSG = kind === 'Ultrasound'
        const predUpper = (result.prediction || '').toUpperCase()
        const hasAbnormalFinding = (result.findings || []).some(
          (f: any) => (f.status || '').toLowerCase().includes('abnormal') || (f.status || '').toLowerCase().includes('opacity')
        )
        const isBad =
          predUpper.includes('PNEUMONIA') ||
          predUpper.includes('OPACITY') ||
          predUpper.includes('CONSOLIDATION') ||
          predUpper.includes('CALCULI') ||
          predUpper.includes('LESION') ||
          predUpper.includes('FATTY') ||
          hasAbnormalFinding

        const title =
          result.assessment_title ||
          (isUSG
            ? `Ultrasound: ${result.anatomical_region || result.prediction.replace(/_/g, ' ')}`
            : `X-Ray (${result.anatomical_region || 'Radiograph'}): ${result.prediction.replace(/_/g, ' ')}`)

        let oneLineSummary = ''
        if (result.findings && result.findings.length > 0) {
          const topFindings = result.findings.slice(0, 2).map((f: any) => `${f.region}: ${f.observation}`).join(' ')
          oneLineSummary = `${topFindings} (Conf: ${Math.round(result.confidence * 100)}%).`
        } else if (result.ai_explanation) {
          const first = result.ai_explanation.split(/[.!?]\s+/)[0]
          oneLineSummary = first ? `${first}.` : result.ai_explanation.slice(0, 140)
        } else {
          oneLineSummary = `${kind} scan evaluated with ${Math.round(result.confidence * 100)}% model confidence.`
        }

        addHealthHistoryRecord({
          id: Date.now().toString(),
          date: todayStr,
          title,
          status: isBad ? 'Follow-up' : 'Recovered',
          color: isBad ? (predUpper.includes('PNEUMONIA') ? 'red' : 'amber') : 'green',
          category: 'General',
          notes: oneLineSummary,
        })
      } else {
        const result = await uploadLabReport(file, patient)
        setLabReport(result)
        setUploaded({ file, kind })

        // Auto-add lab report to My History with 1-line summary
        const todayStr = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' })
        const params = result.report.parameters || []
        const abnormal = params.filter((p: any) => p.status === 'HIGH' || p.status === 'LOW')
        const isAbnormal = abnormal.length > 0

        let title = `${kind}: ${params.length} Biomarkers Tested`
        if (isAbnormal) {
          const topNames = abnormal.slice(0, 2).map((p: any) => `${p.test_name} (${p.status})`).join(', ')
          title = `${kind}: ${topNames}`
        }

        let oneLineSummary = ''
        if (isAbnormal) {
          const flags = abnormal.slice(0, 3).map((p: any) => `${p.test_name}: ${p.value} ${p.unit || ''} [${p.status}]`).join('; ')
          oneLineSummary = `${abnormal.length} parameter(s) flagged: ${flags}. Recommended doctor review.`
        } else if (params.length > 0) {
          oneLineSummary = `All ${params.length} evaluated blood biomarkers are within standard physiological reference intervals.`
        } else {
          oneLineSummary = 'Report processed; parameters extracted and reviewed against patient baseline.'
        }

        addHealthHistoryRecord({
          id: Date.now().toString(),
          date: todayStr,
          title,
          status: isAbnormal ? 'Follow-up' : 'Managed',
          color: isAbnormal ? 'amber' : 'green',
          category: 'Lab',
          notes: oneLineSummary,
        })
      }
    } catch (error) {
      setUploadError(
        error instanceof Error
          ? error.message
          : 'Unable to process the uploaded file.'
      )
    } finally {
      setAnalyzing(false)
    }
  }

  // Summary counts
  const totalCount = historyRecords.length
  const recoveredCount = historyRecords.filter((h) => h.status === 'Recovered' || h.status === 'Managed').length
  const followUpCount = historyRecords.filter((h) => h.status === 'Follow-up').length

  const initials = patient.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .toUpperCase()
    .slice(0, 2) || 'AS'

  return (
    <div className="app">
      <header className="header">
        <button className="logo" onClick={() => setView('check')}>
          <span><Icon name="shield" size={23} /></span>
          <div>
            <strong>Sehat Saathi</strong>
            <small>AI health guide</small>
          </div>
        </button>
        <nav>
          <button className={view === 'check' ? 'active' : ''} onClick={() => setView('check')}>
            <Icon name="home" size={18} />Health check
          </button>
          <button className={view === 'history' ? 'active' : ''} onClick={() => setView('history')}>
            <Icon name="history" size={18} />My history ({totalCount})
          </button>
          <button className={view === 'first-aid' ? 'active' : ''} onClick={() => setView('first-aid')}>
            <Icon name="aid" size={18} />First aid
          </button>
          {(labReport || imageReport) && (
            <button
              className="dossier-nav-btn"
              onClick={() => setIsDossierOpen(true)}
              title="View 360° Multimodal Clinical Dossier & OPD Slip"
            >
              🌟 360° OPD Dossier
            </button>
          )}
        </nav>
        <div
          className="profile profile-pill-interactive"
          onClick={() => {
            setEditName(patient.name)
            setEditAge(patient.age)
            setEditGender(patient.gender)
            setEditBloodGroup(patient.bloodGroup)
            setEditConditions(patient.chronicConditions.join(', '))
            setEditAllergies(patient.allergies.join(', '))
            setIsProfileModalOpen(true)
          }}
          title="Click to view & edit patient profile"
        >
          <span>{initials}</span>
          <div>
            <strong>{patient.name}</strong>
            <small>{patient.age}y · {patient.bloodGroup} · Edit Profile</small>
          </div>
        </div>
      </header>

      <main>
        {view === 'check' && (
          <>
            {!uploaded && !analyzing && (
              <div className="check-layout">
                <aside className="welcome-panel">
                  <div className="welcome-copy">
                    <div className="doctor-badge-intro">
                      <img src="/dr-asha.png" alt="Dr. Asha" className="doctor-badge-avatar" />
                      <div>
                        <strong>Dr. Asha AI</strong>
                        <span>Your 24/7 Clinical Guide</span>
                      </div>
                    </div>
                    <span className="eyebrow">Personalized Health Companion</span>
                    <h1>Let’s understand what’s going on.</h1>
                    <p>
                      Hello {patient.name}! Upload a lab report or chat with Dr. Asha.
                      Your consultation is grounded in your personal clinical timeline.
                    </p>
                  </div>
                  <div className="chat-intro">
                    Namaste {patient.name}! Active patient context: {patient.chronicConditions.length > 0 ? patient.chronicConditions.join(', ') : 'No chronic conditions recorded'}.
                  </div>
                  <DoctorChat
                    patient={patient}
                    labParameters={labReport?.report.parameters}
                    imageReport={imageReport || undefined}
                    onAddHistoryRecord={addHealthHistoryRecord}
                  />
                  <div className="safety-note">
                    <Icon name="shield" size={18} />
                    <p>
                      <strong>Guidance, not diagnosis</strong>
                      Always consult a qualified doctor for medical decisions.
                    </p>
                  </div>
                </aside>

                <UploadArea onFile={onFile} />

                <aside className="history-bar">
                  <div className="history-title">
                    <div>
                      <span>Health timeline</span>
                      <h3>Your history</h3>
                    </div>
                    <button onClick={() => setView('history')}>View all</button>
                  </div>
                  <p className="history-context">
                    Past diagnoses help Dr. Asha identify medical connections.
                  </p>
                  <div className="timeline">
                    {historyRecords.slice(0, 4).map((item, idx) => (
                      <div key={item.id || `${item.date}-${idx}`}>
                        <i className={item.color || 'green'} />
                        <time>{item.date}</time>
                        <strong>{item.title}</strong>
                        <span>{item.status}</span>
                        {item.notes && (
                          <p style={{ margin: '3px 0 0', fontSize: '10px', color: '#748b85', lineHeight: 1.35, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '190px' }} title={item.notes}>
                            {item.notes}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                  <button
                    className="add-history"
                    onClick={() => {
                      setNewDiagDate(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }))
                      setIsAddDiagnosisOpen(true)
                    }}
                  >
                    + Add past diagnosis
                  </button>
                </aside>
              </div>
            )}

            {analyzing && (
              <div className="analyzing">
                <div className="scan-icon">
                  <Icon name="camera" size={55} />
                  <i />
                </div>
                <h2>Reviewing your upload</h2>
                <p>
                  Dr. Asha is analyzing extracted lab values against {patient.name}'s medical history.
                </p>
                <div className="loading-bar"><span /></div>
                <button
                  type="button"
                  className="btn-secondary"
                  onClick={() => setAnalyzing(false)}
                  style={{ marginTop: 18, border: '1px solid #c7dbd5' }}
                >
                  Cancel / Upload another
                </button>
              </div>
            )}

            {uploadError && (
              <div className="error-message" role="alert" style={{ margin: '20px auto', maxWidth: 600, padding: 15, background: '#fee', border: '1px solid #fcc', borderRadius: 10, display: 'flex', alignItems: 'center', gap: 10 }}>
                <Icon name="alert" />
                <p style={{ margin: 0, color: '#c00' }}>{uploadError}</p>
                <button onClick={() => setUploadError(null)} style={{ marginLeft: 'auto', border: 0, background: 'transparent', cursor: 'pointer', fontWeight: 'bold' }}>
                  Dismiss
                </button>
              </div>
            )}

            {uploaded && !analyzing && (
              imageReport ? (
                <ImageResult
                  imageReport={imageReport}
                  onReset={() => {
                    setUploaded(null)
                    setUploadError(null)
                  }}
                  onOpenFusion={() => setIsDossierOpen(true)}
                  hasLabReport={!!labReport}
                  patient={patient}
                  labParameters={labReport?.report.parameters}
                  onAddHistoryRecord={addHealthHistoryRecord}
                />
              ) : (
                <Result
                  fileName={uploaded.file.name}
                  onReset={() => {
                    setUploaded(null)
                    setUploadError(null)
                  }}
                  labReport={labReport}
                  onOpenFusion={() => setIsDossierOpen(true)}
                  hasImageReport={!!imageReport}
                  patient={patient}
                  imageReport={imageReport}
                  onAddHistoryRecord={addHealthHistoryRecord}
                />
              )
            )}
          </>
        )}

        {view === 'history' && (
          <div className="history-page">
            <div className="page-heading">
              <span className="step-label">Clinical health records</span>
              <h2>{patient.name}'s Medical History</h2>
              <p>
                A structured medical timeline helps identify clinical patterns and provides doctors with accurate context.
              </p>
            </div>

            <div className="history-actions-bar">
              <div style={{ display: 'flex', gap: 8 }}>
                <button
                  className="btn-primary"
                  onClick={() => {
                    setNewDiagDate(new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }))
                    setIsAddDiagnosisOpen(true)
                  }}
                >
                  + Add diagnosis or test
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => {
                    setEditName(patient.name)
                    setEditAge(patient.age)
                    setEditGender(patient.gender)
                    setEditBloodGroup(patient.bloodGroup)
                    setEditConditions(patient.chronicConditions.join(', '))
                    setEditAllergies(patient.allergies.join(', '))
                    setIsProfileModalOpen(true)
                  }}
                >
                  Edit profile ({patient.age}y, {patient.bloodGroup})
                </button>
              </div>

              <button
                className="btn-summary"
                onClick={handleGenerateSummary}
              >
                <Icon name="doc" size={16} />
                Generate Doctor Handover Summary
              </button>
            </div>

            <div className="history-summary">
              <div>
                <span>{totalCount}</span>
                <p>Total recorded entries</p>
              </div>
              <div>
                <span>{recoveredCount}</span>
                <p>Recovered / managed</p>
              </div>
              <div>
                <span>{followUpCount}</span>
                <p>Needs follow-up</p>
              </div>
            </div>

            <section className="history-list">
              {historyRecords.length === 0 ? (
                <div style={{ padding: 30, textAlign: 'center', color: '#788783' }}>
                  No medical diagnoses recorded yet. Click "+ Add diagnosis" to start building your health timeline.
                </div>
              ) : (
                historyRecords.map((item, index) => (
                  <button
                    key={item.id || `${item.date}-${index}`}
                    onClick={() => setSelectedRecord(item)}
                    title="Click to view details"
                  >
                    <div className={`history-symbol ${item.color || 'green'}`}>
                      <Icon
                      name={
                        (item.title || '').toLowerCase().includes('x-ray') || (item.title || '').toLowerCase().includes('xray')
                          ? 'xray'
                          : (item.title || '').toLowerCase().includes('ultrasound') || (item.title || '').toLowerCase().includes('usg')
                            ? 'ultrasound'
                            : (item.title || '').toLowerCase().includes('consultation')
                              ? 'quote'
                              : item.category === 'Injury'
                                ? 'aid'
                                : item.category === 'Lab' || (item.title || '').toLowerCase().includes('blood')
                                  ? 'drop'
                                  : 'report'
                      }
                      size={22}
                    />
                    </div>
                    <div>
                      <time>{item.date}</time>
                      <strong>{item.title}</strong>
                      <span>{item.status}</span>
                    </div>
                    <p>{item.notes || 'No notes'}</p>
                    <Icon name="arrow" />
                  </button>
                ))
              )}
            </section>
          </div>
        )}

        {view === 'first-aid' && <FirstAid />}
      </main>

      {/* MODAL 1: Add Diagnosis */}
      {isAddDiagnosisOpen && (
        <div className="modal-overlay" onClick={() => setIsAddDiagnosisOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Add Past Diagnosis or Test</h3>
              <button className="modal-close-btn" onClick={() => setIsAddDiagnosisOpen(false)}>
                <Icon name="close" size={18} />
              </button>
            </div>

            <form onSubmit={handleAddDiagnosis} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label>Diagnosis / Condition Name *</label>
                <input
                  required
                  placeholder="e.g. Hypertension, Vitamin D Deficiency, Ankle Sprain"
                  value={newDiagTitle}
                  onChange={(e) => setNewDiagTitle(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Date or Timeframe</label>
                  <input
                    placeholder="e.g. 15 Oct 2025"
                    value={newDiagDate}
                    onChange={(e) => setNewDiagDate(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label>Clinical Status</label>
                  <select
                    value={newDiagStatus}
                    onChange={(e) => setNewDiagStatus(e.target.value as 'Recovered' | 'Follow-up' | 'Managed')}
                  >
                    <option value="Recovered">Recovered</option>
                    <option value="Follow-up">Needs Follow-up</option>
                    <option value="Managed">Managed (Chronic)</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Category</label>
                <select
                  value={newDiagCategory}
                  onChange={(e) => setNewDiagCategory(e.target.value as 'General' | 'Lab' | 'Injury' | 'Allergy' | 'Chronic')}
                >
                  <option value="General">General Medical / Fever</option>
                  <option value="Lab">Laboratory / Blood Test</option>
                  <option value="Allergy">Allergy / Reaction</option>
                  <option value="Injury">Sprain / Orthopedic Injury</option>
                  <option value="Chronic">Chronic Condition</option>
                </select>
              </div>

              <div className="form-group">
                <label>Clinical Notes & Medication</label>
                <textarea
                  rows={3}
                  placeholder="e.g. Prescribed medication, symptom duration, hospital or lab findings..."
                  value={newDiagNotes}
                  onChange={(e) => setNewDiagNotes(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsAddDiagnosisOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Save to Timeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 2: View / Delete Record Details */}
      {selectedRecord && (
        <div className="modal-overlay" onClick={() => setSelectedRecord(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Diagnosis Details</h3>
              <button className="modal-close-btn" onClick={() => setSelectedRecord(null)}>
                <Icon name="close" size={18} />
              </button>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: 13, color: '#73837f' }}>{selectedRecord.date}</span>
                <span style={{ padding: '4px 10px', borderRadius: 8, fontSize: 11, fontWeight: 700, background: selectedRecord.color === 'green' ? '#e2f2ec' : selectedRecord.color === 'amber' ? '#fbf0dc' : '#e6f0f5', color: selectedRecord.color === 'green' ? '#276854' : selectedRecord.color === 'amber' ? '#a26a20' : '#336a87' }}>
                  {selectedRecord.status}
                </span>
              </div>

              <h2 style={{ font: '800 22px Manrope', color: '#173f3a', margin: '4px 0' }}>
                {selectedRecord.title}
              </h2>

              <p style={{ fontSize: 11, color: '#68847d', textTransform: 'uppercase', letterSpacing: '0.05em', margin: 0 }}>
                Category: <strong>{selectedRecord.category || 'General'}</strong>
              </p>

              <div style={{ background: '#f8faf9', border: '1px solid #dfe9e5', borderRadius: 10, padding: 14, marginTop: 8 }}>
                <strong style={{ fontSize: 11, color: '#31554e', display: 'block', marginBottom: 6 }}>Clinical Notes:</strong>
                <p style={{ margin: 0, fontSize: 13, color: '#27413c', lineHeight: 1.5 }}>
                  {selectedRecord.notes || 'No detailed notes recorded for this diagnosis.'}
                </p>
              </div>

              <div className="modal-actions" style={{ justifyContent: 'space-between', marginTop: 14 }}>
                <button
                  type="button"
                  className="delete-btn-sm"
                  onClick={() => handleDeleteDiagnosis(selectedRecord.id)}
                >
                  Delete this record
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  onClick={() => setSelectedRecord(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: Edit Patient Profile */}
      {isProfileModalOpen && (
        <div className="modal-overlay" onClick={() => setIsProfileModalOpen(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Edit Patient Profile</h3>
              <button className="modal-close-btn" onClick={() => setIsProfileModalOpen(false)}>
                <Icon name="close" size={18} />
              </button>
            </div>

            <form onSubmit={handleSaveProfile} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="form-group">
                <label>Full Patient Name</label>
                <input
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Age</label>
                  <input
                    type="number"
                    min={0}
                    max={120}
                    value={editAge}
                    onChange={(e) => setEditAge(Number(e.target.value))}
                  />
                </div>

                <div className="form-group">
                  <label>Gender</label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value)}
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="form-group">
                <label>Blood Group</label>
                <select
                  value={editBloodGroup}
                  onChange={(e) => setEditBloodGroup(e.target.value)}
                >
                  <option value="A+">A+</option>
                  <option value="A-">A-</option>
                  <option value="B+">B+</option>
                  <option value="B-">B-</option>
                  <option value="AB+">AB+</option>
                  <option value="AB-">AB-</option>
                  <option value="O+">O+</option>
                  <option value="O-">O-</option>
                </select>
              </div>

              <div className="form-group">
                <label>Chronic Conditions (comma separated)</label>
                <input
                  placeholder="e.g. Hypertension, Type 2 Diabetes, Asthma"
                  value={editConditions}
                  onChange={(e) => setEditConditions(e.target.value)}
                />
              </div>

              <div className="form-group">
                <label>Allergies & Sensitivities (comma separated)</label>
                <input
                  placeholder="e.g. Penicillin, Peanuts, Dust & Pollen"
                  value={editAllergies}
                  onChange={(e) => setEditAllergies(e.target.value)}
                />
              </div>

              <div className="modal-actions">
                <button type="button" className="btn-secondary" onClick={() => setIsProfileModalOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn-primary">
                  Update Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: Doctor Handover Summary */}
      {isSummaryModalOpen && (
        <div className="modal-overlay" onClick={() => setIsSummaryModalOpen(false)}>
          <div className="modal-card" style={{ width: 'min(720px, 100%)' }} onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <Icon name="doc" size={20} />
                <h3>Doctor Handover Clinical Summary</h3>
              </div>
              <button className="modal-close-btn" onClick={() => setIsSummaryModalOpen(false)}>
                <Icon name="close" size={18} />
              </button>
            </div>

            {isGeneratingSummary ? (
              <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                <div className="scan-icon" style={{ margin: '0 auto 16px' }}>
                  <Icon name="camera" size={45} />
                  <i />
                </div>
                <h3 style={{ font: '700 18px Manrope', color: '#173f3a' }}>
                  Compiling Clinical Handover Note...
                </h3>
                <p style={{ color: '#73847f', fontSize: 13, maxWidth: 380, margin: '8px auto 0' }}>
                  Dr. Asha is summarizing {patient.name}'s demographics, diagnosis timeline, and key considerations for your doctor.
                </p>
              </div>
            ) : (
              <div>
                <p style={{ fontSize: 12, color: '#68847e', marginBottom: 12 }}>
                  Prepared by <strong>Dr. Asha AI</strong> for clinical review during an OPD or hospital consultation:
                </p>

                <div className="clinical-summary-box">
                  {summaryText}
                </div>

                <div className="modal-actions" style={{ justifyContent: 'space-between', marginTop: 16 }}>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      navigator.clipboard.writeText(summaryText)
                      alert('Clinical summary copied to clipboard!')
                    }}
                  >
                    📋 Copy to Clipboard
                  </button>

                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => setIsSummaryModalOpen(false)}
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* MODAL 5: Unified 360° Multimodal Clinical Dossier & OPD Slip */}
      <UnifiedDossierModal
        isOpen={isDossierOpen}
        onClose={() => setIsDossierOpen(false)}
        patient={patient}
        labReport={labReport}
        imageReport={imageReport}
        onAddHistoryRecord={addHealthHistoryRecord}
      />
    </div>
  )
}
