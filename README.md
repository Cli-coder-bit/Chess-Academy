# Chess Academy

Chess Academy è un progetto web per imparare gli scacchi, allenarsi e giocare senza limiti giornalieri alle lezioni.

## Avvio

Apri `index.html` in un browser oppure pubblica il repository con GitHub Pages.

## Funzioni presenti in questa prima versione

- Interfaccia responsive con sezioni Accademia, Coach, Badge, Nazioni e Copilot.
- Roster iniziale dei coach: Magnus Carlsen (2200), Alex Laser Eyes (1100), Kit (900), Marco (195), Unga Bunga Tonga Bonga (0,5). Gli Elo sono valori fittizi del progetto.
- Profilo locale con nome e un solo badge selezionato.
- Badge iniziale “Matto da Regina” e badge “Sfida qualcuno da NAZIONE”.
- Prime voci della selezione nazioni, incluse Città del Vaticano e Chinese Taipei.
- Russia e Bielorussia sono visualizzate con un riquadro blu che apre l'articolo informativo di Chess.com.
- Voci speciali: Internazionale, Olimpiadi, Non classificata e Unione Europea. “Non classificata” e “Unione Europea” non assegnano il badge nazionale.
- Academy Copilot con richiesta esplicita di condivisione schermo tramite `getDisplayMedia()`, anteprima locale e pulsante per interrompere.

## Importante: stato del Copilot

La condivisione schermo richiede un gesto esplicito dell'utente e il consenso mostrato dal browser. Questa versione **non registra né invia lo schermo a un modello AI**: mostra solo un'anteprima locale. L'analisi AI richiede un backend sicuro e un servizio AI collegato; le chiavi API non devono mai essere inserite nel frontend.

La Web Screen Capture API è disponibile solo in contesti supportati (di norma HTTPS o localhost) e la disponibilità varia per browser e dispositivo. Su Android, un sito web non può garantire la cattura libera di altre app come farebbe un'app nativa con le API e i permessi di sistema. Per questo il Copilot mobile cross-app richiede una successiva app Android o un'integrazione compatibile.

Il Copilot è pensato per spiegare e analizzare partite terminate o posizioni di allenamento su Chess.com, non per fornire mosse durante partite classificate. Su Duolingo aiuta a capire vocaboli, grammatica ed errori senza completare automaticamente le lezioni.

## Roadmap suggerita

1. **v0.1** — lezioni interattive, scacchiera con regole legali e puzzle.
2. **v0.2** — partite di allenamento e avversari bot.
3. **v0.3** — coach AI con backend sicuro e analisi Stockfish.
4. **v0.4** — profilo persistente, XP, progressi, badge e statistiche.
5. **v0.5** — catalogo completo delle 195 voci nazionali, regole badge e voci speciali.
6. **v0.6** — integrazione Copilot e condivisione schermo compatibile con desktop e mobile.
7. **v1.0** — accademia completa.

## Dati e privacy

Il profilo di questa demo è salvato nel localStorage del browser. Non esiste ancora un account online o una sincronizzazione tra dispositivi. Nessun dato dello schermo viene caricato o trasmesso in questa versione.

## Immagini personalizzate dei coach

Puoi aggiungere i ritratti quando vuoi, caricandoli in `assets/coaches/` con questi nomi:

- `magnus-carlsen.png`
- `alex-laser-eyes.png`
- `kit.png`
- `marco.png`
- `unga-bunga-tonga-bonga.png`

Se un file non è ancora presente, resta visibile l'emoji segnaposto. I percorsi si possono cambiare in `index.html`.
