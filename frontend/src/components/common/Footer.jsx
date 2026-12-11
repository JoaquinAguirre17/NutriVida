import { currentDate } from '../../utils/formatDate.js'

function Footer() {
  return <footer className="footer"><span>© {currentDate.getFullYear()} NutriVida · Gestión nutricional</span><span>Hecho para cuidar mejor <span className="footer-heart">♥</span></span></footer>
}

export default Footer
