# Elite Research | Integração consolidada (homologação)

## Escopo e segurança

Candidato único de integração que consolida ajustes do PR de auditoria #158 e os pilotos anteriores de fatos/publicações. Não combinar as versões anteriores por merge separado. O ambiente de produção não foi alterado. O histórico existente é independente e não vira uma edição certificada por inferência.

1. Confirmar no conector o projeto Supabase oficial do site, referência ztqezyntjvtjfrxfchaf, e executar apenas o preflight read-only. Não aplicar ao projeto artigos. Validar a estrutura existente, RLS, funções e permissões. Migrations em supabase/review são deliberadamente fora da esteira automática.
2. Reconciliar o resumo publicado e o detalhe por mês; a consulta preflight não considera os IDs ou números históricos, pips e contagens como provas de completude. Na verificação pública de 28/12, agosto e outubro de 2026 estavam ausentes; 155 operações encerradas detalhadas em três meses, 579 sinais nos 10 meses com resumo. Não tratar meses ausentes como zero. Comparar a série em preview com a produção antes de liberar; resumos independentes são preservados; meses derivados são provisórios.
3. Admin > Relatório Elite > Research: fatos canônicos revisados, data de fechamento de São Paulo, unidades distintas, evidência privada, autorização de editor. Escrita e publicação bloqueadas por padrão. Em banco de teste isolado, aplicar fatos antes de publicações e testar RLS, repetição, versão concorrente, ausência de evidência, fechamento de período e integridade. A confirmação editorial da contagem esperada deve vir de fonte independente, não ser derivada da própria lista. Snapshot versionado é leitura imutável.
4. Dashboard histórico: filtros, gráficos e avisos de cobertura; mercado histórico mostra ativos, não atribui pips a uma classe sem dados. Edições certificadas v2 permitem filtro real por mercado e data, sem misturar pips, pontos, moeda e percentuais. Conversor usa cotação informada pelo usuário, não cotação em tempo real. Metas são simulações aritméticas, não previsão.
5. Catálogo de edições diárias, semanais e mensais com links permanentes por versão e idioma; PDF A4 por edição validada, compartilhamento manual por WhatsApp. Nenhum envio automático. Amostras fictícias em QA não podem ser publicadas como resultados. Exportador só aceita URL oficial de versão certificada ou origem de preview explicitamente aprovada. 
6. Validação automatizada de 24 localidades, inclusive direção RTL; Chromium gera 24 amostras de PDF e CI PostgreSQL usa banco descartável. Revisão humana de tradução e comparação dos resultados com a fonte oficial ainda são condição de publicação.

## Sequência de liberação

- Preflight e backup validado; homologação isolada e CI/preview aprovados.
- Aprovação de esquema e migrações no projeto correto, sem quaisquer exclusões; primeiro com flags desativadas. Conferir o impacto de proteção dos resumos antes do deploy.
- Reconciliar e revisar dados com a fonte oficial; habilitar edição somente para perfis autorizados; publicar versão piloto encerrada; validar versão em 24 idiomas, PDFs, URLs, desktop e celular.
- Somente após autorização, compartilhar o link/PDF e decidir a automação de periodicidade. Futuros ajustes viram novas versões; não reescrevem as anteriores.
