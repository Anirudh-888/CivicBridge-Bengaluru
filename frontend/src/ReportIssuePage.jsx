import { useState, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { submitReport } from './api/client'
import './hb-pages.css'

const WARDS = ["Kempegowda Ward", "Chowdeswari Ward", "Someshwara Ward", "Atturu Layout", "Yelahanka Satellite Town", "Shettihalli", "Mallasandra", "Mattikere", "Aramane Nagara", "Malleswaram", "Chanakya", "Peenya", "Nelagadderanahalli", "Nandini Layout", "Marappana Palya", "Subramanya Nagar", "Kadu Malleshwara", "Rajamahal Guttahalli", "New Bayappanahalli", "Dattatreya Temple", "Subhash Nagar", "Gayithri Nagar", "Hegganahalli", "Sunkadakatte", "Vijayanagara Krishnadevaraya", "Shankar Matt", "Shakthi Ganapathi Nagar", "Vrisabhavathi Nagar", "Kamakshipalya", "Basaveshwara Nagar", "Shivanagara", "Rajaji Nagar", "Sriramamandir", "Prakash Nagar", "Dayananda Nagar", "Okalipuram", "Gandhinagar", "Bharathi Nagar", "Ulsoor", "Hoysala Nagar", "Konena Agrahara", "Chickpete", "Cottonpete", "Binnipete", "Kengeri", "Basavanagudi", "Srinivasa Nagar", "Srinagar", "Girinagar", "Bande Mutt", "Kudlu", "Hudi", "Bellanduru", "Marathahalli", "Garudachar Playa", "New Thippasandra", "Jalakanteshwara Nagara", "Nagapura", "Jai Maruthinagara", "Puneet Rajkumar", "Sampangiram Nagar", "Old Thippasandra", "Jeevanbhima Nagar", "Veeramadakari", "HAL Airport", "Lakshmi Devi Nagar", "Doddagollarahatti", "Ullal", "T Dasarahalli", "Chokkasandra", "Rajagopal Nagar", "Rajeshwari Nagar", "Ranadheera Kanteerava", "Veera Sindhura Lakshamana", "Sir M. Vishweshwaraiah", "Nalvadi Krishnaraja Wadior Park", "Chatrapati Shivaji", "Jnana Bharathi", "Rajarajeshwari Nagar", "C V Raman Nagar", "Lal Bahadur Nagar", "Hanumanth Nagar", "Mahalakshimpuram", "Vidyapeeta ward", "Katriguppe", "Anjanapura", "Shantala Nagar", "Yediyur", "Jagajivanaram Nagar", "Subramanyapura", "Ibluru", "Naganathapura", "Chamundi Nagara", "Hulimavu", "Devaraj Urs Nagar", "Puttenahalli - Sarakki Lake", "Jogupalya", "Domlur", "RBI layout", "Attiguppe", "Bapuji Nagar", "Kanneshwara Rama", "Padarayanapura", "Yelachenahalli", "J P Park", "Chalavadipalya", "Devarachikkanahalli", "Vijayanagar", "Mangammanapalya", "Konanakunte", "Arakere", "Jaraganahalli", "Chunchaghatta", "Agara", "Vikram Nagar", "Gottigere", "Umamaheshwara Ward", "Kumaraswamy Layout", "Kempapura Agrahara", "Adugodi", "Kacharkanahalli", "Ejipura", "HRBR Layout", "Kaval Bairasandra", "Someshwara Nagar", "Ashoka Pillar", "Lakkasandra", "Hombegowda Nagara", "Vishveshwara Puram", "Banasavadi", "Hennur", "Pulikeshinagar", "Kodigehalli", "Jakkuru", "Thanisandra", "Kempapura", "Amrutahalli", "Maruthi Seva Nagar", "Shakambari Nagar", "Sagayarapuram", "Kammanahalli", "Kushal Nagar", "Lingarajapura", "Venkateshpura", "Devara Jeevanahalli", "Muneshwara Nagar", "S K Garden", "Tilak Nagar", "Gurappanapalya", "Byrasandra", "Jakkasandra", "Suddagunte Palya", "Sunkenahalli", "Koramangala", "Kogilu", "Azad Nagar", "Chamrajapet", "Kadugondanahalli", "Whitefield", "Herohalli", "Dodda Bidarakallu", "Vasanthpura", "HSR - Singasandra", "Doddakanahalli", "Hampi Nagar", "Hosahalli", "Avalahalli", "Gali Anjenaya Temple ward", "Veerabhadranagar", "Dharmaraya Swamy Temple Ward", "Sudham Nagara", "Agaram", "AECS Layout", "Dodda Nekkundi", "Kadugodi", "Belathur", "Bommanahalli", "Hongasandra", "Rupenaagrahara", "Bilekhalli", "Vinayakanagar", "Hosakerehalli", "Kamakya Nagar", "Deen Dayalu Ward", "Nagavara", "Kammagondanahalli", "Ramaswamy Palya", "Jayamahal", "Vasanth Nagar", "Madivala", "BTM Layout", "N S Palya", "Radhakrishna Temple Ward", "Sanjaya Nagar", "Vishwanath Nagenahalli", "Hebbala", "Ganga Nagar", "Jayachamarajendra  Nagar", "Manorayanapalya", "Kuvempunagar", "Dodda Bommasandra", "Byatarayanapura", "Vidyaranyapura", "Bagalakunte", "Hagadur", "Varthuru", "Munnekollala", "Sarakki", "J P Nagar", "Horamavu", "Babusab Palya", "Kalkere", "Medahalli", "Ramamurthy Nagara", "Vijinapura", "K R Puram", "Basavanapura", "Devasandra", "A Narayanapura", "Mahadevapura", "Vijnana Nagar", "Begur", "Kalena Agrahara", "Uttarahalli", "Padmanabha Nagar", "Ganesh Mandir ward", "Banashankari Temple ward", "Dr. Raj Kumar Ward", "Agrahara Dasarahalli", "Kaveripura", "Govindaraja Nagar", "Marenahalli", "Maruthi Mandir ward", "Mudalapalya", "Nagarabhavi", "Chandra Layout", "Nayandahalli", "Defence Colony", "Hemmigepura", "Shanthi Nagar", "Neelasandra", "Vannarapete", "Vidyamanyanagar"]

const CATEGORIES = [
  { value: 'POTHOLE',       label: 'Pothole',         labelKn: '\u0c97\u0cc1\u0c82\u0c21\u0cbf' },
  { value: 'GARBAGE',       label: 'Garbage / Waste', labelKn: '\u0ca4\u0ccd\u0caf\u0cbe\u0c9c\u0ccd\u0caf' },
  { value: 'STREETLIGHT',   label: 'Street Light',    labelKn: '\u0cac\u0cc0\u0ca6\u0cbf \u0ca6\u0cc0\u0caa' },
  { value: 'WATER_LEAKAGE', label: 'Water Leakage',   labelKn: '\u0ca8\u0cc0\u0cb0\u0cbf\u0ca8 \u0cb8\u0cc8\u0c95\u0cbf' },
  { value: 'DRAINAGE',      label: 'Drainage',        labelKn: '\u0c9a\u0cb0\u0c82\u0ca1\u0cbf' },
  { value: 'FLOODING',      label: 'Flooding',        labelKn: '\u0caa\u0ccd\u0cb0\u0cb5\u0cbe\u0cb9' },
  { value: 'INFRASTRUCTURE',label: 'Infrastructure',  labelKn: '\u0cae\u0cc2\u0cb2\u0cb8\u0ccc\u0c95\u0cb0\u0ccd\u0caf' },
  { value: 'OTHER',         label: 'Other',           labelKn: '\u0c87\u0ca4\u0cb0' },
]

function SuccessScreen({ refId, onReset }) {
  const navigate = useNavigate()
  return (
    <div style={{ maxWidth: 520, margin: '3rem auto', padding: '0 1.25rem', textAlign: 'center' }}>
      <div style={{
        width: 72, height: 72, borderRadius: '50%',
        background: 'rgba(255,229,0,0.12)', border: '2px solid #FFE500',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        margin: '0 auto 1.25rem', fontSize: '2rem', color: '#FFE500',
      }}>&#10003;</div>
      <h2 style={{ color: '#FFE500', fontSize: '1.35rem', marginBottom: '0.5rem' }}>
        Grievance Submitted!
      </h2>
      <p style={{ color: 'rgba(255,247,232,0.65)', fontSize: '0.9rem', marginBottom: '1.5rem' }}>
        Your report has been registered with BBMP. Use your tracking ID to follow up.
      </p>
      <div style={{
        background: 'rgba(255,229,0,0.08)', border: '2px dashed rgba(255,229,0,0.4)',
        borderRadius: 12, padding: '1.1rem', marginBottom: '1.75rem',
      }}>
        <p style={{ color: 'rgba(255,247,232,0.5)', fontSize: '0.75rem', marginBottom: '0.35rem' }}>
          TRACKING REFERENCE ID
        </p>
        <p style={{ color: '#FFE500', fontSize: '1.6rem', fontWeight: 800, letterSpacing: 2 }}>
          #{refId}
        </p>
        <p style={{ color: 'rgba(255,247,232,0.4)', fontSize: '0.72rem', marginTop: '0.35rem' }}>
          Save this ID to track your grievance status
        </p>
      </div>
      <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center', flexWrap: 'wrap' }}>
        <button className="hb-btn-primary" onClick={() => navigate('/status?ref=' + refId)}>
          Track Status
        </button>
        <button className="hb-btn-ghost" onClick={onReset}>Submit Another</button>
        <button className="hb-btn-ghost" onClick={() => navigate('/')}>Home</button>
      </div>
    </div>
  )
}

export default function ReportIssuePage() {
  const navigate  = useNavigate()
  const fileRef   = useRef()
  const [lang, setLang]     = useState('en')
  const [form, setForm]     = useState({
    category: '', ward: '', title: '', description: '',
    address_text: '', reporter_name: '', reporter_phone: '',
  })
  const [photo, setPhoto]   = useState(null)
  const [preview, setPreview] = useState(null)
  const [errors, setErrors]   = useState({})
  const [submitting, setSub]  = useState(false)
  const [apiError, setApiErr] = useState(null)
  const [refId, setRef]       = useState(null)

  const t = lang === 'en' ? {
    heading: 'Report a Civic Issue',
    sub: 'Bengaluru Municipal Grievance Portal',
    category: 'Category *', ward: 'Ward *', title: 'Issue Title *',
    desc: 'Description', address: 'Location / Landmark',
    name: 'Your Name', phone: 'Mobile Number',
    photo: 'Attach Photo (optional)',
    submit: 'Submit Grievance', submitting: 'Submitting\u2026',
    pickCat: 'Select category', pickWard: 'Select ward',
  } : {
    heading: '\u0ca8\u0cbe\u0c97\u0cb0\u0cbf\u0c95 \u0cb8\u0cae\u0cb8\u0ccd\u0caf\u0cc6 \u0cb5\u0cb0\u0ca6\u0cbf\u0cb8\u0cbf',
    sub: '\u0cac\u0cc6\u0c82\u0c97\u0cb3\u0cc2\u0cb0\u0cc1 \u0caa\u0cbe\u0cb2\u0cbf\u0c95\u0cc6 \u0ca6\u0cc2\u0cb0\u0cc1 \u0caa\u0ccb\u0cb0\u0ccd\u0c9f\u0cb2\u0ccd',
    category: '\u0cb5\u0cb0\u0ccd\u0c97 *', ward: '\u0cb5\u0cbe\u0cb0\u0ccd\u0ca1\u0cc1 *', title: '\u0cb6\u0cc0\u0cb0\u0ccd\u0cb7\u0cbf\u0c95\u0cc6 *',
    desc: '\u0cb5\u0cbf\u0cb5\u0cb0\u0ca3', address: '\u0cb8\u0ccd\u0ca5\u0cb3 / \u0cb2\u0ccd\u0caf\u0cbe\u0c82\u0ca1\u0ccd\u0cae\u0cbe\u0cb0\u0ccd\u0c95\u0ccd',
    name: '\u0ca8\u0cbf\u0cae\u0ccd\u0cae \u0cb9\u0cc6\u0cb8\u0cb0\u0cc1', phone: '\u0cae\u0ccb\u0cac\u0cc8\u0cb2\u0ccd \u0cb8\u0c82\u0c96\u0ccd\u0caf\u0cc6',
    photo: '\u0cab\u0ccb\u0c9f\u0ccb \u0cb2\u0c97\u0ca4\u0cbf\u0cb8\u0cbf (\u0c90\u0c9a\u0ccd\u0c9b\u0cbf\u0c95)',
    submit: '\u0ca6\u0cc2\u0cb0\u0cc1 \u0cb8\u0cb2\u0ccd\u0cb2\u0cbf\u0cb8\u0cbf', submitting: '\u0cb8\u0cb2\u0ccd\u0cb2\u0cbf\u0cb8\u0cb2\u0cbe\u0c97\u0cc1\u0ca4\u0ccd\u0ca4\u0cbf\u0ca6\u0cc6\u2026',
    pickCat: '\u0cb5\u0cb0\u0ccd\u0c97 \u0c86\u0cb0\u0cbf\u0cb8\u0cbf', pickWard: '\u0cb5\u0cbe\u0cb0\u0ccd\u0ca1\u0cc1 \u0c86\u0cb0\u0cbf\u0cb8\u0cbf',
  }

  function set(k, v) { setForm(p => ({ ...p, [k]: v })); setErrors(e => ({ ...e, [k]: '' })) }

  function handlePhoto(e) {
    const f = e.target.files[0]
    if (!f) return
    setPhoto(f)
    setPreview(URL.createObjectURL(f))
  }

  function validate() {
    const errs = {}
    if (!form.category) errs.category = 'Required'
    if (!form.ward)     errs.ward     = 'Required'
    if (!form.title || form.title.trim().length < 5) errs.title = 'Min 5 characters'
    return errs
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const errs = validate()
    if (Object.keys(errs).length) { setErrors(errs); return }
    setSub(true)
    setApiErr(null)
    try {
      const res = await submitReport(
        {
          category:      form.category,
          title:         form.title,
          description:   form.description || undefined,
          address_text:  form.address_text || undefined,
          ward:          form.ward || undefined,
          reporter_name: form.reporter_name || undefined,
          reporter_phone:form.reporter_phone || undefined,
        },
        photo || null,
      )
      const trackingRef = res.data.tracking_ref
      setRef(trackingRef)
    } catch (err) {
      const detail = err?.response?.data?.detail
      if (Array.isArray(detail)) {
        setApiErr(detail.map(d => d.msg || d.message || JSON.stringify(d)).join(' | '))
      } else if (typeof detail === 'string') {
        setApiErr(detail)
      } else {
        setApiErr('Submission failed. Please check your connection and try again.')
      }
    } finally {
      setSub(false)
    }
  }

  function resetForm() {
    setRef(null)
    setForm({ category:'', ward:'', title:'', description:'', address_text:'', reporter_name:'', reporter_phone:'' })
    setPhoto(null)
    setPreview(null)
    setApiErr(null)
    if (fileRef.current) fileRef.current.value = ''
  }

  if (refId) return (
    <div className="hb-page-container">
      <header className="hb-page-header">
        <button className="hb-back-btn" onClick={() => navigate('/')}>&#8592; Home</button>
        <span className="hb-page-title">Report Submitted</span>
      </header>
      <SuccessScreen refId={refId} onReset={resetForm} />
    </div>
  )

  return (
    <div className="hb-page-container">
      <header className="hb-page-header">
        <button className="hb-back-btn" onClick={() => navigate('/')}>&#8592; Home</button>
        <span className="hb-page-title">{t.heading}</span>
        <span className="hb-page-subtitle" style={{ display: 'none' }}>{t.sub}</span>
        <button
          className="hb-btn-ghost"
          style={{ marginLeft: 'auto', fontSize: '0.78rem', padding: '0.25rem 0.7rem' }}
          onClick={() => setLang(l => l === 'en' ? 'kn' : 'en')}
        >
          {lang === 'en' ? '\u0c95\u0ca8\u0ccd\u0ca8\u0ca1' : 'EN'}
        </button>
      </header>

      <form onSubmit={handleSubmit} noValidate
        style={{ maxWidth: 640, margin: '2rem auto', padding: '0 1.25rem 3rem 1.25rem' }}>

        {/* ── Grievance details ── */}
        <div className="hb-card" style={{ marginBottom: '1.25rem' }}>
          <p className="hb-section-label">Grievance Details</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <div className="hb-field">
              <label className="hb-label">{t.category}</label>
              <select className="hb-select" value={form.category} onChange={e => set('category', e.target.value)}>
                <option value="">{t.pickCat}</option>
                {CATEGORIES.map(c => (
                  <option key={c.value} value={c.value}>
                    {lang === 'kn' ? c.labelKn : c.label}
                  </option>
                ))}
              </select>
              {errors.category && <p className="hb-field-error">{errors.category}</p>}
            </div>
            <div className="hb-field">
              <label className="hb-label">{t.ward}</label>
              <select className="hb-select" value={form.ward} onChange={e => set('ward', e.target.value)}>
                <option value="">{t.pickWard}</option>
                {WARDS.map(w => <option key={w} value={w}>{w}</option>)}
              </select>
              {errors.ward && <p className="hb-field-error">{errors.ward}</p>}
            </div>
          </div>

          <div className="hb-field">
            <label className="hb-label">{t.title}</label>
            <input className="hb-input" type="text" maxLength={200}
              placeholder="e.g. Large pothole near bus stop blocking traffic"
              value={form.title} onChange={e => set('title', e.target.value)} />
            {errors.title && <p className="hb-field-error">{errors.title}</p>}
          </div>

          <div className="hb-field">
            <label className="hb-label">{t.desc}</label>
            <textarea className="hb-textarea"
              placeholder="Describe the issue in detail&#x2026;"
              value={form.description} onChange={e => set('description', e.target.value)} />
          </div>

          <div className="hb-field">
            <label className="hb-label">{t.address}</label>
            <input className="hb-input" type="text"
              placeholder="e.g. 5th Cross, Indiranagar, near Apollo Pharmacy"
              value={form.address_text} onChange={e => set('address_text', e.target.value)} />
          </div>
        </div>

        {/* ── Photo evidence ── */}
        <div className="hb-card" style={{ marginBottom: '1.25rem' }}>
          <p className="hb-section-label">Photo Evidence</p>
          <div
            style={{
              border: '2px dashed rgba(255,229,0,0.25)', borderRadius: 10,
              padding: '1.5rem', textAlign: 'center', cursor: 'pointer',
              background: preview ? 'transparent' : 'rgba(255,229,0,0.03)',
            }}
            onClick={() => fileRef.current?.click()}
          >
            {preview
              ? <img src={preview} alt="Preview" style={{ maxHeight: 200, maxWidth: '100%', borderRadius: 8 }} />
              : <div style={{ color: 'rgba(255,247,232,0.4)', fontSize: '0.88rem' }}>
                  <div style={{ fontSize: '2rem', marginBottom: '0.4rem' }}>&#128247;</div>
                  Click to upload a photo
                </div>
            }
          </div>
          <input ref={fileRef} type="file" accept="image/*" style={{ display: 'none' }} onChange={handlePhoto} />
          {preview && (
            <button type="button" className="hb-btn-ghost"
              style={{ marginTop: '0.75rem', fontSize: '0.8rem' }}
              onClick={() => { setPhoto(null); setPreview(null) }}>
              Remove photo
            </button>
          )}
        </div>

        {/* ── Contact (optional) ── */}
        <div className="hb-card" style={{ marginBottom: '1.5rem' }}>
          <p className="hb-section-label">Contact (Optional)</p>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 1rem' }}>
            <div className="hb-field">
              <label className="hb-label">{t.name}</label>
              <input className="hb-input" type="text" placeholder="Your name"
                value={form.reporter_name} onChange={e => set('reporter_name', e.target.value)} />
            </div>
            <div className="hb-field">
              <label className="hb-label">{t.phone}</label>
              <input className="hb-input" type="tel" placeholder="+91 9XXXXXXXXX"
                value={form.reporter_phone} onChange={e => set('reporter_phone', e.target.value)} />
            </div>
          </div>
        </div>

        {/* ── API error ── */}
        {apiError && (
          <div style={{
            background: 'rgba(218,41,28,0.12)', border: '1px solid rgba(218,41,28,0.35)',
            borderRadius: 8, padding: '0.75rem 1rem', marginBottom: '1rem',
            color: '#f87171', fontSize: '0.88rem',
          }}>
            <strong>Submission error:</strong> {apiError}
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'center' }}>
          <button className="hb-btn-primary" type="submit" disabled={submitting} style={{ minWidth: 200 }}>
            {submitting
              ? <>
                  <span style={{
                    display: 'inline-block', width: 16, height: 16,
                    border: '2px solid #090608', borderTopColor: 'transparent',
                    borderRadius: '50%', animation: 'hb-spin 0.7s linear infinite',
                  }} />
                  {t.submitting}
                </>
              : t.submit}
          </button>
        </div>

        <style>{`@keyframes hb-spin { to { transform: rotate(360deg) } }`}</style>
      </form>
    </div>
  )
}