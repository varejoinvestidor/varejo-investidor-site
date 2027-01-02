# Central operacional | Inventário de acessos em modo protegido

Esta revisão é apenas de interface e leitura autenticada. Reutiliza o diretório editorial nativo e os vínculos de módulo da Central. Não cria tabelas, funções, permissões, contas ou rotas. Não altera flags, banco, publicação ou n8n.

## Operação

- A direção (perfil admin real, visão equipe) pode consultar o inventário editorial existente mesmo com o gate da aplicação OFF. O banco continua autorizando a RPC de diretório apenas à direção. A página não navega para um recurso de serviço, não lê Auth bruto e não usa credenciais.
- As duas flags (aplicação/banco) aparecem separadas. Quando só o banco está habilitado, a interface alerta que RPCs diretas autorizadas ainda podem funcionar. Desligar apenas a interface não equivale a revogar acesso.
- A visão indica aprovações cadastradas, identidades com escopos válidos, módulos, vínculos divergentes e escopos exatos de recibo compartilhados. N/D significa consulta indisponível. Não presume e-mail confirmado, sessão válida, titularidade de conta, reserva, publicação ou saída do ambiente protegido.
- Somente quando a flag da aplicação estiver habilitada são exibidos os formulários existentes de convite e configuração, com validação de senha da direção preservada no servidor.
- Uma identidade para cada agente, sem compartilhar administrador, sem usar identidade de staff/afiliado. Validar UUID, confirmação de titularidade e escopos exatos antes de autorizar. Escopos de recibo compartilhados não são rotas, e não permitem dois publicadores no mesmo destino. A atribuição depende de rota e reserva nativas.
- Os dados privados e as APIs existentes não foram alterados. O componente utiliza somente a projeção do diretório e dos módulos, não Auth completo.

## Testes

- Testes de modelo e SSR: gates, ausência de segredo no HTML, N/D, identidade duplicada, escopos inválidos, vínculos sem identidade, compartilhamento, acesso só de direção e formulário condicionado à flag.
- PostgreSQL isolado com migrations atuais: admin lê diretório com os gates OFF; leitor editorial, staff não admin, afiliado e anônimo não conseguem fazê-lo; auditoria permanece intacta. Testes de RLS anteriores continuam incluindo artigos, Storage privado, perfis e vínculo de titular.
- Chromium: 390px e 1280px, temas claro/escuro, detalhes expansíveis, contas longas sem estouro horizontal.
- TypeScript completo. CI de PR atualizado para regressões de modelo, navegador e RLS.

Não há migração neste lote. Homologar com o CI e conferir release protegida antes de qualquer merge/deploy autorizado. Nenhum dado real no código ou fixtures.
