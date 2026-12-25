# Foco Diário
Gestão de tarefas que funciona no navegador, sem conta nem servidor.

## Publicar no GitHub Pages
1. Extraia o ZIP.
2. No GitHub, crie um repositório **público** (ex.: `foco-diario`).
3. Use **Add file > Upload files** e carregue todos os ficheiros extraídos na raiz (não carregue o ZIP). Faça **Commit changes**.
4. Abra **Settings > Pages > Deploy from a branch > main / (root) > Save**.
5. Aguarde alguns minutos e abra o endereço HTTPS indicado nessa página.

## Instalar
- **Android:** no Chrome, menu ⋮ > “Instalar app” ou “Adicionar ao ecrã principal”. O botão dentro da app só aparece se o Chrome o permitir.
- **iPhone:** no Safari, Partilhar > “Adicionar ao ecrã principal”.

## Testar
1. Com internet, abra a app uma vez e actualize a página.
2. Crie uma tarefa, feche a app e volte a abrir: deve continuar lá.
3. Active o modo de avião e abra a app: deve abrir e permitir editar.

Abrir o `index.html` directamente do telemóvel não activa o modo offline nem a instalação.

## Limites dos dados
- Ficam só neste navegador e aparelho. Não há sincronização nem cópia de segurança.
- Limpar os dados do site, usar modo anónimo ou falta de espaço pode apagá-los.
- No iPhone, o Safari e a app instalada podem ter dados separados.
- Não escreva senhas nem informação sensível: os dados não são cifrados. Outros sites do mesmo endereço `utilizador.github.io` podem ler este armazenamento.

## Actualizar
Depois de alterar ficheiros, mude `v1` para `v2` em `sw.js`. Feche todas as janelas da app e volte a abrir.
