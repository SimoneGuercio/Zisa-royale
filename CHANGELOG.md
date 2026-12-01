# Changelog

## 1.2 · Giardini della Zisa

- Arena verticale 600 × 960 con canale, attraversamento ai due ponti, palazzo, pietra, aiuole, palme, fontane e torri di squadra. La camera, il puntamento e la HUD si adattano al viewport.
- Quindici modelli cartoon procedurali con palette, silhouette, abiti, volti stilizzati e oggetti distinti. Le articolazioni animano camminata, attacco, potere e caduta. Le carte usano immagini generate dalle miniature 3D.
- Importazione locale di un pacchetto Character Lab ZIP, una cartella, più GLB o un singolo modello. L’editor continua a supportare ritratti, voci, modifiche del personaggio e backup JSON.
- Collezione con riepilogo del mazzo, costo medio, evidenza delle carte selezionate e indicatore a segmenti per l’energia.
- Sincronizzazione di effetti e sconfitta in multiplayer. Gli oggetti 3D dell’ospite hanno un ID persistente e le posizioni vengono interpolate. Il gioco usa ancora Socket.IO con Node; il deploy Worker usa lo stesso protocollo applicativo su HTTPS.
- Conservati storia Git, cartella `backups`, chiavi di salvataggio, ramo release, difficoltà del bot e regole dei poteri di v1.1.
