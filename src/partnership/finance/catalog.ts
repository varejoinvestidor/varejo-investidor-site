/** Product taxonomy, not evidence of an active provider listing or of sales. */
export const financeCatalog=[
 {key:"elite",label:"Elite",plans:["Mensal","Trimestral","Semestral","Anual"],type:"Assinatura"},
 ...(["formiga","lobo","harpia"] as const).map(stage=>({key:"formacao-"+stage,label:"Formação "+stage[0].toUpperCase()+stage.slice(1),plans:[1,2,3,4,5].map(n=>"Nível "+n),type:"Educação"})),
 {key:"ichimoku",label:"Ichimoku e cursos avulsos",plans:["Avulso"],type:"Educação"},
 {key:"mentoria",label:"Mentoria",plans:["4h","10h"],type:"Serviço"},
 {key:"consultoria",label:"Consultoria",plans:["Gold","Platinum"],type:"Serviço"},
 {key:"select",label:"Select",plans:["Receita contratual"],type:"Gestão; capital não é receita"},
 {key:"private",label:"Private",plans:["Receita contratual"],type:"Gestão; capital não é receita"},
 {key:"ib",label:"IB de corretoras",plans:["Repasse comprovado"],type:"Comissão própria"},
 {key:"social",label:"Monetização própria de redes",plans:["Repasse comprovado"],type:"Receita própria, não receita de afiliados"},
] as const;
