# Personaggi

Il gioco carica automaticamente una miniatura articolata per ciascuna delle 15 Leggende. Il design riprende silhouette, costumi e accessori del materiale di riferimento con volti cartoon originali. Modelli importati con lo stesso nome sostituiscono le miniature su quel browser. Gli altri giocatori vedono i propri modelli locali o le miniature base. I ritratti originali compaiono nella collezione e nella mano contro il bot.

## Anteprima 3D

Apri **Battaglia → Editor** o **Modifica** sulla carta della collezione. Nello studio puoi ruotare la miniatura, scegliere una delle cinque animazioni e rivederla dall’inizio. Per un GLB importato, lo studio mostra il nome della clip effettivamente riprodotta o indica se quella richiesta è assente.

## Importazione

In **Battaglia → Editor → Archivio ZIP del Character Lab**, apri un pacchetto che contiene `models/*.glb` e facoltativamente `portraits/*.jpg`. Vanno bene anche PNG e WebP. Lo ZIP viene aperto nel browser. Esempio di corrispondenza automatica: `Marco_Iacchi.glb` → Marco Iacchi.

L’editor accetta anche una cartella, più file GLB o un singolo GLB con scala impostabile. I modelli devono contenere tutte le risorse. Le clip riconosciute sono Idle, Move o Walk, Attack, Special e Defeat, indipendentemente da maiuscole e minuscole. I GLB restano in IndexedDB. I ritratti, le voci e il mazzo restano nella memoria locale del browser. Un cambio di dominio o browser richiede un nuovo import. **Esporta carte** salva roster e mazzo in JSON.
