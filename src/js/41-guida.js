// Guida: capitoli, argomenti, pulsante "?" in ogni sezione e suggerimenti alla prima visita
// sec = sezioni in cui l'argomento compare nel pannello "?" (a agenda, pg pagine, in, p, pr progetto, g, tm, ct, x, s, t)
const HELP_CH=[
 {id:'start',t:'Primi passi',d:'Come è fatta Orbita e da dove cominciare.'},
 {id:'agenda',t:'Agenda e penna',d:'Scrivere, disegnare, correggere e sfogliare.'},
 {id:'conv',t:'Da appunti a note e attività',d:'Trasformare quello che scrivi a mano in lavoro organizzato.'},
 {id:'diary',t:'Diario e calendario',d:'Una pagina per giorno, appuntamenti, Google Calendar.'},
 {id:'proj',t:'Progetti e attività',d:'Dashboard, cartelle, schede attività, stati e colonne.'},
 {id:'in',t:'Raccolta',d:'Tutto quello che aspetta di essere smistato.'},
 {id:'goal',t:'Obiettivi',d:'Traguardi misurabili e promemoria.'},
 {id:'ct',t:'Contatti',d:'Clienti e persone con cui lavori.'},
 {id:'tm',t:'Tempo e fatture',d:'Ore lavorate, tariffe e pro-forma.'},
 {id:'voice',t:'Note vocali',d:'Parla, Orbita scrive.'},
 {id:'x',t:'Explorer e file',d:'I tuoi file di Google Drive, collegati ai progetti.'},
 {id:'tools',t:'Ricerca, annulla e tastiera',d:'Trovare tutto e tornare indietro.'},
 {id:'set',t:'Impostazioni e temi',d:'Aspetto, animazioni, comportamento dei file.'},
 {id:'data',t:'Salvataggio e sicurezza dei dati',d:'Dove sono i tuoi dati e come vengono protetti.'},
 {id:'new',t:'Novità',d:'Le ultime funzioni aggiunte.'}];
const HELP=[
 // primi passi
 {id:'giro',ch:'start',sec:['a','p','s'],t:'Le sezioni di Orbita',w:'Il menu a sinistra porta alle sezioni: Agenda, Raccolta, Progetti, Obiettivi, Tempo, Contatti ed Explorer. In basso trovi Schermo intero, Impostazioni e questa Guida.',
  s:['Tocca un’icona del menu per aprire la sezione.','Il pannello accanto al menu mostra le voci della sezione: toccala di nuovo per nasconderlo o mostrarlo.','Sul telefono il menu è in basso e il pannello si apre dal pulsante ☰.']},
 {id:'accesso',ch:'start',sec:['s'],t:'Collegare Google Drive',w:'Orbita salva tutto sul tuo Google Drive, nella cartella “Orbita”. Senza collegamento funziona lo stesso, ma i dati restano solo sul dispositivo.',
  s:['Al primo avvio scegli “Accedi con Google”.','In alto a destra vedi lo stato: “Salvato su Drive” con l’ora dell’ultimo salvataggio.','Se compare “Riconnetti Google”, toccalo e conferma l’accesso.']},
 {id:'installa',ch:'start',sec:['s'],t:'Installarla come app',w:'Orbita si installa sul tablet come un’app vera: si apre a tutto schermo e si aggiorna da sola.',
  s:['In Chrome apri il menu ⋮ e scegli “Installa app” o “Aggiungi a schermata Home”.','Per avere subito l’ultima versione: Impostazioni › Informazioni › Controlla aggiornamenti.','“Espandi” nel menu porta a tutto schermo; Indietro o Esc ne escono.']},
 // agenda
 {id:'agende',ch:'agenda',sec:['a'],t:'Le agende',w:'Ogni agenda è un quaderno con copertina, colore e tipo di carta. Puoi averne quante vuoi e archiviare quelle finite.',
  s:['“+ Nuova agenda” nel pannello ne crea una.','Tieni premuta un’agenda per rinominarla, cambiarne colore e carta, archiviarla o eliminarla.','Le agende eliminate restano 30 giorni nel Cestino.']},
 {id:'penna',ch:'agenda',sec:['pg'],demo:'pen',t:'Scrivere e disegnare',w:'Con la S Pen scrivi come su carta. La barra degli strumenti ha penna, evidenziatore, gomma, selezione, lazo e forme.',
  s:['Scegli lo strumento, il colore e lo spessore dalla barra; il “+” colorato aggiunge un colore tuo (toccalo di nuovo per cambiarlo o toglierlo).','“Solo penna”: il dito sposta e ingrandisce la pagina, la penna scrive.','Tieni ferma la penna alla fine di un tratto: linee, cerchi e rettangoli diventano perfetti.','Il pulsante “Gomma” sempre visibile cancella al volo; puoi spostarlo dove preferisci.']},
 {id:'barra',ch:'agenda',sec:['pg','s'],t:'Spostare la barra degli strumenti',w:'La barra si sposta dove ti è più comoda e si aggancia ai bordi. La disposizione dei tasti resta sempre la stessa, a meno che in Impostazioni attivi la riduzione mentre scrivi.',
  s:['Tieni premuto un punto vuoto della barra e trascinala.','Avvicinala a un bordo: si aggancia e diventa verticale o orizzontale.','Il pulsante con le due frecce cambia l’orientamento.']},
 {id:'sfoglia',ch:'agenda',sec:['pg'],t:'Sfogliare le pagine',w:'Le pagine si girano come un quaderno; su schermo largo ne vedi due affiancate.',
  s:['Usa le frecce in basso o scorri con un dito verso destra o sinistra.','Tocca “Pagine 3–4” per vedere tutte le miniature e saltare a una pagina.','Due dita per ingrandire e spostarti nella pagina.']},
 {id:'foto',ch:'agenda',sec:['pg'],t:'Foto, scansioni e PDF',w:'Nelle pagine puoi mettere foto, documenti scansionati e pagine di PDF, e scriverci sopra.',
  s:['Pulsante immagine nella barra in basso: foto, scatta, scansiona, pagine da PDF.','Scansione: sposta i quattro angoli sui bordi del foglio, scegli “Documento” e aggiungi la pagina.','Per spostare o ridimensionare una foto: lazo e tocca la foto.','“+ Agenda da un PDF” nel pannello Agenda crea un’agenda dalle pagine del PDF.']},
 {id:'audio',ch:'agenda',sec:['pg'],t:'Registrare mentre scrivi',w:'Il microfono nella barra in basso registra l’audio della riunione; ogni tratto che scrivi ricorda il momento.',
  s:['Tocca il microfono per iniziare, di nuovo per fermare.','Le cuffie aprono il lettore: ▶ riascolta; i tratti non ancora scritti in quel momento restano chiari.','“Tocca un tratto” e poi tocca una parola: l’audio riparte da quando l’hai scritta.']},
 {id:'esporta',ch:'agenda',sec:['pg','pr'],t:'Esportare in PDF',w:'Pagine, agende intere e progetti diventano un PDF da mandare a un cliente.',
  s:['Agenda: pulsante immagine › “Esporta in PDF…” › pagine aperte o tutta l’agenda.','Progetto: menu ⋯ › “Esporta in PDF”: attività per stato, note e schemi.']},
 {id:'lazo',ch:'agenda',sec:['pg'],demo:'lasso',t:'Selezionare, spostare e copiare',w:'Con il lazo selezioni tratti per spostarli, copiarli, cambiarne colore o cancellarli.',
  s:['Scegli il lazo e circonda i tratti.','Trascina la selezione per spostarla, oppure usa il menu che compare.','Annulla e Ripeti della barra valgono per la scrittura.']},
 // conversione
 {id:'aree',ch:'conv',sec:['pg','in'],demo:'areas',t:'Le aree: da appunti a note e attività',w:'Orbita riconosce da sola i blocchi di scrittura nella pagina. Ogni blocco può diventare una nota o un’attività di un progetto.',
  s:['Tocca “Smista in progetti” nella barra (l’icona con i riquadri tratteggiati): i blocchi vengono evidenziati.','Tocca un blocco: scegli Nota o Attività e il progetto, oppure Appuntamento (va nel diario e nel calendario, con orario letto dalla scrittura).','Il testo viene trascritto da solo; il ritaglio originale resta collegato.','“Non è una nota: ignora” toglie il blocco dagli smistamenti.']},
 {id:'converti',ch:'conv',sec:['pg','pr'],t:'Testo, disegno o entrambi',w:'Nel riquadro di assegnazione la riga “Converti” decide come trattare il blocco.',
  s:['Auto: le righe scritte diventano testo, riquadri e frecce restano schema.','Testo: tutto viene trascritto.','Disegno: niente trascrizione, solo lo schema.','Testo + disegno: trascrive e tiene anche il disegno.','Hai sbagliato? Menu ⋯ della nota o dell’attività › Converti come…']},
 {id:'schemi',ch:'conv',sec:['pr'],demo:'schema',t:'Gli schemi',w:'Uno schema disegnato a mano resta collegato all’agenda: lo vedi nell’attività e, se lo correggi sull’agenda, si aggiorna.',
  s:['Tocca lo schema per vederlo a tutto schermo; due dita o doppio tocco per ingrandire.','“Modifica nell’agenda” apre la pagina; poi “← Torna all’attività”.','Una copia PNG si salva da sola su Drive: cartella del progetto › Schemi.','Anche se cancelli l’agenda, lo schema resta nell’attività.']},
 {id:'riconosc',ch:'conv',sec:['pg','s'],t:'Riconoscimento della scrittura',w:'Orbita usa il riconoscimento della scrittura di Google (lo stesso di Gboard) e lo migliora con i tuoi dati.',
  s:['Tra le interpretazioni possibili sceglie quella con parole che conosce: progetti, contatti, note.','Quando correggi una trascrizione, ricorda la correzione e la applica le volte seguenti.','Impostazioni › Agenda e scrittura: accendi o spegni, rivedi e togli le parole imparate.']},
 {id:'ritaglio',ch:'conv',sec:['pr'],t:'Ritaglio e trascrizione',w:'Ogni nota nata dall’agenda conserva il ritaglio originale.',
  s:['“Mostra ritaglio” nella scheda o “Originale” nella nota lo fa vedere.','“Vai all’agenda” apre la pagina con il blocco evidenziato.','Menu ⋯ › Ritrascrivi rifà la trascrizione.']},
 // diario e calendario
 {id:'diario',ch:'diary',sec:['pg','a','cal'],t:'Il Diario',w:'Un’agenda sempre presente con una pagina per ogni giorno. Non si può eliminare.',
  s:['Menu Agenda › “Diario · oggi”, oppure tocca la sua copertina.','A destra della pagina i cavalierini: tocca un mese, poi un giorno. “Oggi” torna al giorno corrente.','Le frecce sfogliano i giorni; “+” aggiunge un’altra pagina allo stesso giorno.','Un puntino sul giorno: c’è qualcosa di scritto (viola) o un appuntamento (rosso).','In cima a ogni giorno: “Oggi festeggia perché…” con una frase nuova ogni giorno, “Oggi vivi per…” (toccalo e scrivi il tuo motivo) e “In programma” con ciò che dura tutto il giorno.','Sul margine sinistro gli orari dalle 7: appuntamenti e scadenze con orario sono fasce colorate, così vedi a colpo d’occhio gli spazi liberi. Tocca l’orario di una fascia per vedere o modificare i dettagli.','Sul telefono tocca la data in basso per scegliere mese e giorno.']},
 {id:'appdiario',ch:'diary',sec:['pg','cal'],t:'Appuntamenti scritti a mano',w:'Scrivi un orario nel diario (“ore 15 riunione Rossi”, “dalle 9 alle 11 sopralluogo”, “domani 10:30 dentista”): accanto alla riga compare una proposta.',
  s:['✓ la aggiunge al calendario; ✕ la scarta.','Tocca il testo della proposta per correggere titolo, giorno e orari prima di salvarla.','Una volta aggiunto, l’etichetta verde apre l’appuntamento.']},
 {id:'calendario',ch:'diary',sec:['cal'],t:'Il Calendario',w:'Mese, settimana e giorno: appuntamenti, scadenze delle attività e giorni del diario.',
  s:['“+ Appuntamento” o tocca un’ora nella vista settimana.','Trascina un appuntamento o una scadenza su un altro giorno per spostarli.','Toccando un giorno vedi il dettaglio e “Apri la pagina del diario”.']},
 {id:'gcal',ch:'diary',sec:['cal','s'],t:'Google Calendar',w:'Gli appuntamenti di Orbita vanno sul tuo calendario Google e quelli presi lì compaiono in Orbita.',
  s:['Calendario › “Collega Google Calendar”, oppure Impostazioni › Account e Drive.','Google chiede il permesso di gestire gli eventi: accetta.','La sincronizzazione è automatica a ogni salvataggio; “Sincronizza ora” la forza.','Gli appuntamenti vanno sul calendario dell’account Google con cui accedi a Orbita: per vederli sul telefono aggiungi quell’account all’app Google Calendar, oppure condividi quel calendario con il tuo account personale.','Nella scheda appuntamento: Ripeti, Promemoria (notifica sul telefono), Invitati (ricevono l’email) e link Google Meet.','Impostazioni › Account e Drive: scadenze delle attività su Google e altri calendari da vedere come fasce grigie (prima condividili con l’account di Orbita).']},
 // progetti
 {id:'dash',ch:'proj',sec:['p'],t:'La dashboard',w:'La dashboard riassume i progetti con riquadri che puoi spostare, ridimensionare e scegliere.',
  s:['“Modifica layout” per spostare, ridimensionare e nascondere i riquadri; “Fatto” per finire.','Tocca i numeri in alto per aprire l’elenco completo (attività scadute, di oggi, ecc.).']},
 {id:'cartelle',ch:'proj',sec:['p'],demo:'drag',t:'Cartelle e progetti',w:'I progetti si organizzano in cartelle, come sul computer.',
  s:['Scrivi il nome in “+ Nuovo progetto” e premi Invio.','Trascina un progetto su una cartella per spostarlo (col dito: tieni premuto un attimo, poi trascina).','Menu ⋯ del progetto: rinomina, colore, cliente, archivia, elimina.']},
 {id:'attivita',ch:'proj',sec:['pr'],t:'Attività: tabella e Kanban',w:'Le attività del progetto si vedono in tabella o a colonne (Kanban), divise per stato.',
  s:['“+ Aggiungi attività” a sinistra: scrivi e tocca fuori per crearla.','Trascina la maniglia ⠿ per riordinare; trascina le intestazioni per spostare le colonne.','“Colonne” sceglie quali vedere; “Gestisci stati” crea i tuoi stati.','Kanban: trascina una scheda in un’altra colonna per cambiarne lo stato.']},
 {id:'ricorrenti',ch:'proj',sec:['pr','cal'],t:'Attività ricorrenti',w:'Un’attività può ripetersi ogni giorno, settimana, mese o anno.',s:['Nella scheda attività: “Ripeti” e scegli la frequenza.','Quando la completi nasce subito la successiva, con la nuova scadenza.']},
 {id:'scheda',ch:'proj',sec:['pr'],t:'La scheda attività',w:'Tocca un’attività per aprirne la scheda completa.',
  s:['Stato, scadenza con orario (senza orario vale tutto il giorno), durata, assegnatari (anche più di uno), Importante e Urgente.','Descrizione con grassetto, elenchi e tabelle; liste di controllo; allegati.','A destra le note collegate: scrivine una o collega una nota del progetto.','Il timer ▶ conta il tempo impiegato.']},
 {id:'note',ch:'proj',sec:['pr'],t:'Le note del progetto',w:'Le note raccolgono idee e appunti del progetto. Quelle collegate a un’attività compaiono nella sua scheda.',
  s:['Trascina la nota con ⠿ su un’attività per collegarla.','Menu ⋯ › Modifica, poi Salva o Annulla.','Menu ⋯ › Elimina (tocca due volte per confermare).']},
 // raccolta
 {id:'raccolta',ch:'in',sec:['in'],t:'La Raccolta',w:'Qui finisce tutto quello che non è ancora smistato: blocchi dell’agenda non assegnati e note vocali.',
  s:['Per ogni elemento scegli il progetto e se è nota o attività.','“Ignora” lo toglie dalla Raccolta senza cancellarlo.','Il numero sull’icona dice quanti elementi aspettano.']},
 // obiettivi
 {id:'obiettivi',ch:'goal',sec:['g'],t:'Gli obiettivi',w:'Un obiettivo ha una misura (es. 10 clienti) e mostra quanto manca con un anello.',
  s:['“+ Nuovo obiettivo”: traguardo, misura e step per arrivarci.','Aggiorna il valore con + e −: lo storico disegna il grafico.','Collega un progetto (conta le attività completate) o singole attività: l’avanzamento si aggiorna da solo.']},
 {id:'promemoria',ch:'goal',sec:['g','s'],t:'Promemoria degli obiettivi',w:'Orbita può chiederti ogni giorno, settimana o mese di aggiornare il numero.',
  s:['Nella pagina dell’obiettivo attiva il promemoria e scegli la frequenza.','Quando è il momento compare una richiesta: inserisci il valore e Salva.','Puoi spegnere tutti i promemoria in Impostazioni.']},
 // contatti
 {id:'contatti',ch:'ct',sec:['ct','pr'],t:'Aziende, persone e clienti',w:'Le aziende (ragione sociale, P.IVA, SDI/PEC) possono avere più persone collegate; un’azienda o una persona fa da cliente di un progetto.',
  s:['“+ Nuova azienda” e “+ Nuova persona”; nella scheda di un’azienda “+ Aggiungi persona” o “Collega esistente”.','Nel menu ⋯ del progetto scegli il cliente.','Assegnando un’attività vedi prima i contatti del cliente, poi “Aggiungi altri”.']},
 // tempo
 {id:'tempo',ch:'tm',sec:['tm','pr'],t:'Registrare il tempo',w:'Il tempo si registra con il timer ▶ o scrivendo la durata (es. 1h 30m).',
  s:['Avvia il timer dalla tabella o dalla scheda; fermalo con ■.','Nel campo “+” scrivi il tempo da aggiungere.','La sezione Tempo raggruppa le ore per cliente e progetto.']},
 {id:'fatture',ch:'tm',sec:['tm'],t:'Prospetto ore ed esportazione',w:'Dalle ore registrate Orbita prepara un prospetto (pro forma) da stampare o salvare in PDF.',
  s:['“Dati e tariffe”: i tuoi dati e le tariffe orarie.','Scegli cliente e periodo, poi “Crea prospetto” e “Stampa / PDF”.','“Esporta CSV” porta le ore in un foglio di calcolo. Il prospetto non sostituisce la fattura elettronica.']},
 // voce
 {id:'voce',ch:'voice',sec:['in','a','p'],t:'Note vocali',w:'Il pulsante col microfono in basso a destra registra una nota: Orbita scrive mentre parli.',
  s:['Tocca il microfono e parla; tocca di nuovo per fermare.','La nota va nella Raccolta; l’audio su Drive in Orbita › Note vocali.','Se il testo è sbagliato, correggilo nella Raccolta.']},
 // explorer
 {id:'explorer',ch:'x',sec:['x'],t:'Explorer',w:'Explorer mostra il tuo Google Drive come le cartelle del computer.',
  s:['A sinistra: Il mio Drive, Recenti, Speciali, Condivisi e le cartelle dei progetti.','Doppio tocco apre una cartella; Backspace o ↑ torna su.','Visualizza: icone, elenco, dettagli; Ordina per nome, data, tipo.']},
 {id:'assegna',ch:'x',sec:['x','pr'],demo:'assign',t:'Assegnare file a un progetto',w:'Un file di Drive si collega a un progetto o a un’attività senza duplicarlo.',
  s:['Seleziona il file e tocca “Assegna a progetto”, oppure trascinalo su un progetto a sinistra.','Scegli “Al progetto” o un’attività: il file diventa un allegato.','Per staccarlo: di nuovo “Assegna a progetto” › Togli da …','In Impostazioni scegli se collegare (scorciatoia), spostare o copiare.']},
 {id:'rilascio',ch:'x',sec:['x','pr'],demo:'drop',t:'Trascinare file da altre app',w:'Puoi trascinare file da Gmail, dal gestore file o dal desktop dentro Orbita: vengono caricati su Drive.',
  s:['Apri Orbita e l’altra app in schermo diviso.','Trascina il file sull’elenco dell’Explorer, su un progetto, sulla sezione File o sugli Allegati di un’attività.','Il punto di arrivo si illumina: rilascia.']},
 // strumenti
 {id:'ricerca',ch:'tools',sec:['a','p','x','in'],t:'Ricerca globale',w:'Cerca tra progetti, attività, note (anche il testo scritto a mano), contatti, obiettivi e agende.',
  s:['Tocca “Cerca” in alto o premi Ctrl+K.','Scrivi una o più parole; le frecce scelgono, Invio apre.']},
 {id:'annulla',ch:'tools',sec:['p','pr','t'],t:'Annulla, ripeti e cestino',w:'Quasi tutto si annulla: progetti, attività, note, cartelle, dashboard.',
  s:['Frecce in alto, oppure Ctrl+Z e Ctrl+Y.','Dopo un’eliminazione compare “Annulla” in basso.','Il Cestino tiene tutto per 30 giorni: Ripristina o Elimina per sempre.','“Cerca dati scomparsi” cerca nelle copie su Drive e recupera uno per uno progetti, obiettivi, contatti, note e attività che non ci sono più.']},
 {id:'tastiera',ch:'tools',sec:['a','p','x'],t:'Scorciatoie da tastiera',w:'Con la tastiera del tablet vai più veloce.',
  s:['Ctrl+K cerca · Ctrl+Z annulla · Ctrl+Y ripeti.','Esc chiude menu e finestre (non l’app); Indietro fa lo stesso.','Nell’Explorer: Invio apre, Canc elimina, F2 rinomina, Backspace torna su, doppio clic apre.']},
 // impostazioni
 {id:'temi',ch:'set',sec:['s'],t:'Temi e animazioni',w:'Scegli l’aspetto: Orbita, HUD, Oro, Chiaro o Plancia, e il tipo di animazioni.',
  s:['Impostazioni › Aspetto.','Animazioni: olografiche, classiche o spente (più veloce sui dispositivi lenti).']},
 {id:'filemodo',ch:'set',sec:['s','x'],t:'Come vengono assegnati i file',w:'Quando assegni un file a un progetto, Orbita può collegarlo, spostarlo o copiarlo.',
  s:['Collega: crea una scorciatoia nella cartella del progetto (consigliato).','Sposta: il file va nella cartella del progetto.','Copia: ne fa una copia; Chiedi ogni volta: decidi tu di volta in volta.']},
 {id:'guidaset',ch:'set',sec:['s'],t:'Suggerimenti e guida',w:'Alla prima visita di ogni sezione compare un suggerimento. Il pulsante “?” in alto mostra sempre l’aiuto della pagina.',
  s:['Impostazioni › Avvisi e guida: accendi o spegni i suggerimenti.','“Rivedi i suggerimenti” li fa ricomparire tutti.']},
 // dati
 {id:'dati',ch:'data',sec:['s'],t:'Dove sono i tuoi dati',w:'I dati stanno nell’archivio interno del tablet e sul tuo Google Drive, cartella Orbita.',
  s:['Su Drive: “Orbita indice.json” e la cartella Agende, un file per agenda.','Ogni giorno Orbita fa una copia in Orbita › Copie e tiene le ultime 14.','Se lo stesso dato cambia su due dispositivi, la versione in conflitto finisce in Copie: niente va perso.','Impostazioni › Dati e spazio: spazio usato, protezione dell’archivio e “Scarica copia completa” per tenere un file con tutti i dati.']},
 {id:'offline',ch:'data',sec:['s'],t:'Senza connessione',w:'Orbita funziona anche offline: salva sul tablet e invia a Drive appena torna la rete.',
  s:['In alto vedi “Offline · salvato sul tablet” o “Modifiche da salvare”.','Al ritorno della rete il salvataggio riparte da solo.']},
 // novità
 {id:'n-gcal2',ch:'new',sec:[],t:'Calendario completo con Google',w:'Notifiche, appuntamenti ricorrenti, inviti e Meet, scadenze su Google, altri calendari nel diario.',s:[]},
 {id:'n-ric',ch:'new',sec:[],t:'Riconoscimento più preciso',w:'Righe divise meglio, tempi veri della penna, contesto della riga precedente, parole note e correzioni imparate.',s:[]},
 {id:'n-dic7',ch:'new',sec:[],t:'Aziende, sezioni e appuntamenti dalle note',w:'Aziende con più persone; Impostazioni › Aspetto per spegnere sezioni; tipo Appuntamento quando smisti un blocco; obiettivi riordinabili trascinando; il palmo non sposta più la pagina.',s:[]},
 {id:'n-recupero',ch:'new',sec:[],t:'Niente più dati persi tra dispositivi',w:'Se tablet e telefono modificano insieme, Orbita ora unisce i dati invece di tenerne una sola versione. Cestino › “Cerca dati scomparsi” ritrova nelle copie progetti, obiettivi, contatti, note e attività spariti.',s:[]},
 {id:'n-riquadri',ch:'new',sec:[],t:'Diario con riquadri e orari',w:'Ogni giorno del diario mostra la frase del giorno, il tuo “Oggi vivi per…” e le scadenze; le attività hanno anche l’orario; rinominare un progetto rinomina la sua cartella su Drive.',s:[]},
 {id:'n-audio',ch:'new',sec:[],t:'Audio collegato e PDF',w:'Registra mentre scrivi e riascolta toccando i tratti; esporta pagine e progetti in PDF.',s:[]},
 {id:'n-diario',ch:'new',sec:[],t:'Diario, Calendario e Kanban',w:'Diario con cavalierini, appuntamenti scritti a mano, calendario con Google, Kanban e attività ricorrenti.',s:[]},
 {id:'n-foto',ch:'new',sec:[],t:'Foto, scansioni e PDF',w:'Inserisci immagini e documenti nelle pagine e scrivici sopra.',s:[]},
 {id:'n-imp',ch:'new',sec:[],t:'Impostazioni riordinate',w:'Divise per argomento, con interruttori, stato del salvataggio, spazio usato e copia completa scaricabile.',s:[]},
 {id:'n-colori',ch:'new',sec:[],t:'Colori personalizzati',w:'Il “+” colorato accanto alle tavolozze (penna, progetti, agende, obiettivi, stati) apre il selettore libero.',s:[]},
 {id:'n-barra',ch:'new',sec:[],t:'Barra degli strumenti stabile',w:'La barra non si riduce più da sola mentre scrivi: se ti piaceva, riattivala in Impostazioni › Agenda e scrittura.',s:[]},
 {id:'n-guida',ch:'new',sec:[],t:'Guida con animazioni',w:'Nuova sezione Guida, pulsante “?” in ogni pagina e suggerimenti alla prima visita.',s:[]},
 {id:'n-schemi',ch:'new',sec:[],t:'Schemi nelle note',w:'Testo e disegni vengono separati; gli schemi restano collegati all’agenda e salvati in PNG su Drive.',s:[]},
 {id:'n-rilascio',ch:'new',sec:[],t:'Trascina file da altre app',w:'Rilascia i file su Explorer, progetti e attività per caricarli su Drive.',s:[]},
 {id:'n-togli',ch:'new',sec:[],t:'Togliere file dai progetti',w:'In “Assegna a progetto” trovi “Togli da …”.',s:[]},
 {id:'n-archivio',ch:'new',sec:[],t:'Agende grandi senza rallentamenti',w:'Nuovo archivio interno: centinaia di pagine, salvataggi istantanei.',s:[]}];
// suggerimenti brevi alla prima visita
const TIPS={a:['Tocca un’agenda per aprirla; tienila premuta per le opzioni.','Il “?” in alto spiega ogni sezione.'],
 pg:['“Solo penna”: col dito sfogli e ingrandisci, con la penna scrivi.','Il pulsante “Smista in progetti” trasforma i blocchi scritti in note e attività.'],
 p:['Trascina i progetti nelle cartelle; tocca i numeri in alto per gli elenchi completi.','“Modifica layout” per sistemare i riquadri.'],
 pr:['Tocca un’attività per la scheda completa; trascina ⠿ per riordinare.','Trascina file da altre app sulla sezione File.'],
 in:['Qui aspettano i blocchi non assegnati e le note vocali: smistali in un progetto.'],
 g:['Crea un obiettivo con un numero da raggiungere e attiva il promemoria.'],
 tm:['Le ore registrate con ▶ finiscono qui, raggruppate per cliente.'],
 ct:['I contatti diventano clienti dei progetti e assegnatari delle attività.'],
 x:['Seleziona un file e usa “Assegna a progetto”, o trascinalo su un progetto a sinistra.'],
 cal:['Qui vedi appuntamenti e scadenze; trascinali per spostarli. Collega Google Calendar per averli anche sul telefono.'],
 s:['Le impostazioni sono divise per argomento nel pannello a sinistra: aspetto, scrittura, Drive, avvisi, dati.']};
const helpOn=()=>lsGet('orbita-suggerimenti',true)!==false;
// chiave della pagina corrente per il pannello "?" e i suggerimenti
function helpKey(){if(view==='pages')return'pg';if(view!=='lib')return'a';const t=libTab;if(t.startsWith('p:'))return'pr';if(t==='h'||t.startsWith('h:'))return'h';if(t==='cal')return'cal';if(t==='r')return'a';if(t.startsWith('dl:'))return'p';if(t.startsWith('g:'))return'g';return secOf(t)}
// pagina Guida
function helpCard(h,open){const c=el('article','hp-c'+(open?' open':''));c.id='hp-'+h.id;const hd=el('button','hp-h');hd.append(el('span','hp-t',h.t),el('span','hp-ch','▾'));c.append(hd);
  const bd=el('div','hp-b');bd.append(el('p','hp-w',h.w));if(h.demo){const d=el('div','hp-demo');d.dataset.demo=h.demo;bd.append(d)}
  if(h.s.length){const ol=el('ol','hp-s');for(const x of h.s)ol.append(el('li',null,x));bd.append(ol)}c.append(bd);
  hd.onclick=()=>{c.classList.toggle('open');if(c.classList.contains('open'))helpDemos(c)};if(open)setTimeout(()=>helpDemos(c),0);return c}
function renderHelp(body,h1){h1.textContent='Guida';const ch=libTab.startsWith('h:')?libTab.slice(2):null,top=el('div','hp-top'),q=el('input','hp-q');q.placeholder='Cerca nella guida…';q.type='search';top.append(q);body.append(top);const out=el('div','hp-out');body.append(out);
  const draw=()=>{out.innerHTML='';const v=q.value.trim().toLowerCase();
    if(v){const L=HELP.filter(h=>(h.t+' '+h.w+' '+h.s.join(' ')).toLowerCase().includes(v));if(!L.length)out.append(el('p','empty','Nessun argomento trovato.'));for(const h of L)out.append(helpCard(h,L.length<=3));return}
    if(!ch){const g=el('div','hp-grid');for(const c of HELP_CH){const b=el('button','hp-chb'+(c.id==='new'?' nw':''));b.append(el('b',null,c.t),el('span',null,c.d),el('span','hp-n',HELP.filter(h=>h.ch===c.id).length+' argomenti'));b.onclick=()=>goSec('h:'+c.id);g.append(b)}out.append(g);return}
    const C=HELP_CH.find(c=>c.id===ch);if(!C){goSec('h');return}const bk0=el('button','b sm','‹ Tutti i capitoli');bk0.onclick=()=>goSec('h');out.append(bk0,el('h2','hp-cht',C.t),el('p','lbl',C.d));
    const L=HELP.filter(h=>h.ch===ch);L.forEach((h,i)=>out.append(helpCard(h,i===0||location.hash==='#'+h.id)))};
  q.oninput=draw;draw();if(helpGo){const t=document.getElementById('hp-'+helpGo);helpGo=null;if(t){t.classList.add('open');helpDemos(t);setTimeout(()=>t.scrollIntoView({block:'start',behavior:'smooth'}),80)}}}
var helpGo=null;function openHelp(id){const h=HELP.find(x=>x.id===id);helpPanelClose();if(view!=='lib'){bk=null;setView('lib')}helpGo=id;goSec('h:'+(h?h.ch:'start'))}
function helpPanel(P){P.append(el('h4',null,'Guida'),pItem('Tutti i capitoli',null,libTab==='h',()=>goSec('h')));for(const c of HELP_CH)P.append(pItem(c.t,null,libTab==='h:'+c.id,()=>goSec('h:'+c.id)))}
// pannello "?" della pagina corrente
var helpPn=null;
function helpPanelClose(){if(helpPn){const n=helpPn;helpPn=null;animOut(n,()=>n.remove())}}
function helpToggle(){if(helpPn){helpPanelClose();return}const k=helpKey(),L=HELP.filter(h=>h.sec.includes(k)),pn=el('aside','hp-pn');helpPn=pn;
  const hd=el('div','hp-pnh');hd.append(el('b',null,'Aiuto · '+({a:'Agenda',pg:'Pagine dell’agenda',p:'Progetti',pr:'Progetto',in:'Raccolta',g:'Obiettivi',tm:'Tempo',ct:'Contatti',x:'Explorer',s:'Impostazioni',t:'Cestino',h:'Guida',cal:'Calendario'}[k]||'Orbita')));
  const x=el('button','b','✕');x.setAttribute('aria-label','Chiudi aiuto');x.onclick=helpPanelClose;hd.append(el('span','grow'),x);pn.append(hd);
  const bd=el('div','hp-pnb');(L.length?L:HELP.filter(h=>h.ch==='start')).forEach((h,i)=>{const c=helpCard(h,i===0);const a=el('button','b sm hp-more','Apri nella Guida ›');a.onclick=()=>openHelp(h.id);c.querySelector('.hp-b').append(a);bd.append(c)});
  pn.append(bd);document.body.append(pn)}
// pulsanti "?": intestazione delle sezioni e barra dell'agenda
(function(){const h=document.querySelector('.lib-h');if(h){const b=el('button','b hp-q-b','?');b.id='hHelp';b.title='Aiuto su questa pagina';b.setAttribute('aria-label','Aiuto su questa pagina');b.onclick=e=>{e.stopPropagation();helpToggle()};h.append(b)}
  const n=document.getElementById('nav');if(n){const b=el('button','b hp-q-b','?');b.id='navHelp';b.title='Aiuto';b.setAttribute('aria-label','Aiuto sull’agenda');b.onclick=e=>{e.stopPropagation();helpToggle()};n.insertBefore(b,document.getElementById('syncNav'))}})();
// suggerimento alla prima visita
var tipEl=null;
function helpTip(){if(tipEl){tipEl.remove();tipEl=null}if(!helpOn()||view==='login'||document.querySelector('.sheet-bg:not([hidden]),.fig-full'))return;const k=helpKey(),T=TIPS[k];if(!T)return;const seen=lsGet('orbita-suggerimenti-visti',{});if(seen[k])return;
  const anchor=view==='pages'?document.getElementById('navHelp'):document.getElementById('hHelp');if(!anchor||!anchor.offsetParent)return;
  const t=el('div','hp-tip');t.setAttribute('role','status');const ul=el('ul');for(const x of T)ul.append(el('li',null,x));const f=el('div','hp-tipf'),more=el('button','b sm','Guida'),ok=el('button','b sm pri','Ho capito');f.append(more,el('span','grow'),ok);t.append(el('b',null,'Suggerimento'),ul,f);
  const done=()=>{seen[k]=1;lsSet('orbita-suggerimenti-visti',seen);if(tipEl===t){tipEl=null;animOut(t,()=>t.remove())}};ok.onclick=done;more.onclick=()=>{done();helpToggle()};
  document.body.append(t);tipEl=t;const r=anchor.getBoundingClientRect(),w=t.offsetWidth,hgt=t.offsetHeight;
  t.style.left=Math.max(8,Math.min(innerWidth-w-8,r.right-w))+'px';t.style.top=(view==='pages'?Math.max(8,r.top-hgt-10):r.bottom+10)+'px';t.classList.toggle('up',view==='pages')}
var tipT=0;function helpTipSoon(){clearTimeout(tipT);tipT=setTimeout(helpTip,700)}
// animazioni: riempite dal modulo delle dimostrazioni, se presente
function helpDemos(root){if(typeof demoMount!=='function')return;root.querySelectorAll('.hp-demo:not(.on)').forEach(d=>{d.classList.add('on');demoMount(d,d.dataset.demo)})}
