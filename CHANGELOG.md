# Changelog

## 1.7 · Camera di battaglia

- Pulsante **Ravvicina** per vedere i personaggi da più vicino in arena. La camera segue gradualmente il punto in cui si concentrano le unità. **Vista intera** riporta alla panoramica delle due corsie.
- La zona di schieramento viene proiettata sulla camera effettiva. Durante il trascinamento la camera resta ferma.
- La scelta della camera viene salvata nel browser. Con la preferenza di movimento ridotto la vista ravvicinata usa un punto di vista fisso.

## 1.6 · Leggende in primo piano

- Volti con palpebre animate e acconciature scolpite. Occhi, stoffa, pelle, cuoio e metallo reagiscono alla luce in modo distinto usando un singolo materiale per ogni gruppo di parti.
- Equipaggiamento più riconoscibile sulle 15 Leggende, abiti adattati alla superficie del torso e nuovi dettagli su bastone, volante, fiala e accessori.
- Pose a riposo personalizzate e nuova scansione del movimento in attacco, dalla preparazione al colpo e al recupero.
- Ritratti 3D ravvicinati per le carte e inquadratura **Primo piano** nello studio. Disponibile anche per i GLB importati.

## 1.5 · Presentazione di gioco

- Copertina 3D con le Leggende, il palazzo e il paesaggio intorno ai Giardini, con inquadratura dedicata allo smartphone.
- Arena con pietra, prato e acqua più definiti e torri con insegne. Punteggio e timer sopra il campo, mano, prossima carta ed energia nel vassoio sotto l’arena.
- Schieramento con un tocco oppure trascinando una carta. Durante il trascinamento si evidenzia la metà del giocatore. La carta segnala se serve più energia.
- Schermata di fine partita con punteggio e rivincita contro il bot. Comandi per duello e difficoltà raccolti in un pannello. Suoni di battaglia opzionali.
- Collezione con anteprime nel mazzo, livelli nel menu e stile coerente tra battaglia, profilo ed editor.

## 1.4 · Sculture delle Leggende

- Ricostruiti volti, mani, giacche, stivali e acconciature per proporzioni più naturali. I nuovi volti sono modellati in tre dimensioni con orbite, naso, labbra, mandibole ed espressioni distinte.
- I vestiti hanno pieghe nella geometria e sfumature incorporate. Le silhouette riprendono elementi delle illustrazioni come la sedia con ruote animate di Piero, la veste da montagna di Geraci e il berretto a coste di Marco Iacchi.
- Illuminazione dedicata per studio 3D e miniature. L’arena usa i nuovi modelli con le animazioni di battaglia.
- Materiali e forme creati nel gioco. L’importazione di GLB e ritratti personali resta su dispositivo.

## 1.3 · Modelli delle Leggende

- Nuove proporzioni, costumi e accessori per tutte le 15 Leggende. I modelli base riprendono elementi come il grembiule di Bush, la veste di Geraci, la console di Carlaccio e il berretto di Meli.
- Coreografie distinte per gli attacchi, con polsi articolati, cadute e scie colorate per i poteri. L’arena usa le stesse miniature della collezione.
- Studio 3D nell’editor con rotazione manuale e anteprima di riposo, camminata, attacco, potere e sconfitta. Funziona anche con le clip presenti nei GLB importati.
- Geometrie decorative accorpate per articolazione e riusate tra le unità dello stesso personaggio.

## 1.2 · Giardini della Zisa

- Arena verticale 600 × 960 con canale, attraversamento ai due ponti, palazzo, pietra, aiuole, palme, fontane e torri di squadra. La camera, il puntamento e la HUD si adattano al viewport.
- Quindici modelli cartoon procedurali con palette, silhouette, abiti, volti stilizzati e oggetti distinti. Le articolazioni animano camminata, attacco, potere e caduta. Le carte usano immagini generate dalle miniature 3D.
- Importazione locale di un pacchetto Character Lab ZIP, una cartella, più GLB o un singolo modello. L’editor continua a supportare ritratti, voci, modifiche del personaggio e backup JSON.
- Collezione con riepilogo del mazzo, costo medio, evidenza delle carte selezionate e indicatore a segmenti per l’energia.
- Sincronizzazione di effetti e sconfitta in multiplayer. Gli oggetti 3D dell’ospite hanno un ID persistente e le posizioni vengono interpolate. Il gioco usa ancora Socket.IO con Node; il deploy Worker usa lo stesso protocollo applicativo su HTTPS.
- Conservati storia Git, cartella `backups`, chiavi di salvataggio, ramo release, difficoltà del bot e regole dei poteri di v1.1.
