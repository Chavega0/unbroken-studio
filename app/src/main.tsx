import { Component, StrictMode, type ReactNode } from 'react'
import { createRoot } from 'react-dom/client'
import { Raiz } from './app.tsx'
import './estilos.css'
import { listo, tamanoDeLetra, teclado } from './nativo.ts'

/** Si una pantalla se rompe, la app lo dice y se puede volver a empezar. */
class Red extends Component<{ children: ReactNode }, { roto: boolean }> {
  override state = { roto: false }
  static getDerivedStateFromError() { return { roto: true } }
  override componentDidCatch(e: unknown) { console.error(e); listo() }
  override render() {
    if (!this.state.roto) return this.props.children
    return <div className="marco"><div className="contenido"><main className="pantalla"><div className="vacio"><h1>Algo falló</h1><p>Tus datos están a salvo. Vuelve a abrir la app.</p><button type="button" className="b b-lleno" onClick={() => location.reload()}><span>Abrir otra vez</span></button></div></main></div></div>
  }
}
tamanoDeLetra()
teclado()
createRoot(document.getElementById('raiz')!).render(<StrictMode><Red><Raiz /></Red></StrictMode>)
