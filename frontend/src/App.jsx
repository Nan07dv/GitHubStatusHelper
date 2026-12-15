import { useRef, useState } from 'react'
import './App.css'

const MAX_BYTES = 1024 * 1024 // 1 MB
const MIN_FILES = 1
const MAX_FILES = 60
const LINEA_ARCHIVO = /^(modified|new file|deleted|newfile):/

/* ---------- Iconos ---------- */
function IconUpload({ size = 32 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z" />
      <path d="M14 3v5h5" /><path d="M12 17v-6" /><path d="m9.5 13 2.5-2.5 2.5 2.5" />
    </svg>
  )
}

function IconCopy({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  )
}

function IconArrow({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor"
      strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M5 12h14" /><path d="m13 6 6 6-6 6" />
    </svg>
  )
}

/* ---------- Utilidades ---------- */

// Deja solo las líneas con archivos (modified / new file / deleted) y quita tabuladores.
function limpiarTexto(texto) {
  return texto
    .split(/\r?\n/)
    .map((linea) => linea.trim())
    .filter((linea) => LINEA_ARCHIVO.test(linea))
    .join('\n')
}

/* ---------- Componentes ---------- */
function Encabezado() {
  return (
    <header className="topbar">
      <div className="brand">
        <img src="/gitstatus-icon.svg" alt="" />
        <span>GitStatus Helper</span>
      </div>
      <span className="badge">Herramienta gratuita</span>
    </header>
  )
}

function Pie() {
  return (
    <footer className="footer">
      <p>
        Idea y código del Backend:{' '}
        <a href="https://github.com/Nan07dv" target="_blank" rel="noopener noreferrer">
          Nancy Elena del Valle Vera
        </a>
      </p>
      <p>Frontend desarrollado con la ayuda de Kiro (IA).</p>
    </footer>
  )
}

function TarjetaComando({ indice, comando }) {
  const [copiado, setCopiado] = useState(false)

  async function copiar() {
    await navigator.clipboard.writeText(comando)
    setCopiado(true)
    setTimeout(() => setCopiado(false), 1500)
  }

  return (
    <div className="command">
      <header>
        <span>Comando {indice}</span>
        <span>
          {copiado && <span className="copied">Copiado </span>}
          <button type="button" className="icon-btn" onClick={copiar} aria-label={`Copiar comando ${indice}`}>
            <IconCopy />
          </button>
        </span>
      </header>
      <pre>{comando}</pre>
    </div>
  )
}

function Formulario() {
  const [texto, setTexto] = useState('')
  const [modo, setModo] = useState(0)
  const [noFiles, setNoFiles] = useState(20)
  const [comandos, setComandos] = useState([])
  const [error, setError] = useState('')
  const [cargando, setCargando] = useState(false)
  const [arrastrando, setArrastrando] = useState(false)
  const [copiadoTodo, setCopiadoTodo] = useState(false)
  const inputRef = useRef(null)

  const archivosDetectados = texto
    .split(/\r?\n/)
    .filter((l) => LINEA_ARCHIVO.test(l.trim())).length

  async function leerArchivo(archivo) {
    if (!archivo) return
    if (!archivo.name.toLowerCase().endsWith('.txt')) {
      setError('Solo se permite subir archivos .txt')
      return
    }
    if (archivo.size > MAX_BYTES) {
      setError('El archivo es demasiado grande (máximo 1 MB)')
      return
    }
    setError('')
    setTexto(await archivo.text())
  }

  async function onArchivo(e) {
    await leerArchivo(e.target.files[0])
    e.target.value = '' // permite volver a subir el mismo archivo
  }

  async function onDrop(e) {
    e.preventDefault()
    setArrastrando(false)
    await leerArchivo(e.dataTransfer.files[0])
  }

  async function enviar() {
    setError('')
    setComandos([])

    const limpio = limpiarTexto(texto)
    if (!limpio) {
      setError('Escribe o sube un archivo con la lista de archivos que aparece al hacer git status.')
      return
    }

    setCargando(true)
    try {
      const response = await fetch('/api/construirComando', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ file: limpio, modo: Number(modo), noFiles: Number(noFiles) }),
      })
      if (!response.ok) {
        setError('Error del servidor. Revisa que tu texto contenga solo la lista de archivos de git status.')
        return
      }
      const resultado = await response.json()
      const lista = String(resultado).split('\n').filter((l) => l.trim())
      if (lista.length === 0) {
        setError('No se pudo generar ningún comando con ese texto.')
        return
      }
      setComandos(lista)
    } catch {
      setError('No se pudo conectar con el servidor. ¿Está encendido el backend?')
    } finally {
      setCargando(false)
    }
  }

  async function copiarTodo() {
    await navigator.clipboard.writeText(comandos.join('\n'))
    setCopiadoTodo(true)
    setTimeout(() => setCopiadoTodo(false), 1500)
  }

  const pct = ((noFiles - MIN_FILES) / (MAX_FILES - MIN_FILES)) * 100

  return (
    <>
      <section className="card">
        <div className="card-head"><h2>01. Ingresa tus archivos</h2></div>

        <div
          className={`dropzone${arrastrando ? ' active' : ''}`}
          onDragOver={(e) => { e.preventDefault(); setArrastrando(true) }}
          onDragLeave={() => setArrastrando(false)}
          onDrop={onDrop}
        >
          <IconUpload />
          <strong>Suelta tu archivo aquí</strong>
          <span>o pega la salida de git status abajo</span>
          <button type="button" className="chip-btn" onClick={() => inputRef.current.click()}>
            Buscar archivo
          </button>
          <input ref={inputRef} type="file" accept=".txt,text/plain" onChange={onArchivo} hidden />
        </div>

        <label className="label" htmlFor="texto">O pega tu texto</label>
        <textarea
          id="texto"
          value={texto}
          onChange={(e) => setTexto(e.target.value)}
          placeholder={'modified: src/App.jsx\nnew file: src/styles.css'}
          spellCheck={false}
        />

        <div className="meta-row">
          <span>Máximo {MAX_FILES} archivos por comando</span>
          <span className="badge">
            {archivosDetectados} {archivosDetectados === 1 ? 'archivo detectado' : 'archivos detectados'}
          </span>
        </div>
      </section>

      <section className="card">
        <div className="card-head"><h2>02. Configura tu comando</h2></div>

        <label className="label" htmlFor="modo" style={{ marginTop: 0 }}>Operación</label>
        <select id="modo" value={modo} onChange={(e) => setModo(e.target.value)}>
          <option value={0}>git add</option>
          <option value={1}>git restore --staged</option>
        </select>

        <div className="range-row">
          <label htmlFor="noFiles">Archivos por comando</label>
          <output>{noFiles}</output>
        </div>
        <input
          id="noFiles"
          type="range"
          min={MIN_FILES}
          max={MAX_FILES}
          value={noFiles}
          style={{ '--pct': `${pct}%` }}
          onChange={(e) => setNoFiles(Number(e.target.value))}
        />

        {error && <p className="error" role="alert">{error}</p>}

        <button type="button" className="primary" onClick={enviar} disabled={cargando}>
          {cargando ? 'Generando...' : <>Generar comandos <IconArrow /></>}
        </button>
      </section>

      <section className="card">
        <div className="card-head">
          <h2>03. Comandos generados</h2>
          {comandos.length > 0 && (
            <span className="badge">
              {comandos.length} {comandos.length === 1 ? 'comando' : 'comandos'}
            </span>
          )}
        </div>

        {comandos.length === 0 ? (
          <p className="empty">Aquí aparecerán tus comandos.</p>
        ) : (
          <>
            {comandos.map((c, i) => (
              <TarjetaComando key={i} indice={i + 1} comando={c} />
            ))}
            <button type="button" className="secondary" onClick={copiarTodo}>
              <IconCopy /> {copiadoTodo ? 'Copiado' : 'Copiar todos los comandos'}
            </button>
          </>
        )}
      </section>
    </>
  )
}

function App() {
  return (
    <div className="app">
      <Encabezado />
      <main className="main">
        <div className="hero">
          <h1>GitStatus Helper</h1>
          <p>
            Genera comandos <code>git add</code> y <code>git restore --staged</code> a partir de la
            salida de <code>git status</code>, en fragmentos de hasta {MAX_FILES} archivos.
          </p>
        </div>
        <Formulario />
      </main>
      <Pie />
    </div>
  )
}

export default App
