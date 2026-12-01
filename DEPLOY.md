# Deploy

## Node e Socket.IO

Esegui `npm ci` e `npm start`. Il server ascolta sulla porta definita da `PORT` o su 3000. Il modello `render.yaml` punta a `feature/v1.1-legends` e usa queste stesse istruzioni. Il server conserva le stanze finché l’istanza rimane attiva.

## Worker

Per il deploy alternativo imposta il manifest `.openai/hosting.json` del progetto con un binding D1 `DB`. Applica la migrazione in `drizzle/0000_rooms.sql` tramite il provider. `npm run build` crea `dist/server/index.js` con l’app e le sue risorse incorporate. Le partite via HTTPS usano il browser dell’host per simulare il combattimento, come nel trasporto Socket.IO.
