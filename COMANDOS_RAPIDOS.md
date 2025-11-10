# ⚡ Comandos Rápidos - Jogo de Dominó React

## 🚀 Setup Inicial (Fazer uma vez)

```bash
# Navegar para o projeto
cd C:\Projetos\SUI\domino\domino-frontend

# Instalar dependências necessárias
npm install socket.io-client react-router-dom

# Instalar tipos TypeScript
npm install --save-dev @types/react-router-dom
```

## 🎮 Iniciar Desenvolvimento

```bash
# Terminal 1 - Backend
cd C:\Projetos\SUI\domino\domino-backend
npm run start:dev

# Terminal 2 - Frontend
cd C:\Projetos\SUI\domino\domino-frontend
npm run dev
```

## 🧪 Testar o Jogo

### Teste Local (Múltiplas Abas)
```bash
# 1. Inicie o frontend
npm run dev

# 2. Abra 2-4 abas do navegador em:
http://localhost:5173/game/test-room

# 3. Todos devem estar na MESMA sala (test-room)
```

### Teste Mobile/Tablet
```bash
# 1. Encontre seu IP local
ipconfig
# Procure por "IPv4 Address"

# 2. No dispositivo móvel, acesse:
http://SEU_IP:5173/game/test-room
```

## 📝 Configurar Rotas (Fazer uma vez)

### Opção 1: App.tsx
```tsx
// src/App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { DominoGame } from './components/Game';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/game/:roomId" element={<DominoGame />} />
        {/* Outras rotas */}
      </Routes>
    </BrowserRouter>
  );
}
```

### Opção 2: Arquivo de Rotas Separado
```tsx
// src/routes/index.tsx
import { DominoGame } from '../components/Game';

export const routes = [
  {
    path: '/game/:roomId',
    element: <DominoGame />
  }
  // Outras rotas...
];
```

## 🔧 Configurar Backend URL

```tsx
// src/components/Game/DominoGame.tsx
// Linha ~22
const BACKEND_URL = 'http://localhost:3000'; // Ajustar se diferente
```

## 🎨 Adicionar Sons (Opcional)

```bash
# Criar pasta de sons
mkdir -p public/assets/sounds

# Adicionar os arquivos:
# - public/assets/sounds/pedra_jogada.mp3
# - public/assets/sounds/message_received.mp3
# - public/assets/sounds/sound-win.mp3
# - public/assets/sounds/sound-down.mp3
```

## 🐛 Troubleshooting

### WebSocket não conecta
```bash
# Verificar se backend está rodando
curl http://localhost:3000

# Ver logs do backend
cd domino-backend
npm run start:dev
```

### Limpar cache
```bash
# Limpar cache do npm
npm cache clean --force

# Reinstalar node_modules
rm -rf node_modules
npm install

# Limpar cache do Vite
rm -rf node_modules/.vite
```

### Erro de CORS
```typescript
// No backend (main.ts), verificar:
app.enableCors({
  origin: 'http://localhost:5173',
  credentials: true,
});
```

## 📊 Verificar Logs

### Frontend (Console do Navegador)
```
F12 → Console
Procurar por:
[WebSocket] Connected to server
[DominoGame] Game state update
```

### Backend (Terminal)
```
Procurar por:
[SocketIO] Client connected
[Game] Player joined room
```

## 🔍 Debug Mode

### Habilitar logs detalhados
```tsx
// No DominoGame.tsx, descomentar logs:
console.log('[DominoGame] Estado:', state);
```

### Ver WebSocket traffic
```
F12 → Network → WS (WebSocket)
Clique na conexão e veja Messages
```

## 📦 Build para Produção

```bash
# Build otimizado
npm run build

# Preview do build
npm run preview

# Deploy (exemplo Vercel)
vercel deploy
```

## 🧹 Manutenção

```bash
# Atualizar dependências
npm update

# Verificar vulnerabilidades
npm audit

# Corrigir vulnerabilidades
npm audit fix

# Verificar TypeScript
npx tsc --noEmit
```

## 🎯 URLs Importantes

| Descrição | URL |
|-----------|-----|
| Frontend Dev | http://localhost:5173 |
| Backend API | http://localhost:3000 |
| Jogo Teste | http://localhost:5173/game/test-room |
| WebSocket | ws://localhost:3000 |

## 📱 Testes Rápidos

### 1. Teste de Conexão (30 segundos)
```bash
# 1. Inicie backend e frontend
# 2. Abra http://localhost:5173/game/test
# 3. Abra F12 → Console
# 4. Verifique: "[WebSocket] Connected to server"
```

### 2. Teste de Jogo (2 minutos)
```bash
# 1. Abra 2 abas: http://localhost:5173/game/test
# 2. Aguarde distribuição de peças
# 3. Jogue algumas rodadas
# 4. Teste chat
```

### 3. Teste Mobile (1 minuto)
```bash
# 1. Encontre IP: ipconfig
# 2. Acesse do celular: http://IP:5173/game/test
# 3. Teste touch
```

## 🎨 Customização Rápida

### Mudar cores do tema
```css
/* DominoGame.css - linha ~10 */
.domino-game {
  background: linear-gradient(135deg, #SUA_COR_1 0%, #SUA_COR_2 100%);
}
```

### Mudar duração do timer
```tsx
// DominoGame.tsx - linha ~23
const TIMER_DURATION = 30; // Alterar para valor desejado (segundos)
```

### Mudar cores das peças
```tsx
// DominoTile.tsx - linha ~30
const colorMap: Record<number, string> = {
  1: '#SUA_COR',
  // ...
};
```

## 📚 Documentação Rápida

```bash
# Ver documentação completa
cat DOMINO_GAME_README.md

# Ver guia de instalação
cat INSTALACAO_E_TESTE.md

# Ver estrutura do projeto
cat ESTRUTURA_FINAL.md

# Ver checklist
cat CHECKLIST_VALIDACAO.md
```

## 🔑 Variáveis de Ambiente (Criar)

```bash
# .env.local
VITE_BACKEND_URL=http://localhost:3000
VITE_WS_URL=ws://localhost:3000
```

```tsx
// Usar no código:
const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:3000';
```

## 🚦 Checklist Pré-Deploy

```bash
# [ ] Build funciona
npm run build

# [ ] Preview funciona
npm run preview

# [ ] TypeScript sem erros
npx tsc --noEmit

# [ ] Testes manuais ok
# - Conexão WebSocket
# - Jogo completo
# - Chat
# - Responsividade

# [ ] Backend configurado
# - CORS ok
# - WebSocket ok
# - Rotas ok
```

## 💡 Dicas Rápidas

### Performance
```bash
# Bundle analyzer
npm run build -- --analyze
```

### Hot Module Replacement
```bash
# Já ativo no dev mode
npm run dev
```

### TypeScript strict mode
```json
// tsconfig.json
{
  "compilerOptions": {
    "strict": true
  }
}
```

## 🎯 Comandos Mais Usados

```bash
# Top 5 comandos
npm run dev              # Iniciar desenvolvimento
npm run build            # Build para produção
npm install <pacote>     # Instalar nova dependência
npx tsc --noEmit        # Verificar tipos
npm run preview          # Preview do build
```

## 🆘 Comandos de Emergência

```bash
# Resetar tudo
rm -rf node_modules package-lock.json
npm install

# Matar processo na porta 5173
npx kill-port 5173

# Matar processo na porta 3000
npx kill-port 3000

# Forçar reinstalação limpa
npm ci
```

## 📞 Support Checklist

Antes de pedir ajuda, verificar:
- [ ] Backend está rodando?
- [ ] Frontend está rodando?
- [ ] Console tem erros?
- [ ] Network tab mostra WebSocket?
- [ ] CORS configurado no backend?
- [ ] node_modules atualizado?
- [ ] .env configurado?

---

**Salve este arquivo para referência rápida!** 🚀
