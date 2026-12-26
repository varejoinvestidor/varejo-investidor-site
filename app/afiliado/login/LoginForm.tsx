"use client";
import {useFormState,useFormStatus} from "react-dom";
import {requestAffiliateLogin,type PortalResult} from "../../../src/partners/onboarding/actions";
import styles from "../../../src/partners/onboarding/portal.module.css";
function Submit(){const{pending}=useFormStatus();return <button className={styles.button} disabled={pending} type="submit">{pending?"Solicitando…":"Solicitar link de acesso"}</button>}
export function LoginForm(){const [state,action]=useFormState(requestAffiliateLogin,null as PortalResult|null);return <form action={action} className={styles.form}><label>E-mail cadastrado<input type="email" name="email" required maxLength={254} autoComplete="email"/></label><Submit/>{state&&<p role="status" className={state.ok?styles.notice:styles.error}>{state.ok?state.message:state.error}</p>}</form>}
