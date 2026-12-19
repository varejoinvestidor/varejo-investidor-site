# Biblioteca de mídia: lixeira privada e revisão de imagens públicas

O carregamento editorial já existente usa o bucket público `publisher-media`. As URLs podem ter sido copiadas para artigos, traduções, banners, cache, redes, filas do n8n ou outros sites. Uma busca interna negativa **não** prova ausência desses usos. A biblioteca não oferece exclusão permanente de imagens públicas; o botão **Verificar usos internos** identifica referências conhecidas para orientar uma revisão humana, sem apagar nada.

A lixeira só atende imagens voluntariamente enviadas para a seção **Imagens temporárias privadas** do Admin. Esse armazenamento não é usado pelo Publisher, pelo n8n ou pelas redes e não tem URL pública nem assinada nessa interface. A ação exige o administrador titular verificado, uma confirmação no navegador e retorna sucesso somente quando a Storage API confirma um objeto removido. Cada arquivo recebe nome único e seu prefixo é construído no servidor. O pin de autorização e a checagem de bucket privado ocorrem também na exclusão, e não só na interface.

## Habilitação controlada

1. Execute `publisher-media-trash-staging.sql` primeiro **no Supabase de homologação**, depois das migrations de Publisher e portal de artigos. Não execute no projeto real como parte de testes.
2. Verifique que o bucket está com **public=false** e que anon/authenticated não conseguem listar, assinar ou remover objetos. A regra restritiva não afeta os outros buckets. O servidor usa a credencial já configurada internamente; não adicionar segredo ao navegador nem ao n8n.
3. Confirme no Admin que as fotos antigas mantêm URLs e acesso intactos. Teste com uma foto nova e descartável: faça o upload privado, recarregue; cancele a primeira confirmação e confira que o arquivo ficou; aceite a segunda confirmação e confira que o arquivo não aparece mais. Uma identidade sem autorização não deve receber a lista nem conseguir excluir.
4. Rode `npx tsx --test tests/publisher-manual-photos.test.ts`, lint, build e revisão de políticas antes de considerar a ativação de produção.
5. Produção somente com autorização própria. Não remover dados legados, habilitar tarefa periódica nem vincular o bucket ao n8n por este patch. Para limpeza recorrente, usar o fluxo temporário separado definido pela operação.

A consulta de revisão é deliberadamente pontual (uma foto por clique), verifica somente as fontes internas enumeradas e pode ser conservadora em caso de coincidência de caminho. Se a função não estiver disponível ou falhar, a foto continua protegida. A lista temporária mostra os 100 arquivos mais antigos; remover itens libera a próxima página.
