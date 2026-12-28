STUDYHUB AI — PROJETO PRONTO PARA PUBLICAÇÃO

O QUE ESTÁ INCLUÍDO
- Site original StudyHub em public/index.html
- Servidor Node.js + Express em server.js
- Endpoint seguro /api/study para as seis funções da StudyHub AI
- Configuração de publicação Render em render.yaml
- .gitignore para não enviar segredos nem node_modules

PUBLICAR NO RENDER (É NECESSÁRIA UMA CONTA)
1. Colocar o conteúdo desta pasta num repositório GitHub privado.
2. No Render, escolher New > Blueprint e ligar esse repositório.
3. O Render lê o render.yaml e prepara o serviço.
4. Nas variáveis de ambiente do serviço, adicionar OPENAI_API_KEY com a chave criada e gerida por um adulto responsável.
5. Confirmar o deploy. O endereço público aparece no painel do Render.

CONFIGURAÇÃO
- Build: npm install
- Start: npm start
- Modelo predefinido: gpt-6.3-astra
- Segredo obrigatório: OPENAI_API_KEY

IMPORTANTE
- Nunca colocar a chave da API no HTML, JavaScript do browser, GitHub ou neste ZIP.
- A API OpenAI é faturada separadamente da subscrição ChatGPT. Definir limites de utilização e acompanhar custos com um adulto responsável.
- O plano gratuito do Render adormece após 15 minutos sem tráfego e pode demorar cerca de um minuto a acordar. É indicado para testes, não para disponibilidade permanente.
- A publicação ainda não foi efetuada: requer acesso à conta GitHub/Render e configuração da chave API pelo titular adulto.
