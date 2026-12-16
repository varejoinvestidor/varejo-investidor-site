# Contingência do histórico público Elite

O Admin mantém a fonte original. Ao salvar/reconciliar operações ou relatórios mensais no Admin, o cache público é invalidado; o site relê a fonte pública sem consultar a autenticação do Editor. O cache temporário nunca preserva a condição “ao vivo” por mais de um minuto.

Se o Supabase não responder e não houver mais uma consulta recente, o aplicativo web serve a cópia embarcada no deploy. Ela contém apenas os relatórios encerrados publicados, com data da consulta confirmada, sem entradas, alvos, stops, operações em curso, credenciais ou IDs internos. Nos meses em que não há documentação, o site não mostra 0 operações. A cópia é de contingência, não substitui o Admin.

## Atualizar a cópia que acompanha o site

1. Após revisar e salvar no Admin, rode `node --import tsx scripts/refresh-elite-public-history.ts` na raiz. Aguarde a confirmação pública atualizar e rode novamente se o endpoint ainda exibir a consulta anterior.
2. Revise o diff de `src/elite/elitePublishedHistory.json`. O script lê somente a API pública, valida data, escopo e contagens, reconcilia pips por mês e não publica nada por conta própria. Se a consulta falhar ou vier incompleta, conserva a cópia atual.
3. Inclua o JSON no próximo deploy regular. Se um registro público for removido por privacidade, regenere e publique a cópia de contingência também.

Sem novo deploy, atualizações do Admin aparecem no site pelo fluxo normal, mas **não** passam a integrar a cópia embarcada. O acervo fixo histórico de 2018–2024 é mantido separadamente.
