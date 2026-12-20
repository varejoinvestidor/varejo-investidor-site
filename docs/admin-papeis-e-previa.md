# Papéis do Admin, prévia e operações

Administrador, editor, autor e revisor são papéis reais da conta. Equipe, Sócio, Líder e Afiliado são uma prévia comercial: não concedem papel, licença ou acesso a dados, nem substituem controles no servidor.

A matriz do seletor resume as funções verificadas em `src/publisher/permissions.ts`: edição por autoria, publicação editorial, exportação CSV da Lastlink e usuários. Não é um inventário de todos os recursos. O endpoint `app/api/partnership/lastlink/export/route.ts` tem guarda direcionada à administração (`partnershipDb(true)`) e seu CSV inclui dados de compradores: não compartilhar fora da operação autorizada. Gestão de usuários mantém a confirmação de senha no servidor em `src/publisher/settings/actions.ts`. A prévia não testa RLS.

Teste unitário isolado, sem autenticação real ou dados de produção: `npx tsx --test tests/admin-role-policy.test.ts`. Para mudanças futuras de papéis, valide páginas, ações e rotas no servidor e políticas de banco, incluindo propriedade, exportação, limites entre grupos e não concessão pela interface.
