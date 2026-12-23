# Meu Carro

PWA pessoal para acompanhar o carro no dia a dia: autonomia estimada, abastecimentos e consumo pelo método do tanque cheio, gastos e custo por km, manutenção preventiva, documentos e vencimentos, análises, ferramentas (etanol × gasolina e simulador de viagem) e relatório compartilhável.

Publicado via GitHub Pages a partir da branch `main`. Funciona offline depois da primeira abertura e pode ser instalado na tela inicial (atalhos: Abastecer, Novo gasto, Prazos e Análises).

## Como funciona

- **Hoje** — autonomia estimada e quando abastecer, ações rápidas, próximos prazos, aviso de IPVA 2027, nota de eficiência, gasto do mês contra a meta e alertas. Tudo que informa é clicável e leva ao destino já filtrado.
- **Histórico** — abastecimentos e gastos com busca e filtros, linha do tempo do carro, deslizar para excluir com desfazer.
- **Análises** — mês (calendário de gastos, custo por km, orçamento por categoria), período (custo médio mensal e de ter o carro), comparação entre meses e ferramentas.
- **Carro** — km atual e ritmo de uso, manutenção por km e/ou meses com previsão de data, documentos (IPVA, licenciamento, seguro, CNH), aviso de IPVA 2027 e exportação de prazos para o calendário (`.ics` com avisos de 7 dias e 1 dia).

**IPVA 2027** — aviso no Hoje e em Documentos. Sem cadastro, mostra as janelas da cota única com 3% de desconto para conferir: São Paulo, 11 a 22 de janeiro de 2027 (Decreto 70.960/2026), e Minas Gerais, 15 a 19 de fevereiro de 2027 (Resolução SEF 6.097/2026). Ao cadastrar estado, final de placa e, opcionalmente, o valor cheio, o app mostra a data exata de vencimento da cota única pela tabela oficial e a estimativa com 3% de desconto (economia em reais). É estimativa a partir do valor informado, não substitui a guia oficial e nada é pago pelo app.
- **Ajustes** — veículo(s), tanque, metas, orçamento por categoria, tema claro/escuro/automático, avisos locais de prazos, backup e CSV.

Consumo: a cada tanque cheio, os km rodados são divididos pelos litros colocados desde o tanque cheio anterior (abastecimentos parciais entram no ciclo). Autonomia: parte do último tanque cheio, desconta o que foi rodado com o consumo recente e estima o ritmo de uso pelo km registrado.

## Dados e backup

Os dados ficam no aparelho, em `localStorage` (`meucarro.v2`, com migração da v1). Nada é enviado para servidor pela versão publicada. Faça backup regularmente em **Ajustes → Compartilhar backup** (menu compartilhar ou download); o app lembra quando passa de 30 dias. Restaurar guarda uma cópia do estado anterior (`meucarro.v2.preimport`) para voltar atrás. Avisos de prazo são locais, ao abrir o app; para aviso com o app fechado, exporte os prazos para o calendário.

## Desenvolvimento

Fontes separadas, sem framework:

- `core.js` — núcleo puro de cálculo e dados (consumo, autonomia, prazos, relatórios, normalização), testável no Node.
- `app.js` — interface e ações. `style.css` — identidade painel de instrumentos (azul-petróleo, numerais condensados), claro e escuro.
- `index.tpl.html` + `build.js` — geram o `index.html` único publicado.
- `core.test.js` — testes do núcleo. `nav.test.js` — testes de clique (jsdom) sobre o `index.html` gerado, conferindo o destino de cada navegação e varrendo botões mortos.

```sh
npm install
npm run check   # build + todos os testes
npm run build   # só regenerar o index.html
```
