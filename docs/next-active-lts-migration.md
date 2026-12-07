# Next.js: migração para Active LTS

O Next.js 14 está fora de suporte. A versão instalada nesta proposta é Next.js 16.5.1 com React e React DOM 19.3.1, versões estáveis verificadas no registro npm. A manutenção de segurança da versão 15 termina em 31 de janeiro de 2027, segundo a política publicada; não é o destino dessa migração.

- Use Node.js 20.9 ou superior, conforme o requisito do framework, e `npm ci`.
- As páginas e route handlers agora aguardam os parâmetros e APIs assíncronos do App Router. Os fluxos Publisher/Supabase aguardam a coleção de cookies sem mudar regras de sessão ou acesso.
- O build continua em Webpack, não habilita Cache Components e mantém o Middleware atual enquanto a futura migração para Proxy é avaliada separadamente.
- As URLs localizadas de Sinais, Educação, Serviços e Sobre são rotas reais em vez de voltar para a URL de um alias, que causava ciclo de redirecionamento no Next 16. As rotas físicas do relatório Elite agora respeitam a localização em vez de reescrever para o relatório inglês.
- A conversão do comando removido `next lint` para ESLint mantém diagnósticos de padrões legados de UI visíveis como avisos e deixa intactas as demais regras. Essa dívida de UI não faz parte da migração.
- A auditoria npm de produção, após atualizar duas transitivas no lockfile, não listou vulnerabilidades conhecidas no momento do teste; não substitui a revisão de segurança ou de configuração do ambiente.

## Validação antes de publicar

1. Rode `npm run lint`, `npx next typegen`, `npx tsc --noEmit`, `npm run build` e os testes Playwright contra `next start`.
2. Na revisão do preview, valide login e logout reais, reset de senha, sessão Publisher autenticada, publicação de artigo, cron em homologação, histórico Elite com dados de homologação e checkout de teste. Nunca use dados de clientes ao rodar a suíte local sem credenciais.
3. Confirme a configuração Node da Vercel. Compare a navegação, canônicas, URLs antigas e Core Web Vitals em preview antes de aprovar. Prepare rollback para a implantação anterior.

Referências: [política de suporte](https://nextjs.org/support-policy), [guia da versão 16](https://nextjs.org/docs/app/guides/upgrading/version-16), [release 16.5.1](https://github.com/vercel/next.js/releases/tag/v16.5.1).
