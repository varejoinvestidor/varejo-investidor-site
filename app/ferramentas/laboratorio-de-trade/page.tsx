import type { Metadata } from 'next';
import { TradeLab } from './TradeLab';
export const metadata: Metadata={ title:'Laboratório de Trade | Varejo Investidor',description:'Pratique decisões de análise técnica em gráficos fictícios, sem dinheiro real.',robots:{index:false,follow:false} };
export default function Page(){return <TradeLab/>;}
