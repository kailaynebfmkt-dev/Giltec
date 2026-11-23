# Giltec — o que falta preencher com o cliente

Todo o texto fica em `lib/content.ts` (sem mexer em componentes). Itens marcados `[PREENCHER]` etc. aparecem na tela do site.

## Conteúdo
| Onde | Item | Como trocar |
|---|---|---|
| Hero | **Foto da pessoa sem fundo** (PNG/WebP com transparência). Hoje aparece um espaço reservado | salvar como `public/pessoa.png` (ou `pessoa.webp`) e rodar o site de novo; preencher `hero.fotoAlt` com nome e cargo |
| VRF | "até 30–40% menos consumo" é referência de mercado — o cliente valida; as barras 100% × ~65% são ilustrativas | `vrf.beats[1]` e `vrf.comparativo` / `components/scenes/VRF.tsx` |
| Soluções | Escopo da **linha branca**: venda, assistência técnica ou ambos (o card traz `[PREENCHER]`) | `servicos.itens` (id `linha-branca`) |
| Obras | Fotos das instalações (hoje `[FOTO DA OBRA 01..08]`) | colocar em `public/obras/` e preencher `src` em `obras.frames` |
| Depoimentos | Depoimentos reais, nome, cargo, cidade (hoje `[DEPOIMENTO REAL DO CLIENTE]`) | `depoimentos.itens` — não inventar |
| Lojas | Endereço, telefone e horário das duas lojas | `lojas.itens` |
| Lojas | Conferir se os links do Google Maps estão na ordem certa (Osório = 1º, Imbé = 2º) | `links.lojaOsorio` / `links.lojaImbe` |
| Contato | Número de WhatsApp comercial (só dígitos, ex. `5551999999999`). Vazio = botões usam o link oficial beacons.ai e o formulário copia a mensagem | `whatsappNumero` |

## Técnico / marca
- **Domínio final:** `metadataBase` em `app/layout.tsx` e `url` do JSON-LD (hoje `https://giltec.com.br`, placeholder).
- **Endereço no JSON-LD:** adicionar rua/CEP/telefone das lojas em `app/layout.tsx` quando confirmados.
- **Logo em alta / vetor (SVG):** a logo atual é um PNG 1080×1350 recortado (`public/logo`). Um SVG deixaria o 3D e o rodapé ainda mais nítidos.
- **Imagem de compartilhamento:** `public/og.png` foi gerada automaticamente (azul marinho + logo); o cliente pode trocar por uma arte final (ou usar a foto da pessoa).
- **Som (opcional do roteiro original):** o botão "Ativar som" ficou de fora — depende de arquivos de áudio que o cliente ainda não forneceu.

## O que mudou na versão "landing page de cinema"
- Sem preloader/abertura, sem linha do tempo e sem os rótulos "Cena 0X" / timecode. A página abre direto no hero.
- Animações por tempo (não dependem de rolagem): entrada do hero, partículas de ar, câmera do VRF (percorre as 5 etapas sozinha, com seletor), números da faixa de confiança, método, rolo de obras.
- A faixa de confiança traz só dados confirmados: fundação em 1991, "+30 anos" e 2 lojas. Contadores "+X obras/clientes" foram retirados.

## Verificações recomendadas antes de publicar
- Rodar o Lighthouse em um computador/celular reais (a medição feita no desenvolvimento usou renderização 3D por software).
- Testar em um iPhone/Android de entrada: o site detecta GPU fraca e troca o 3D por versão simplificada/estática.
