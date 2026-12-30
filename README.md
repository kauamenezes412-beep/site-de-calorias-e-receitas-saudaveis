# site-de-calorias-e-receitas-saudaveis

**Prato na medida**: calculadora de calorias com diário, tabela de 559 alimentos, 47 receitas com foto e leitura do prato por foto com IA.

O site é o arquivo `index.html` mais `palco.js`, `three.min.js` e as pastas `fotos/` e `receitas/`. Precisam ficar juntos.

## Prato em 3D

O `palco.js` monta o prato, as luzes e os alimentos em 3D, com a biblioteca three.js r128 (`three.min.js`, licença MIT). Tudo é modelado no código, sem imagens. Se o aparelho não tiver WebGL, o site mostra o prato desenhado.

## Páginas para o Google

A pasta `receitas/` e o `sitemap.xml` são gerados a partir do `index.html`. Não edite à mão: depois de mudar receitas, alimentos ou fotos, rode `node gera-paginas.mjs`. O endereço público do site fica na constante `BASE`, no começo desse arquivo.

## Fontes

- Alimentos: Tabela Brasileira de Composição de Alimentos (TACO), 4ª edição, NEPA/Unicamp. Alguns itens usam valores aproximados do USDA e de rótulos, como explica o rodapé do site.
- Alguns alimentos (croissant, cookie, iogurte grego e outros): USDA FoodData Central, SR Legacy, por meio da base da TempoLife (https://tempolife.app), licença CC BY 4.0, com nomes traduzidos. Mantenha o crédito.
- Medidas caseiras: parte vem da Pesquisa de Orçamentos Familiares 2008-2009, IBGE.
- Fotos: Flickr, via Open Images, licença CC BY 2.0, recortadas e reduzidas. O autor de cada uma está no rodapé do site e em `FOTO`, no `index.html`. Mantenha os créditos ao publicar.

## Câmera, perfil e textos legais

- A câmera usa a IA do Claude e só funciona quando a página é aberta pelo Claude. Em outra hospedagem o botão fica escondido, porque a IA precisaria de um servidor e de uma chave paga.
- O perfil não tem senha. Dentro do Claude, os dados ficam na conta de quem usa; fora, só no navegador.
- Se a hospedagem ou o cadastro mudar, atualize a política de privacidade, os cookies e os termos, que estão no `index.html`.
