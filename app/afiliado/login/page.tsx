import {LoginForm} from "./LoginForm";
import styles from "../../../src/partners/onboarding/portal.module.css";
export const dynamic="force-dynamic";
export default function Login(){return <div className={styles.frame}><div className={styles.container} style={{maxWidth:550}}><header className={styles.top}><span className={styles.eyebrow}>Varejo Investidor · Partners</span></header><div className={styles.section}><h1>Área do afiliado</h1><p>Acesso por e-mail cadastrado e aprovado pela equipe. Nenhum acesso ao Publisher ou aos dados de outros parceiros.</p><LoginForm/><p>Não tem cadastro? <a href="https://www.varejoinvestidor.com/partners" target="_blank" rel="noopener noreferrer">Conheça o programa.</a></p></div></div></div>}
