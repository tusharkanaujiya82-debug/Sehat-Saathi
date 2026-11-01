import { useEffect, useRef, useState, type ReactNode } from 'react'

type UploadKind = 'X-ray' | 'Ultrasound' | 'Lab report' | 'Blood test'
type View = 'check' | 'history' | 'first-aid'

const history = [
  { date: '12 Jun 2025', title: 'Seasonal viral fever', status: 'Recovered', color: 'green' },
  { date: '03 Feb 2025', title: 'Vitamin D deficiency', status: 'Follow-up', color: 'amber' },
  { date: '18 Aug 2024', title: 'Mild ankle sprain', status: 'Recovered', color: 'green' },
  { date: '07 Jan 2024', title: 'Allergic rhinitis', status: 'Managed', color: 'blue' },
]

const uploadTypes: { type: UploadKind; icon: string; accept: string }[] = [
  { type: 'X-ray', icon: 'xray', accept: 'image/*,.dcm' },
  { type: 'Ultrasound', icon: 'ultrasound', accept: 'image/*,.dcm' },
  { type: 'Lab report', icon: 'report', accept: 'image/*,.pdf' },
  { type: 'Blood test', icon: 'drop', accept: 'image/*,.pdf' },
]

function Icon({ name, size = 20 }: { name: string; size?: number }) {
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
  }
  return <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{paths[name]}</svg>
}

function Doctor({ compact = false, speaking = false }: { compact?: boolean; speaking?: boolean }) {
  return (
    <>
    <style>{`
      .doctor-avatar { animation: asha-idle 3.2s ease-in-out infinite; transform-origin: 50% 85%; }
      .doctor-avatar.speaking { animation: asha-speaking .55s ease-in-out infinite alternate; }
      .doctor-mouth { transform-box: fill-box; transform-origin: center; }
      .doctor-avatar.speaking .doctor-mouth { animation: asha-mouth .18s ease-in-out infinite alternate; }
      .doctor-eye { transform-box: fill-box; transform-origin: center; animation: asha-blink 5s infinite; }
      @keyframes asha-idle { 0%,100% { transform: translateY(0) rotate(0); } 50% { transform: translateY(-3px) rotate(.6deg); } }
      @keyframes asha-speaking { from { transform: translateY(0) rotate(-.5deg); } to { transform: translateY(-2px) rotate(.5deg); } }
      @keyframes asha-mouth { from { transform: scaleY(.35); } to { transform: scaleY(1.35); } }
      @keyframes asha-blink { 0%, 46%, 49%, 100% { transform: scaleY(1); } 47.5% { transform: scaleY(.12); } }
      @media (prefers-reduced-motion: reduce) { .doctor-avatar, .doctor-eye, .doctor-mouth { animation: none !important; } }
    `}</style>
    <div className={`doctor ${compact ? 'doctor-compact' : ''}`} aria-label={speaking ? 'Dr. Asha is speaking' : 'Friendly virtual doctor'}>
      <svg className={`doctor-avatar ${speaking ? 'speaking' : ''}`} viewBox="0 0 180 220">
        <path d="M42 210v-54c0-27 21-45 48-45s48 18 48 45v54" fill="#F8FAF9" stroke="#244C48" strokeWidth="4" />
        <path d="M90 112 75 132l15 18 15-18-15-20Z" fill="#D9F272" stroke="#244C48" strokeWidth="3" />
        <path d="M57 123c8 39 8 61 6 87M123 123c-8 39-8 61-6 87" fill="none" stroke="#C8D8D4" strokeWidth="3" />
        <circle cx="90" cy="70" r="43" fill="#BF7B55" stroke="#244C48" strokeWidth="4" />
        <path d="M50 65c0-30 19-49 44-49 27 0 41 20 40 48-11-1-19-9-23-22-14 14-34 21-61 23Z" fill="#3D2B28" />
        <path d="M55 69c-8-7-14 0-10 10 2 6 7 9 12 8M125 69c8-7 14 0 10 10-2 6-7 9-12 8" fill="#BF7B55" stroke="#244C48" strokeWidth="3" />
        <circle className="doctor-eye" cx="74" cy="72" r="3.5" fill="#243A38" /><circle className="doctor-eye" cx="106" cy="72" r="3.5" fill="#243A38" />
        <path className="doctor-mouth" d="M79 91c8 7 16 7 23 0" fill="none" stroke="#713F37" strokeWidth="3" strokeLinecap="round" />
        <path d="M65 119c-12 7-15 22-11 38 5 20 20 20 23 5M115 119c12 7 15 22 11 38-5 20-20 20-23 5" fill="none" stroke="#244C48" strokeWidth="4" />
        <circle cx="77" cy="163" r="8" fill="#9DB9B2" stroke="#244C48" strokeWidth="3" />
      </svg>
    </div>
    </>
  )
}

function UploadArea({ onFile }: { onFile: (file: File, kind: UploadKind) => void }) {
  const [kind, setKind] = useState<UploadKind>('X-ray')
  const inputRef = useRef<HTMLInputElement>(null)
  const current = uploadTypes.find((item) => item.type === kind)!

  return (
    <section className="upload-card">
      <div className="upload-intro">
        <span className="step-label">Step 1 of 2</span>
        <h2>What would you like me to review?</h2>
        <p>Upload a clear scan or report. Your files stay private and are only used for this health check.</p>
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
        <small>Tap the camera to choose a file</small>
        <span className="browse"><Icon name="upload" size={16} />Choose file</span>
      </button>
      <input
        ref={inputRef}
        className="file-input"
        type="file"
        accept={current.accept}
        capture="environment"
        onChange={(event) => event.target.files?.[0] && onFile(event.target.files[0], kind)}
      />
      <div className="privacy-line"><Icon name="shield" size={15} />Secure upload · PNG, JPG, PDF or DICOM · Maximum 20 MB</div>
    </section>
  )
} 
function DoctorChat() {
  const [message, setMessage] = useState('')
  const [expanded, setExpanded] = useState(false)
  const [speaking, setSpeaking] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const [lastReply, setLastReply] = useState(
    'Namaste! Main Dr. Asha hoon. Aap mujhe bata sakte hain ki aapko kya takleef ho rahi hai?'
  )

  const [messages, setMessages] = useState([
    {
      from: 'asha',
      text: 'Namaste! Main Dr. Asha hoon. Aap mujhe bata sakte hain ki aapko kya takleef ho rahi hai?'
    }
  ])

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

    setExpanded(true)
    setMessage('')

    setMessages((items) => [
      ...items,
      { from: 'user', text }
    ])

    setIsLoading(true)

    try {
      const response = await fetch('http://localhost:8000/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          message: text
        })
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(
          data.detail || 'Unable to connect with Dr. Asha.'
        )
      }

      const reply = data.reply

      if (typeof reply !== 'string' || !reply.trim()) {
        throw new Error('Dr. Asha returned an empty response.')
      }

      setMessages((items) => [
        ...items,
        { from: 'asha', text: reply }
      ])

      speak(reply)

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
        <span className={`online-dot ${speaking ? 'speaking-dot' : ''}`} />
        <strong>Chat with Dr. Asha</strong>
        <small>
          {speaking
            ? 'Speaking...'
            : isLoading
              ? 'Thinking...'
              : expanded
                ? 'Hinglish voice guide'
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
      </div>

      <div className="chat-messages">
        {messages.map((item, index) => (
          <p
            key={`${item.from}-${index}`}
            className={item.from}
          >
            {item.text}
          </p>
        ))}

        {isLoading && (
          <p className="asha">Dr. Asha is thinking...</p>
        )}
      </div>

      <div className="chat-input">
        <input
          value={message}
          onChange={(event) => setMessage(event.target.value)}
          onKeyDown={(event) => event.key === 'Enter' && send()}
          placeholder="Apne symptoms batayein..."
          aria-label="Message Dr. Asha"
          disabled={isLoading}
        />

        <button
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
            <small>AI health guide</small>
          </div>
        </div>

        <div className="full-chat-content">
          <aside className="full-doctor-panel">
            <Doctor compact speaking={speaking} />
            <span>Dr. Asha</span>
            <h2>
              {speaking
                ? 'Aapki baat sun rahi hoon...'
                : 'Main aapki kaise madad kar sakti hoon?'}
            </h2>
            <p>
              Apne symptoms apne words mein share karein.
              Main aapki information samajhne aur next steps
              organize karne mein madad karungi.
            </p>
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
          aria-label="Return to start interface"
        >
          <Icon name="arrow" size={23} />
          <span>Back to start</span>
        </button>
      </div>
    )
  }

  return (
    <div className="doctor-chat-launch">
      <div className="launch-doctor">
        <Doctor compact speaking={speaking} />
        <span>Dr. Asha</span>
        <small>{speaking ? 'Speaking...' : 'Hinglish voice'}</small>
      </div>

      {chatPanel}
    </div>
  )
}


function Result({ fileName, onReset }: { fileName: string; onReset: () => void }) {
  const [serious, setSerious] = useState(false)

  if (serious) {
    return (
      <section className="emergency-result">
        <div className="warning-pulse"><Icon name="alert" size={48} /></div>
        <span>Urgent warning</span>
        <h2>Go to a hospital now</h2>
        <p>Your symptoms may need immediate in-person medical attention. Do not wait for online guidance or try home remedies.</p>
        <div className="emergency-actions">
          <a href="tel:112">Call emergency services · 112</a>
          <button onClick={() => setSerious(false)}>View non-emergency example</button>
        </div>
        <small>If you have chest pain, severe breathing difficulty, fainting, confusion, heavy bleeding, weakness on one side, or blue lips, seek emergency care immediately.</small>
      </section>
    )
  }

  return (
    <div className="result-wrap">
      <div className="result-top">
        <div><span className="step-label">Health guidance ready</span><h2>Your care summary</h2><p>Based on <strong>{fileName}</strong> and the information provided.</p></div>
        <button onClick={onReset}>Upload another</button>
      </div>

      <div className="doctor-message">
        <Doctor compact />
        <div className="speech">
          <span>Dr. Asha says</span>
          <p>“The most important thing is to rest, hydrate, and watch your breathing. If symptoms become severe, please go to a hospital.”</p>
        </div>
      </div>

      <section className="diagnosis-card">
        <div className="section-number">01</div>
        <div>
          <span className="kicker">Possible diagnosis</span>
          <h3>What I think your problem may be</h3>
          <div className="diagnosis-answer">
            <div className="diagnosis-icon"><Icon name="xray" size={28} /></div>
            <div><strong>Possible mild lower respiratory infection</strong><p>The uploaded image and reported symptoms can be consistent with an infection. This is not a confirmed diagnosis.</p></div>
            <b>72% match</b>
          </div>
        </div>
      </section>

      <section className="doctor-decision">
        <div><span className="kicker">Should you go to a doctor?</span><h3>Yes — book an appointment within 24 hours</h3><p>A doctor should confirm the finding and decide whether any tests or medicines are needed.</p></div>
        <div className="yes-badge"><Icon name="check" size={28} /><strong>YES</strong><span>Within 24h</span></div>
      </section>

      <section className="care-card">
        <div className="care-heading"><div className="section-number">02</div><div><span className="kicker">My prescription & care plan</span><h3>Supportive home care</h3></div></div>
        <div className="nuskhe-note"><Icon name="shield" size={20} /><p><strong>Safe Indian nuskhe</strong>These suggestions support comfort and recovery; they do not replace prescribed treatment. Check allergies and health conditions first.</p></div>
        <div className="food-columns">
          <div className="do-list"><h4><Icon name="check" size={17} />Best foods for recovery</h4><ul><li>Warm moong dal khichdi</li><li>Vegetable soup and dal</li><li>Haldi milk, if tolerated</li><li>Warm water and ORS</li><li>Vitamin-C-rich fruits</li></ul></div>
          <div className="avoid-list"><h4><Icon name="close" size={17} />What to avoid</h4><ul><li>Deep-fried and very spicy food</li><li>Smoking and alcohol</li><li>Unprescribed antibiotics</li><li>Heavy exercise or breath-holding</li><li>Very cold drinks if irritating</li></ul></div>
        </div>
      </section>

      <section className="diet-card">
        <div className="card-title"><Icon name="food" /><div><span className="kicker">7-day plan</span><h3>Weekly recovery diet</h3></div></div>
        <div className="table-scroll">
          <table>
            <thead><tr><th>Day</th><th>Breakfast</th><th>Lunch</th><th>Evening</th><th>Dinner</th></tr></thead>
            <tbody>
              <tr><td>Mon</td><td>Oats + banana</td><td>Moong khichdi</td><td>Coconut water</td><td>Dal soup + roti</td></tr>
              <tr><td>Tue</td><td>Poha + fruit</td><td>Rice, dal, lauki</td><td>Warm lemon water</td><td>Vegetable daliya</td></tr>
              <tr><td>Wed</td><td>Idli + sambar</td><td>Curd rice*</td><td>Papaya</td><td>Soup + paneer</td></tr>
              <tr><td>Thu</td><td>Upma + nuts</td><td>Roti, dal, sabzi</td><td>Chaas*</td><td>Soft khichdi</td></tr>
              <tr><td>Fri–Sun</td><td>Repeat light meals</td><td>Dal + vegetables</td><td>Fruit / fluids</td><td>Soup + protein</td></tr>
            </tbody>
          </table>
        </div>
        <small>*Avoid dairy if it worsens symptoms or if you are intolerant.</small>
      </section>

      <section className="movement-card">
        <div className="card-title"><Icon name="exercise" /><div><span className="kicker">Movement & recovery</span><h3>Gentle exercises and yoga</h3></div></div>
        <div className="movement-grid">
          <div><span>01</span><strong>Diaphragmatic breathing</strong><p>5 slow breaths, 3 times daily. Stop if dizzy.</p></div>
          <div><span>02</span><strong>Short indoor walk</strong><p>5–10 minutes only if fever-free and comfortable.</p></div>
          <div><span>03</span><strong>Supported sukhasana</strong><p>Sit comfortably and breathe normally for 3 minutes.</p></div>
        </div>
        <p className="movement-warning"><Icon name="alert" size={16} />Avoid kapalbhati, intense pranayama, inversions, running, and heavy lifting until recovered.</p>
      </section>

      <section className="motivation-card">
        <Icon name="quote" size={31} />
        <div><span>A note for you</span><p>Recovery is not a race. Small steps, good rest, and timely care will move you forward.</p></div>
      </section>

      <button className="serious-demo" onClick={() => setSerious(true)}><Icon name="alert" size={17} />Preview serious-case warning</button>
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
  const burnInputRef = useRef<HTMLInputElement>(null)

  const analyzeBurn = (file: File) => {
    setBurnFile(file.name)
    setBurnAnalyzing(true)
    setBurnDegree(null)
    window.setTimeout(() => {
      setBurnAnalyzing(false)
      setBurnDegree(2)
    }, 1100)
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
      <div className="cpr-layout">
        <section className="cpr-visual">
          {activeAid === 'CPR' ? (
            <>
              <div className="pov-controls">
                <span><Icon name="eye" size={14} />View</span>
                {(['Front', 'Side', 'Top'] as const).map((pov) => <button key={pov} className={cprPov === pov ? 'active' : ''} onClick={() => setCprPov(pov)}>{pov}</button>)}
              </div>
              <div className="drsabcd-strip" aria-label="CPR response sequence">
                {[
                  ['D', 'Danger'], ['R', 'Response'], ['S', 'Send'], ['A', 'Airway'], ['B', 'Breathing'], ['C', 'CPR'], ['D', 'AED'],
                ].map(([letter, label], index) => <span key={label} style={{ '--order': index } as React.CSSProperties}><b>{letter}</b><small>{label}</small></span>)}
              </div>
              <div className={`cpr-animation pov-${cprPov.toLowerCase()} ${playing ? 'playing' : ''}`}>
                <div className="body-figure"><span className="head" /><span className="body" /></div>
                <div className="pump-target"><span /><i>Place hands here</i></div>
                <div className="hands"><span /><span /></div>
                <div className="compression-lines"><i /><i /><i /></div>
              </div>
              <button onClick={() => setPlaying(!playing)}><Icon name="play" size={17} />{playing ? 'Pause animation' : 'Play animation'}</button>
            </>
          ) : activeAid === 'Bleeding' ? (
            <div className="bleeding-workflow">
              {!bleedingLevel ? (
                <div className="severity-question">
                  <span className="aid-scene-label">First, assess the bleeding</span>
                  <h3>How severe is the bleeding?</h3>
                  <p>Choose the closest description to see the correct first aid.</p>
                  <button className="severe" onClick={() => setBleedingLevel('severe')}><Icon name="alert" /><span><strong>Severe bleeding</strong>Spurting, pooling, or soaking cloth rapidly</span></button>
                  <button onClick={() => setBleedingLevel('minor')}><Icon name="drop" /><span><strong>Minor bleeding</strong>Small cut with slow, controlled bleeding</span></button>
                </div>
              ) : (
                <div className={`aid-scene aid-scene-bleeding ${bleedingLevel}`}>
                  <button className="change-choice" onClick={() => setBleedingLevel(null)}>Change severity</button>
                  <span className="aid-scene-label">{bleedingLevel === 'severe' ? 'Life-threatening limb bleeding' : 'Minor bleeding'}</span>
                  <div className="wound-arm"><i /></div>
                  {bleedingLevel === 'severe' ? (
                    <div className="tourniquet-demo">
                      <span className="cloth-band" /><span className="knot-loop knot-left" /><span className="knot-loop knot-right" />
                      <span className="windlass"><i /></span><b>Twist to tighten</b>
                      <div className="tourniquet-stages"><i>1 · Wrap</i><i>2 · Knot</i><i>3 · Twist</i></div>
                    </div>
                  ) : (
                    <div className="pressure-pad"><Icon name="check" size={28} /></div>
                  )}
                  <p>{bleedingLevel === 'severe' ? 'Use a commercial tourniquet if available' : 'Press firmly with clean gauze'}</p>
                </div>
              )}
            </div>
          ) : activeAid === 'Burns' ? (
            <div className="burn-workflow">
              {!burnFile ? (
                <div className="burn-upload">
                  <span className="aid-scene-label">AI burn check</span>
                  <div className="burn-camera"><Icon name="camera" size={37} /></div>
                  <h3>Upload a clear photo of the burn</h3>
                  <p>Photos cannot confirm burn depth, but can help identify visible warning signs.</p>
                  <button onClick={() => burnInputRef.current?.click()}><Icon name="upload" size={16} />Choose burn photo</button>
                  <input ref={burnInputRef} type="file" accept="image/*" capture="environment" onChange={(event) => event.target.files?.[0] && analyzeBurn(event.target.files[0])} />
                </div>
              ) : burnAnalyzing ? (
                <div className="burn-analyzing"><div><Icon name="camera" size={38} /><i /></div><h3>Checking visible burn signs</h3><p>{burnFile}</p></div>
              ) : (
                <div className={`aid-scene aid-scene-burns degree-${burnDegree}`}>
                  <button className="change-choice" onClick={() => { setBurnFile(null); setBurnDegree(null) }}>Upload another</button>
                  <span className="aid-scene-label">AI estimate · needs clinician confirmation</span>
                  <div className="degree-result"><span>Likely</span><strong>{burnDegree === 1 ? '1st' : burnDegree === 2 ? '2nd' : '3rd'} degree</strong><small>{burnDegree === 1 ? 'Red, painful, dry skin' : burnDegree === 2 ? 'Blistering, moist, very painful' : 'White/charred, possibly numb'}</small></div>
                  {burnDegree === 1 ? (
                    <div className="first-degree-animation">
                      <div className="water-stream"><i /><i /><i /></div><div className="burn-hand"><span /><i /></div>
                      <div className="burn-care-cycle">
                        <span><b>1</b>Remove jewellery</span><span><b>2</b>Cool 20 minutes</span><span><b>3</b>Apply moisturiser</span><span><b>4</b>Consider pain relief</span>
                      </div>
                    </div>
                  ) : (
                    <div className="burn-emergency-animation">
                      <div className="emergency-beacon"><Icon name="alert" size={30} /></div>
                      <div className="hospital-building"><span>EMERGENCY</span><b>+</b><i /><i /></div>
                      <div className="no-ice-symbol"><span>ICE</span><i /></div>
                      <strong>Go to the nearest emergency room</strong>
                      <small>Call emergency medical help immediately</small>
                    </div>
                  )}
                  <p>{burnDegree === 1 ? 'Cool under running water for 20 minutes—never use ice or butter' : 'Do not apply ice or very cold water'}</p>
                  <div className="degree-picker">Example type: {[1, 2, 3].map((degree) => <button key={degree} className={burnDegree === degree ? 'active' : ''} onClick={() => setBurnDegree(degree as 1 | 2 | 3)}>{degree}°</button>)}</div>
                </div>
              )}
            </div>
          ) : (
            <div className={`aid-scene aid-scene-${activeAid.toLowerCase()}`}>
              <span className="aid-scene-label">{guide.subtitle}</span>
              {activeAid === 'Sprain' && <>
                <div className="rice-animation">
                  <div className="rice-step rest"><b>R</b><span className="rest-leg" /><small>Rest</small></div>
                  <div className="rice-step ice"><b>I</b><span className="rice-ice">COLD</span><small>Ice</small></div>
                  <div className="rice-step compress"><b>C</b><span className="wrapped-ankle"><i /><i /><i /></span><small>Compress</small></div>
                  <div className="rice-step elevate"><b>E</b><span className="elevated-leg" /><span className="pillow" /><small>Elevate</small></div>
                </div>
                <p>Rest · Ice · Compress · Elevate</p>
              </>}
            </div>
          )}
          <div className="cpr-rate"><strong>{guide.rate}</strong><span>{guide.unit}</span></div>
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

  const onFile = (file: File, kind: UploadKind) => {
    setAnalyzing(true)
    window.setTimeout(() => {
      setUploaded({ file, kind })
      setAnalyzing(false)
    }, 1100)
  }

  return (
    <div className="app">
      <header className="header">
        <button className="logo" onClick={() => setView('check')}><span><Icon name="shield" size={23} /></span><div><strong>Sehat Saathi</strong><small>AI health guide</small></div></button>
        <nav>
          <button className={view === 'check' ? 'active' : ''} onClick={() => setView('check')}><Icon name="home" size={18} />Health check</button>
          <button className={view === 'history' ? 'active' : ''} onClick={() => setView('history')}><Icon name="history" size={18} />My history</button>
          <button className={view === 'first-aid' ? 'active' : ''} onClick={() => setView('first-aid')}><Icon name="aid" size={18} />First aid</button>
        </nav>
        <div className="profile"><span>AS</span><div><strong>Arjun Sharma</strong><small>Personal profile</small></div></div>
      </header>

      <main>
        {view === 'check' && (
          <>
            {!uploaded && !analyzing && (
              <div className="check-layout">
                <aside className="welcome-panel">
                  <div className="welcome-copy"><span className="eyebrow">Your AI health companion</span><h1>Let’s understand what’s going on.</h1><p>Upload a medical image or report. I’ll explain it in simple language and help you decide the next step.</p></div>
                  <div className="chat-intro">Namaste! Start a conversation or upload a medical report for a structured health summary.</div>
                  <DoctorChat />
                  <div className="safety-note"><Icon name="shield" size={18} /><p><strong>Guidance, not diagnosis</strong>Always consult a qualified doctor for medical decisions.</p></div>
                </aside>
                <UploadArea onFile={onFile} />
                <aside className="history-bar">
                  <div className="history-title"><div><span>Health timeline</span><h3>Your history</h3></div><button onClick={() => setView('history')}>View all</button></div>
                  <p className="history-context">Past diagnoses help the AI notice possible connections.</p>
                  <div className="timeline">
                    {history.slice(0, 3).map((item) => <div key={item.date}><i className={item.color} /><time>{item.date}</time><strong>{item.title}</strong><span>{item.status}</span></div>)}
                  </div>
                  <button className="add-history">+ Add past diagnosis</button>
                </aside>
              </div>
            )}
            {analyzing && <div className="analyzing"><div className="scan-icon"><Icon name="camera" size={55} /><i /></div><h2>Reviewing your upload</h2><p>Dr. Asha is looking for important details and checking them against your health history.</p><div className="loading-bar"><span /></div></div>}
            {uploaded && !analyzing && <Result fileName={uploaded.file.name} onReset={() => setUploaded(null)} />}
          </>
        )}

        {view === 'history' && (
          <div className="history-page">
            <div className="page-heading"><span className="step-label">Health timeline</span><h2>Your diagnosis history</h2><p>A complete history helps identify patterns and gives your doctor better context.</p></div>
            <div className="history-summary"><div><span>4</span><p>Past diagnoses</p></div><div><span>3</span><p>Recovered / managed</p></div><div><span>1</span><p>Needs follow-up</p></div></div>
            <section className="history-list">
              {history.map((item, index) => <button key={item.date}><div className={`history-symbol ${item.color}`}><Icon name={index === 2 ? 'aid' : index === 1 ? 'drop' : 'report'} /></div><div><time>{item.date}</time><strong>{item.title}</strong><span>{item.status}</span></div><p>{index === 0 ? 'Fever and cough · 5 days' : index === 1 ? 'Detected in routine blood test' : index === 2 ? 'Sports injury · Right ankle' : 'Seasonal allergies'}</p><Icon name="arrow" /></button>)}
            </section>
          </div>
        )}
        {view === 'first-aid' && <FirstAid />}
      </main>
    </div>
  )
}
