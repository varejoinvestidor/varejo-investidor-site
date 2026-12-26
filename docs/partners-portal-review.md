# Partners: cadastro e aprovação interna (revisão)

**Não instalado em produção.** A aprovação de acesso não concede função Publisher,
cargo, contrato, comissão ou autorização para publicar. O cadastro é iniciado pela
direção em `/admin/partnership/implantacao`. O afiliado acessa `/afiliado/login`
somente após aprovação, com e-mail verificado. A prévia da direção usa dados fictícios.

## Ordem de homologação
1. Trabalhar em projeto Supabase e ambiente de implantação isolados. Verificar que a
   migração de 7/12/2026 que remove o gatilho de provisionamento geral de perfis
   Publisher está aplicada; revisar outros gatilhos Auth e confirmação de e-mail.
2. Executar as duas novas migrações SQL nesta ordem. Verificar RLS, permissões e
   políticas de Storage, inclusive REST anônimo, membro A, membro B e direção.
3. Provisionar os arquivos **fora do Git e de public/** no bucket privado
   `partners-private`: em `release/v1/` os arquivos implantacao.pdf, jornada.pdf,
   n8n-homologacao.zip e portal-config.json (dez prompts e mapa privado de convites por idioma);
   em `internal/v1/` o anexo-comercial-review.pdf, reservado à direção.
   O JSON de regras comerciais em revisão não deve ser publicado nem carregado no
   portal de membro. As fontes privadas permanecem no acervo do responsável.
4. Configurar a Auth redirect allowlist para o callback oficial, confirmação de
   e-mail e limites de tentativa/envio de OTP; não habilitar cadastro público do
   portal. Confirmar entrega do e-mail com duas contas sintéticas, sem usar dados
   reais. Verificar uma conta Publisher não consegue vincular cadastro de afiliado.
5. Testar cadastro pendente, rejeição, aprovação, vinculação, entrega de materiais,
   suspensão, isolamento cruzado, chamados e redes; comparar logs sem segredos.
   Validar proteção dos downloads com sessão real de homologação. Não registrar
   conteúdo de prompts, tokens, dados de clientes ou documentos em logs.
6. Verificar build/preview, mobile, rotas de Admin e ausência de analytics no
   portal. A conta de serviço só é usada no servidor, após autorização, para
   materiais com chaves fixas, e operações internas da direção.
7. Somente após revisão e autorização de implantação: aplicar em produção com
   backup verificado, testar com conta interna controlada e liberar em lotes.
   Rollback lógico: suspender contas e revogar kit; desabilitar rota; preservar
   auditoria e dados, nunca remover tabelas ou originais como primeira ação.

O material já baixado por um afiliado não pode ser recolhido tecnicamente.
Não se promete segurança absoluta. Somente o grupo confirmado no idioma cadastrado é apresentado; não há fallback de idioma. Dados individuais de vendas, comissões
liquidadas e promoções continuam N/D até integração e autorização independentes.
A configuração Select pendente não entra em cálculo automático.

## Testes locais
- `PGLITE_MODULE=/caminho/para/pglite/dist/index.js node scripts/check-affiliate-portal-isolation.mjs`.
  PostgreSQL isolado com Auth simulado e RLS real, inclusive política restritiva de
  Storage que bloqueia regras legadas permissivas.
- `node --import tsx --test tests/admin-role-policy.test.ts tests/admin-public-css-isolation.test.ts tests/analytics-consent*.mjs`.
- `tsc --noEmit --incremental false`.

Não houve autenticação de homologação Supabase externa, upload, envio de OTP,
teste de n8n real, alteração em produção ou deploy. As validações de acesso
persistente e de downloads autenticados em ambiente real são condição de liberação.
