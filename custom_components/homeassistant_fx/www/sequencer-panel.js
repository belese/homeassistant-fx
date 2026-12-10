const DOMAIN = "homeassistant_fx";
const PIXELS_PER_SECOND = 48;
const createId = (prefix) =>
  `${prefix}_${globalThis.crypto?.randomUUID?.() || `${Date.now()}_${Math.random().toString(36).slice(2, 8)}`}`;

const TEXT = {
  en: {
    title: "FX Sequencer",
    subtitle: "Build, audition, and save lighting sequences",
    library: "Library",
    newSequence: "New sequence",
    sequence: "Sequence",
    name: "Name",
    loop: "Loop sequence",
    timeline: "Timeline",
    total: "Total",
    addStep: "Add clip",
    addTrack: "Add rack",
    track: "Track",
    groupLights: "Track lights",
    refreshLights: "Refresh lights",
    studioView: "Studio",
    liveView: "Live view",
    targetSearch: "Search lights",
    targetAreas: "Select an area",
    targetLabels: "Select a label",
    targetHint: "Choose individual lights or select a whole area or label.",
    onAir: "On air",
    currentSequence: "Current sequence",
    noActiveSequence: "No sequence is currently playing",
    liveLights: "Live lights",
    launchSequence: "Play a sequence",
    lightOn: "On",
    lightOff: "Off",
    brightnessLabel: "Brightness",
    liveAudio: "Audio reactive",
    liveMode: "Live output",
    allLights: "All available lights",
    transitionLegend: "Striped area = transition",
    removeTrack: "Remove track",
    inspector: "Clip inspector",
    closeInspector: "Close clip settings",
    openInspector: "Clip settings",
    chooseStep: "Select a timeline clip to edit it",
    duration: "Duration (seconds)",
    transition: "Transition (seconds)",
    brightness: "Brightness",
    brightnessEnvelope: "Brightness envelope",
    brightnessEnvelopeHelp: "Click the line to add a point. Drag points to adjust time and level. Select a middle point and choose Remove point to delete it.",
    brightnessAtZero: "Black",
    brightnessAtFull: "Clip level",
    removeBrightnessPoint: "Remove point",
    resetBrightnessCurve: "Reset curve",
    brightnessCurveLimit: "A curve can contain at most 64 points.",
    effectKind: "Clip type",
    colorStep: "Color",
    nativeEffect: "Native effect",
    pluginEffect: "Plugin effect",
    pluginOptions: "Plugin options (JSON)",
    homeAssistantEffect: "Home Assistant effect",
    ledfxEffect: "LedFx effect",
    ledfxOptions: "LedFx effect options (JSON)",
    noLedFxEffects: "No effects were found on the configured LedFx server",
    ledfxCatalogError: "Could not refresh the LedFx effect catalog",
    effect: "Effect",
    syncToMusic: "Sync to music",
    waitingForTempo: "Waiting for bass beats to estimate tempo",
    detectedTempo: "Detected tempo",
    noSupportedEffects: "No effects are available for the selected lights",
    moveLeft: "Move earlier",
    moveRight: "Move later",
    duplicate: "Duplicate clip",
    deleteStep: "Delete clip",
    start: "Start (seconds)",
    onClip: "On",
    offClip: "Off",
    groupName: "Track name",
    noLights: "No lights available",
    maxTracks: "A timeline can contain at most 64 tracks.",
    maxClips: "A timeline can contain at most 512 clips.",
    save: "Save",
    play: "Play",
    stop: "Stop",
    auto: "Auto",
    live: "Live",
    off: "Off",
    unsaved: "Unsaved changes",
    saved: "Saved",
    loading: "Loading sequences…",
    empty: "No sequences yet. Create one to start.",
    deleteSequence: "Delete sequence",
    duplicateSequence: "Duplicate sequence",
    copySuffix: " copy",
    confirmDelete: "Delete this sequence permanently?",
    aiTitle: "AI setup",
    aiText: "Uses your Home Assistant Conversation agent and the areas, labels, and entities already configured in Home Assistant.",
    aiPrompt: "Describe the room or mood (for example: warm, calm lights in the living room)",
    agent: "Conversation agent",
    generate: "Generate sequence",
    generateTrack: "Generate for current track",
    trackInfo: "Uses the selected player's current title, artist, and album. It saves a sequence only; press Play when ready.",
    prefetch: "Pre-cache the next track with AI",
    prefetchInfo: "When enabled, Home Assistant FX prepares the next track in the background if the player exposes next-track metadata. The cached sequence is used when that track starts.",
    prefetchSaved: "AI pre-cache setting saved.",
    autoConfigure: "Auto-configure",
    noAgents: "No Home Assistant Conversation agents are available.",
    autoApplied: "Targets, engine, and a new sequence were saved. Playback was not started.",
    status: "Mode",
    emptySteps: "A sequence needs at least one step.",
    unknownError: "Something went wrong",
    seconds: "s",
  },
  fr: {
    title: "Séquenceur FX",
    subtitle: "Créez, prévisualisez et enregistrez vos séquences lumineuses",
    library: "Bibliothèque",
    newSequence: "Nouvelle séquence",
    sequence: "Séquence",
    name: "Nom",
    loop: "Répéter la séquence",
    timeline: "Chronologie",
    total: "Durée",
    addStep: "Ajouter un clip",
    addTrack: "Ajouter un rack",
    track: "Piste",
    groupLights: "Lumières de la piste",
    refreshLights: "Actualiser les lumières",
    studioView: "Éditeur",
    liveView: "Vue en direct",
    targetSearch: "Rechercher des lumières",
    targetAreas: "Choisir une zone",
    targetLabels: "Choisir une étiquette",
    targetHint: "Choisissez des lumières ou toute une zone ou étiquette.",
    onAir: "En cours",
    currentSequence: "Séquence actuelle",
    noActiveSequence: "Aucune séquence en cours",
    liveLights: "Lumières en direct",
    launchSequence: "Lancer une séquence",
    lightOn: "Allumée",
    lightOff: "Éteinte",
    brightnessLabel: "Luminosité",
    liveAudio: "Réaction audio",
    liveMode: "Sortie live",
    allLights: "Toutes les lumières disponibles",
    transitionLegend: "Zone hachurée = transition",
    removeTrack: "Supprimer la piste",
    inspector: "Édition du clip",
    closeInspector: "Fermer les réglages du clip",
    openInspector: "Réglages du clip",
    chooseStep: "Sélectionnez un clip pour le modifier",
    duration: "Durée (secondes)",
    transition: "Transition (secondes)",
    brightness: "Luminosité",
    brightnessEnvelope: "Enveloppe de luminosité",
    brightnessEnvelopeHelp: "Cliquez sur la courbe pour ajouter un point. Glissez les points pour régler le temps et le niveau. Sélectionnez un point intermédiaire puis supprimez-le.",
    brightnessAtZero: "Noir",
    brightnessAtFull: "Niveau du clip",
    removeBrightnessPoint: "Supprimer le point",
    resetBrightnessCurve: "Réinitialiser la courbe",
    brightnessCurveLimit: "Une courbe peut contenir au maximum 64 points.",
    effectKind: "Type de clip",
    colorStep: "Couleur",
    nativeEffect: "Effet natif",
    pluginEffect: "Effet de module",
    pluginOptions: "Options du module (JSON)",
    homeAssistantEffect: "Effet Home Assistant",
    ledfxEffect: "Effet LedFx",
    ledfxOptions: "Options de l’effet LedFx (JSON)",
    noLedFxEffects: "Aucun effet trouvé sur le serveur LedFx configuré",
    ledfxCatalogError: "Impossible d’actualiser le catalogue d’effets LedFx",
    effect: "Effet",
    syncToMusic: "Synchroniser avec la musique",
    waitingForTempo: "En attente des basses pour détecter le tempo",
    detectedTempo: "Tempo détecté",
    noSupportedEffects: "Aucun effet disponible pour les lumières sélectionnées",
    moveLeft: "Déplacer avant",
    moveRight: "Déplacer après",
    duplicate: "Dupliquer le clip",
    deleteStep: "Supprimer le clip",
    start: "Début (secondes)",
    onClip: "Allumer",
    offClip: "Éteindre",
    groupName: "Nom de la piste",
    noLights: "Aucune lumière disponible",
    maxTracks: "Une chronologie ne peut pas dépasser 64 pistes.",
    maxClips: "Une chronologie ne peut pas dépasser 512 clips.",
    save: "Enregistrer",
    play: "Lire",
    stop: "Arrêter",
    auto: "Auto",
    live: "Live",
    off: "Arrêt",
    unsaved: "Modifications non enregistrées",
    saved: "Enregistré",
    loading: "Chargement des séquences…",
    empty: "Aucune séquence. Créez-en une pour commencer.",
    deleteSequence: "Supprimer la séquence",
    duplicateSequence: "Dupliquer la séquence",
    copySuffix: " - copie",
    confirmDelete: "Supprimer définitivement cette séquence ?",
    aiTitle: "Configuration IA",
    aiText: "Utilise un agent Conversation de Home Assistant et les zones, étiquettes et entités déjà configurées.",
    aiPrompt: "Décrivez la pièce ou l’ambiance (ex. : lumière chaude et calme dans le salon)",
    agent: "Agent Conversation",
    generate: "Générer une séquence",
    generateTrack: "Générer pour le morceau actuel",
    trackInfo: "Utilise le titre, l’artiste et l’album du lecteur sélectionné. La séquence est enregistrée sans démarrer; cliquez sur Lire pour la lancer.",
    prefetch: "Préparer le morceau suivant avec l’IA",
    prefetchInfo: "Si cette option est activée, Home Assistant FX prépare le prochain morceau en arrière-plan lorsque le lecteur expose ses métadonnées. La séquence en cache sera utilisée au démarrage du morceau.",
    prefetchSaved: "Préparation IA en cache configurée.",
    autoConfigure: "Tout configurer",
    noAgents: "Aucun agent Conversation Home Assistant disponible.",
    autoApplied: "Cibles, moteur et nouvelle séquence enregistrés. La lecture n’a pas démarré.",
    status: "Mode",
    emptySteps: "Une séquence doit contenir au moins une étape.",
    unknownError: "Une erreur est survenue",
    seconds: "s",
  },
};

const STYLE = `
  :host {
    display: block;
    color: var(--primary-text-color);
    --fx-panel: var(--ha-card-background, var(--card-background-color, #1d2029));
    --fx-border: var(--divider-color, rgba(255,255,255,.1));
    --fx-muted: var(--secondary-text-color, #a4a9b8);
    --fx-accent: var(--primary-color, #8b7cff);
    --fx-good: var(--success-color, #48d597);
    font-family: var(--paper-font-body1_-_font-family, Roboto, sans-serif);
  }

  * { box-sizing: border-box; }
  .page { min-height: 100vh; padding: 28px clamp(16px, 3vw, 42px) 48px; background: radial-gradient(ellipse at 50% -18%, color-mix(in srgb,var(--fx-accent) 12%,transparent), transparent 58%),var(--primary-background-color); }
  .topbar { display:flex; align-items:center; justify-content:space-between; gap:20px; margin:0 auto 22px; max-width:1600px; }
  h1 { margin:0; font-size:clamp(24px, 3vw, 34px); letter-spacing:-.04em; font-weight:750; }
  .subtitle { color:var(--fx-muted); margin:7px 0 0; font-size:14px; }
  .top-actions,.transport,.toolbar,.step-actions { display:flex; flex-wrap:wrap; align-items:center; gap:8px; }
  .view-tabs { display:flex; gap:4px; padding:4px; border:1px solid var(--fx-border); border-radius:12px; background:var(--primary-background-color); }
  .view-tabs button { border:0; background:transparent; min-width:90px; }
  .view-tabs button[aria-pressed="true"] { background:var(--fx-accent); color:#fff; font-weight:650; }
  button,select,input,textarea { font:inherit; }
  button { border:1px solid var(--fx-border); border-radius:10px; background:var(--fx-panel); color:inherit; padding:9px 13px; cursor:pointer; transition:transform .12s,border-color .12s,background .12s; }
  button:hover:not(:disabled) { transform:translateY(-1px); border-color:var(--fx-accent); }
  button:disabled { opacity:.4; cursor:not-allowed; }
  button.primary { background:var(--fx-accent); border-color:var(--fx-accent); color:#fff; font-weight:650; }
  button.danger { color:var(--error-color, #ff7878); }
  button.icon { padding:7px 10px; }
  .mode-button[aria-pressed="true"] { border-color:var(--fx-accent); color:var(--fx-accent); background:color-mix(in srgb,var(--fx-accent) 12%,var(--fx-panel)); }
  .status { display:flex; align-items:center; gap:8px; color:var(--fx-muted); font-size:12px; }
  .dot { width:8px; height:8px; border-radius:50%; background:var(--fx-good); box-shadow:0 0 12px color-mix(in srgb,var(--fx-good) 60%,transparent); }
  .notice { max-width:1600px; margin:0 auto 14px; padding:11px 14px; border:1px solid var(--fx-border); border-radius:10px; background:var(--fx-panel); }
  .notice.error { border-color:var(--error-color, #ff7878); }
  .workspace { max-width:1600px; margin:auto; display:grid; grid-template-columns:minmax(190px,240px) minmax(360px,1fr) minmax(250px,300px); gap:16px; align-items:start; }
  .card { border:1px solid var(--fx-border); border-radius:16px; background:var(--fx-panel); box-shadow:0 12px 35px rgba(0,0,0,.08); backdrop-filter:blur(16px); }
  .card-head { padding:16px 17px 12px; display:flex; justify-content:space-between; align-items:center; gap:12px; }
  h2 { font-size:14px; text-transform:uppercase; letter-spacing:.09em; color:var(--fx-muted); margin:0; }
  .library { min-height:460px; overflow:hidden; }
  .sequence-list { display:flex; flex-direction:column; gap:6px; padding:4px 9px 12px; }
  .sequence-item { width:100%; text-align:left; border-color:transparent; background:transparent; display:flex; align-items:center; gap:11px; padding:10px; }
  .sequence-item.active { background:color-mix(in srgb,var(--fx-accent) 14%,transparent); border-color:color-mix(in srgb,var(--fx-accent) 40%,transparent); }
  .swatch { width:32px; height:32px; border-radius:9px; flex:none; box-shadow:inset 0 0 0 1px rgba(255,255,255,.15); }
  .seq-copy { min-width:0; flex:1; }
  .seq-name { display:block; font-weight:650; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .seq-meta { display:block; margin-top:3px; color:var(--fx-muted); font-size:11px; }
  .empty { color:var(--fx-muted); padding:22px 14px; line-height:1.55; }
  .editor { min-width:0; overflow:hidden; }
  .editor-head { padding:17px 19px; border-bottom:1px solid var(--fx-border); display:flex; justify-content:space-between; align-items:center; gap:16px; flex-wrap:wrap; }
  .sequence-title { display:flex; align-items:center; gap:12px; flex:1; min-width:220px; }
  .sequence-title input { font-size:20px; font-weight:700; letter-spacing:-.03em; border:0; background:transparent; color:inherit; width:min(100%,360px); outline:none; }
  .sequence-title input:focus { box-shadow:0 1px var(--fx-accent); }
  .sequence-id { color:var(--fx-muted); font:11px ui-monospace,monospace; }
  .loop { display:flex; align-items:center; gap:8px; color:var(--fx-muted); font-size:13px; white-space:nowrap; }
  input[type="checkbox"] { accent-color:var(--fx-accent); }
  .timeline-wrap { padding:18px 19px 24px; }
  .timeline-toolbar { display:flex; justify-content:space-between; align-items:center; gap:12px; margin-bottom:16px; flex-wrap:wrap; }
  .timeline-toolbar strong { font-size:15px; letter-spacing:-.02em; }
  .timeline-toolbar span { color:var(--fx-muted); font-size:12px; }
  .timeline-legend { display:inline-flex; align-items:center; gap:7px; color:var(--fx-muted); font-size:11px; }
  .transition-swatch { width:26px; height:12px; border:1px solid color-mix(in srgb,var(--fx-accent) 45%,var(--fx-border)); border-radius:4px; background:repeating-linear-gradient(135deg,color-mix(in srgb,var(--fx-accent) 70%,transparent) 0 2px,transparent 2px 6px); }
  .timeline-scroll { overflow-x:auto; padding:5px 2px 12px; }
  .ruler,.track-lanes { position:relative; min-width:max-content; }
  .ruler { height:25px; border-bottom:1px solid var(--fx-border); margin:0 0 8px; }
  .ruler-mark { position:absolute; top:0; height:100%; border-left:1px solid var(--fx-border); padding:2px 0 0 5px; color:var(--fx-muted); font:10px ui-monospace,monospace; }
  .track-lane { display:grid; grid-template-columns:150px 1fr; min-height:78px; border-bottom:1px solid var(--fx-border); }
  .track-head { padding:9px 10px; display:flex; flex-direction:column; justify-content:center; gap:5px; background:color-mix(in srgb,var(--fx-accent) 6%,transparent); border-right:1px solid var(--fx-border); }
  .track-head strong { font-size:12px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .track-head small { color:var(--fx-muted); font-size:10px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .track-lane-content { position:relative; min-height:78px; background-image:linear-gradient(to right,var(--fx-border) 1px,transparent 1px); background-size:96px 100%; }
  .clip-block { position:absolute; top:10px; height:58px; min-width:22px; border:1px solid rgba(255,255,255,.4); border-radius:10px; color:#fff; text-align:left; overflow:hidden; padding:7px 12px 7px 9px; display:flex; flex-direction:column; justify-content:space-between; box-shadow:0 4px 12px rgba(0,0,0,.18),inset 0 0 20px rgba(0,0,0,.14); touch-action:none; }
  .clip-block.active { outline:2px solid #fff; outline-offset:1px; z-index:2; }
  .clip-envelope { position:absolute; inset:0; width:100%; height:100%; opacity:.75; pointer-events:none; }
  .clip-envelope polygon { fill:rgba(255,255,255,.18); }
  .clip-envelope polyline { fill:none; stroke:rgba(255,255,255,.9); stroke-width:1.5; vector-effect:non-scaling-stroke; }
  .clip-envelope circle { fill:#fff; }
  .transition-mark { position:absolute; z-index:0; inset:0 auto 0 0; border-right:2px solid rgba(255,255,255,.8); background:repeating-linear-gradient(135deg,rgba(255,255,255,.38) 0 2px,transparent 2px 7px); pointer-events:none; }
  .clip-title,.clip-time { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-shadow:0 1px 4px rgba(0,0,0,.75); }
  .clip-title,.clip-time { position:relative; z-index:1; }
  .clip-title { font-size:10px; font-weight:700; }
  .clip-time { font-size:10px; }
  .resize-handle { position:absolute; top:0; right:0; width:8px; height:100%; cursor:ew-resize; background:rgba(255,255,255,.24); }
  .track-tools { display:flex; align-items:flex-start; gap:12px; margin-bottom:10px; }
  .target-picker { display:grid; gap:10px; width:min(100%,520px); }
  .target-picker input[type="search"] { width:100%; min-width:0; border:1px solid var(--fx-border); border-radius:10px; background:var(--primary-background-color); color:var(--primary-text-color); padding:11px 12px; }
  .target-group-list { display:flex; flex-wrap:wrap; gap:7px; }
  .target-group-button { min-height:38px; padding:8px 11px; border-radius:999px; font-size:12px; }
  .target-group-button small { margin-left:5px; opacity:.72; }
  .target-choices { max-height:220px; overflow:auto; display:grid; grid-template-columns:repeat(auto-fill,minmax(210px,1fr)); gap:6px; padding:2px; }
  .target-choice { display:flex; align-items:center; gap:10px; min-height:48px; padding:8px 10px; border:1px solid var(--fx-border); border-radius:10px; background:color-mix(in srgb,var(--fx-panel) 80%,transparent); cursor:pointer; }
  .target-choice:hover { border-color:var(--fx-accent); background:color-mix(in srgb,var(--fx-accent) 8%,var(--fx-panel)); }
  .target-choice[hidden] { display:none; }
  .target-choice input { width:18px; height:18px; flex:none; accent-color:var(--fx-accent); }
  .target-choice span { min-width:0; display:grid; gap:3px; }
  .target-choice strong,.target-choice small { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .target-choice strong { font-size:12px; }
  .target-choice small { color:var(--fx-muted); font-size:10px; }
  .target-picker-hint { margin:0; color:var(--fx-muted); font-size:11px; }
  .live-view { max-width:1600px; margin:auto; display:grid; gap:16px; }
  .live-overview { display:grid; grid-template-columns:minmax(0,1.3fr) minmax(260px,.7fr); gap:16px; }
  .live-card { padding:20px; }
  .live-label { color:var(--fx-muted); font-size:11px; text-transform:uppercase; letter-spacing:.1em; }
  .live-title { margin:8px 0 0; font-size:clamp(22px,3vw,34px); letter-spacing:-.04em; }
  .live-state { display:flex; align-items:center; gap:8px; margin-top:12px; color:var(--fx-muted); font-size:13px; }
  .live-sequence-list { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:9px; margin-top:14px; }
  .live-sequence { text-align:left; min-height:60px; display:flex; align-items:center; gap:11px; }
  .live-sequence .swatch { width:36px; height:36px; }
  .live-light-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(190px,1fr)); gap:10px; }
  .live-light { display:grid; grid-template-columns:44px minmax(0,1fr) auto; align-items:center; gap:10px; padding:12px; }
  .live-light-color { width:44px; height:44px; border-radius:12px; border:1px solid rgba(255,255,255,.25); background:var(--primary-background-color); box-shadow:inset 0 0 0 1px rgba(0,0,0,.1); }
  .live-light-name { min-width:0; font-size:12px; font-weight:650; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
  .live-light-meta { display:block; margin-top:4px; color:var(--fx-muted); font-size:10px; }
  .live-badge { border-radius:999px; padding:5px 8px; background:color-mix(in srgb,var(--fx-good) 14%,transparent); color:var(--fx-good); font-size:10px; }
  .live-badge.off { background:color-mix(in srgb,var(--fx-muted) 13%,transparent); color:var(--fx-muted); }
  .track-remove { padding:4px 7px; font-size:10px; }
  .inspector { display:none; position:fixed; z-index:20; right:22px; bottom:22px; width:min(360px,calc(100vw - 32px)); max-height:80vh; overflow:hidden; padding-bottom:0; }
  .inspector.open { display:block; }
  .inspector .card-head { position:sticky; top:0; z-index:1; padding:12px 14px; background:var(--fx-panel); }
  .inspector .form { max-height:calc(80vh - 54px); overflow-y:auto; padding:0 14px 14px; }
  .form { padding:0 17px; display:grid; gap:14px; }
  label.field { display:grid; gap:6px; color:var(--fx-muted); font-size:12px; }
  input[type="text"],input[type="number"],select,textarea { width:100%; min-width:0; border:1px solid var(--fx-border); border-radius:9px; background:var(--primary-background-color); color:var(--primary-text-color); padding:9px 10px; outline:none; }
  input:focus,select:focus,textarea:focus { border-color:var(--fx-accent); }
  .color-field { display:flex; align-items:center; gap:10px; }
  input[type="color"] { width:44px; height:38px; padding:3px; border-radius:9px; border:1px solid var(--fx-border); background:transparent; }
  .color-value { font:12px ui-monospace,monospace; color:var(--fx-muted); }
  input[type="range"] { width:100%; accent-color:var(--fx-accent); }
  .range-label { display:flex; justify-content:space-between; gap:8px; }
  .curve-editor { display:grid; gap:7px; }
  .curve-heading { display:flex; align-items:center; justify-content:space-between; gap:8px; flex-wrap:wrap; }
  .curve-actions { display:flex; gap:5px; }
  .curve-heading button { padding:5px 8px; font-size:10px; }
  .curve-layout { display:grid; grid-template-columns:auto minmax(0,1fr); align-items:stretch; gap:8px; }
  .curve-levels { display:flex; flex-direction:column; justify-content:space-between; color:var(--fx-muted); font-size:9px; white-space:nowrap; padding:2px 0; }
  .brightness-curve { display:block; width:100%; height:126px; overflow:visible; border:1px solid var(--fx-border); border-radius:10px; background:linear-gradient(to top,color-mix(in srgb,var(--fx-accent) 15%,transparent),transparent 90%),var(--primary-background-color); touch-action:none; cursor:crosshair; }
  .curve-grid { stroke:var(--fx-border); stroke-width:1; vector-effect:non-scaling-stroke; pointer-events:none; }
  .curve-area { fill:color-mix(in srgb,var(--fx-accent) 18%,transparent); pointer-events:none; }
  .curve-line { fill:none; stroke:var(--fx-accent); stroke-width:2.5; stroke-linecap:round; stroke-linejoin:round; vector-effect:non-scaling-stroke; pointer-events:none; }
  .curve-point { fill:var(--primary-background-color); stroke:var(--fx-accent); stroke-width:2.5; vector-effect:non-scaling-stroke; cursor:ns-resize; }
  .curve-point.endpoint { fill:var(--fx-accent); }
  .curve-point.selected { stroke:#fff; stroke-width:3.5; }
  .curve-time-labels { display:flex; justify-content:space-between; margin-left:38px; color:var(--fx-muted); font-size:9px; }
  .curve-help { margin:0; color:var(--fx-muted); font-size:10px; line-height:1.45; }
  .step-actions { margin-top:2px; }
  .step-actions button { flex:1; }
  .ai-card { margin-top:14px; padding-bottom:15px; }
  .ai-description { color:var(--fx-muted); font-size:12px; line-height:1.5; padding:0 17px 12px; margin:0; }
  .ai-form { padding:0 17px; display:grid; gap:10px; }
  textarea { min-height:76px; resize:vertical; line-height:1.45; }
  .ai-actions { display:grid; gap:8px; }
  .ai-actions button { width:100%; }
  .footer { max-width:1600px; margin:14px auto 0; display:flex; justify-content:space-between; align-items:center; color:var(--fx-muted); font-size:12px; gap:10px; }
  .loading { padding:30px; text-align:center; color:var(--fx-muted); }
  @media(max-width:1050px) { .workspace { grid-template-columns:210px minmax(0,1fr); } .right-column { grid-column:2; } }
  @media(max-width:700px) { .page { padding:18px 12px 32px; } .topbar { align-items:flex-start; flex-direction:column; } .workspace { grid-template-columns:1fr; } .right-column { grid-column:auto; } .library { min-height:0; } .sequence-list { max-height:190px; overflow:auto; } .editor-head { align-items:flex-start; } .top-actions { width:100%; } .top-actions button { flex:1; } .transport { width:100%; } .live-overview { grid-template-columns:1fr; } .view-tabs { width:100%; } .view-tabs button { flex:1; } .inspector { right:10px; bottom:10px; width:calc(100vw - 20px); max-height:82vh; } .inspector .form { max-height:calc(82vh - 54px); } }
`;

const escapeHtml = (value) =>
  String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  })[char]);

const rgbHex = (rgb) =>
  `#${(rgb || [0, 0, 0]).map((value) => Number(value).toString(16).padStart(2, "0")).join("")}`;

const timeLabel = (seconds) => {
  const whole = Math.floor(seconds);
  return `${String(Math.floor(whole / 60)).padStart(2, "0")}:${String(whole % 60).padStart(2, "0")}`;
};
const formatOptionValue = (value, step) => {
  const precision = (String(step).split(".")[1] || "").length;
  return Number(value).toFixed(Math.min(precision, 3));
};
const curveCoordinates = (point) => ({
  x: 8 + Number(point.time) * 284,
  y: 8 + (1 - Number(point.value)) * 104,
});
const curvePointString = (points) => points.map((point) => {
  const { x, y } = curveCoordinates(point);
  return `${x.toFixed(2)},${y.toFixed(2)}`;
}).join(" ");
const curveHandlesHtml = (points, duration, selectedIndex = null) =>
  points.map((point, index) => {
    const { x, y } = curveCoordinates(point);
    const percent = Math.round(point.value * 100);
    const time = (point.time * duration).toFixed(1);
    const selected = selectedIndex === index ? "selected" : "";
    const endpoint = index === 0 || index === points.length - 1 ? "endpoint" : "";
    return `<circle class="curve-point ${endpoint} ${selected}" data-curve-index="${index}"
      cx="${x.toFixed(2)}" cy="${y.toFixed(2)}" r="5" tabindex="0"
      aria-label="${percent}% at ${time} seconds" />`;
  }).join("");

class HomeAssistantFxSequencer extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: "open" });
    this._sequences = [];
    this._savedIds = new Set();
    this._agents = [];
    this._nativeEffects = [];
    this._homeAssistantEffects = [];
    this._lights = [];
    this._pluginEffects = [];
    this._ledfxEffects = [];
    this._prompt = "";
    this._selectedAgent = null;
    this._prefetchEnabled = false;
    this._selectedId = null;
    this._selectedTrackId = null;
    this._selectedClipId = null;
    this._selectedBrightnessPoint = null;
    this._drag = null;
    this._mode = "off";
    this._view = "studio";
    this._playingSequenceId = null;
    this._audioLiveActive = false;
    this._detectedBpm = null;
    this._inspectorOpen = false;
    this._liveRefreshTimer = null;
    this._liveRefreshBusy = false;
    this._dirty = false;
    this._loading = true;
    this._busy = false;
    this._notice = "";
    this._noticeError = false;
    this._loaded = false;
    this.shadowRoot.addEventListener("click", (event) => this._onClick(event));
    this.shadowRoot.addEventListener("change", (event) => this._onChange(event));
    this.shadowRoot.addEventListener("input", (event) => this._onInput(event));
    this.shadowRoot.addEventListener("pointerdown", (event) => this._onPointerDown(event));
    this.shadowRoot.addEventListener("pointermove", (event) => this._onPointerMove(event));
    this.shadowRoot.addEventListener("pointerup", (event) => this._onPointerUp(event));
    this.shadowRoot.addEventListener("pointercancel", (event) => this._onPointerUp(event));
    this.shadowRoot.addEventListener("dblclick", (event) => this._onDoubleClick(event));
  }

  set hass(value) {
    this._hass = value;
    if (!this._loaded) {
      this._loaded = true;
      this._load();
    }
  }

  get hass() {
    return this._hass;
  }

  connectedCallback() {
    this._render();
    if (this._liveRefreshTimer === null) {
      this._liveRefreshTimer = window.setInterval(() => {
        if (
          !this._loading &&
          (this._view === "live" ||
            (this._playingSequenceId && this._selectedClip?.sync_to_music))
        ) {
          this._refreshLive();
        }
      }, 1500);
    }
  }

  disconnectedCallback() {
    if (this._liveRefreshTimer !== null) {
      window.clearInterval(this._liveRefreshTimer);
      this._liveRefreshTimer = null;
    }
  }

  get _t() {
    const language = this._hass?.locale?.language || "en";
    return TEXT[language.toLowerCase().startsWith("fr") ? "fr" : "en"];
  }

  get _sequence() {
    return this._sequences.find((item) => item.id === this._selectedId) || null;
  }

  get _selectedTrack() {
    return this._sequence?.tracks?.find((track) => track.id === this._selectedTrackId) || null;
  }

  get _selectedClip() {
    return this._selectedTrack?.clips?.find((clip) => clip.id === this._selectedClipId) || null;
  }

  _normalizeSequences(sequences) {
    return (sequences || []).map((sequence) => {
      if (Array.isArray(sequence.tracks)) return sequence;
      if (!Array.isArray(sequence.steps) || !this._lights.length) return sequence;
      let start = 0;
      const clips = sequence.steps.map((step, index) => {
        const clip = { ...step, id: `legacy_clip_${index + 1}`, start };
        start += Number(step.duration);
        return clip;
      });
      const needsUnifiedTrack = this._lights.length > 64 ||
        sequence.steps.some((step) => step.kind === "ledfx");
      const tracks = !needsUnifiedTrack
        ? this._lights.map((light, index) => ({
          id: `legacy_${index + 1}`,
          name: light.name,
          entity_ids: [light.entity_id],
          clips: clips.map((clip) => ({ ...clip, color: clip.color ? [...clip.color] : undefined })),
        }))
        : [{
          id: "legacy_group",
          name: this._t.allLights,
          entity_ids: this._lights.map((light) => light.entity_id),
          clips,
        }];
      return {
        id: sequence.id,
        name: sequence.name,
        repeat: sequence.repeat,
        tracks,
      };
    });
  }

  _ensureSelection() {
    const sequence = this._sequence;
    if (!sequence?.tracks?.length) {
      this._selectedTrackId = null;
      this._selectedClipId = null;
      return;
    }
    if (!sequence.tracks.some((track) => track.id === this._selectedTrackId)) {
      this._selectedTrackId = sequence.tracks[0].id;
    }
    const track = sequence.tracks.find((item) => item.id === this._selectedTrackId);
    if (!track.clips.some((clip) => clip.id === this._selectedClipId)) {
      this._selectedClipId = track.clips[0]?.id || null;
    }
  }

  async _load() {
    this._loading = true;
    this._render();
    try {
      const [data, agentsResult, catalogResult] = await Promise.all([
        this._hass.callWS({ type: `${DOMAIN}/list_sequences` }),
        this._hass.callWS({ type: "conversation/agent/list" })
          .then((agents) => ({ agents }))
          .catch((error) => ({ error })),
        this._hass.callWS({ type: `${DOMAIN}/refresh_effect_catalogs` })
          .then((catalog) => ({ catalog }))
          .catch((error) => ({ error })),
      ]);
      this._lights = data.lights || [];
      this._sequences = this._normalizeSequences(data.sequences);
      this._savedIds = new Set(this._sequences.map((item) => item.id));
      this._nativeEffects = data.native_effects || [];
      this._homeAssistantEffects = data.home_assistant_effects || [];
      this._pluginEffects = (data.sequence_effects || []).filter((item) => item.source !== "native");
      this._ledfxEffects = catalogResult.catalog?.ledfx_effects || [];
      this._mode = data.mode || "off";
      this._playingSequenceId = data.playing_sequence_id || null;
      this._audioLiveActive = Boolean(data.audio_live_active);
      this._detectedBpm = data.detected_bpm ?? null;
      if (!this._selectedId || !this._sequences.some((item) => item.id === this._selectedId)) {
        this._selectedId = this._sequences[0]?.id || null;
      }
      this._ensureSelection();
      this._inspectorOpen = Boolean(this._selectedClip);
      this._agents = agentsResult.agents?.agents || [];
      this._prefetchEnabled = Boolean(data.prefetch_enabled);
      this._selectedAgent = this._agents.some((agent) => agent.id === data.prefetch_agent_id)
        ? data.prefetch_agent_id
        : this._agents[0]?.id || null;
      const enablePrefetchByDefault =
        !data.prefetch_configured && Boolean(this._selectedAgent);
      this._loading = false;
      if (agentsResult.error) {
        this._notice = agentsResult.error.message || this._t.noAgents;
        this._noticeError = true;
      } else if (catalogResult.error) {
        this._notice = `${this._t.ledfxCatalogError}: ${catalogResult.error.message || this._t.unknownError}`;
        this._noticeError = true;
      } else if (catalogResult.catalog?.catalog_error) {
        this._notice = `${this._t.ledfxCatalogError}: ${catalogResult.catalog.catalog_error}`;
        this._noticeError = true;
      }
      this._render();
      if (enablePrefetchByDefault) {
        this._savePrefetchSettings(true, this._selectedAgent).catch((error) => {
          this._busy = false;
          this._setNotice(error.message || this._t.unknownError, true);
        });
      }
    } catch (error) {
      this._loading = false;
      this._setNotice(error.message || this._t.unknownError, true);
    }
  }

  async _refresh() {
    try {
      const data = await this._hass.callWS({ type: `${DOMAIN}/list_sequences` });
      this._lights = data.lights || this._lights;
      this._sequences = this._normalizeSequences(data.sequences);
      this._savedIds = new Set(this._sequences.map((item) => item.id));
      this._nativeEffects = data.native_effects || [];
      this._homeAssistantEffects = data.home_assistant_effects || [];
      this._pluginEffects = (data.sequence_effects || []).filter((item) => item.source !== "native");
      this._mode = data.mode || "off";
      this._playingSequenceId = data.playing_sequence_id || null;
      this._audioLiveActive = Boolean(data.audio_live_active);
      this._detectedBpm = data.detected_bpm ?? null;
      this._prefetchEnabled = Boolean(data.prefetch_enabled);
      if (data.prefetch_agent_id) this._selectedAgent = data.prefetch_agent_id;
      if (!this._sequences.some((item) => item.id === this._selectedId)) {
        this._selectedId = this._sequences[0]?.id || null;
      }
      this._ensureSelection();
      this._inspectorOpen = Boolean(this._selectedClip);
      this._dirty = false;
      this._render();
    } catch (error) {
      this._setNotice(error.message || this._t.unknownError, true);
    }
  }

  async _refreshLights() {
    try {
      const data = await this._hass.callWS({ type: `${DOMAIN}/list_sequences` });
      this._lights = data.lights || [];
      this._render();
    } catch (error) {
      this._setNotice(error.message || this._t.unknownError, true);
    }
  }

  async _refreshLive() {
    if (this._liveRefreshBusy || !this._hass) return;
    this._liveRefreshBusy = true;
    try {
      const data = await this._hass.callWS({ type: `${DOMAIN}/list_sequences` });
      this._lights = data.lights || this._lights;
      this._mode = data.mode || "off";
      this._playingSequenceId = data.playing_sequence_id || null;
      this._audioLiveActive = Boolean(data.audio_live_active);
      this._detectedBpm = data.detected_bpm ?? null;
      if (this._view === "live") {
        this._render();
      } else {
        const tempoStatus = this.shadowRoot.querySelector("[data-detected-bpm]");
        if (tempoStatus) {
          tempoStatus.textContent = this._detectedBpm
            ? `${this._t.detectedTempo}: ${Math.round(this._detectedBpm)} BPM`
            : this._t.waitingForTempo;
        }
      }
    } catch (error) {
      this._setNotice(error.message || this._t.unknownError, true);
    } finally {
      this._liveRefreshBusy = false;
    }
  }

  _renderTargetPicker(mode, selectedIds = []) {
    const areaGroups = new Map();
    const labelGroups = new Map();
    for (const light of this._lights) {
      if (light.area_id) {
        const group = areaGroups.get(light.area_id) || { name: light.area, count: 0 };
        group.count += 1;
        areaGroups.set(light.area_id, group);
      }
      for (const labelId of light.label_ids || []) {
        const labelIndex = (light.label_ids || []).indexOf(labelId);
        const group = labelGroups.get(labelId) || {
          name: (light.labels || [])[labelIndex] || labelId,
          count: 0,
        };
        group.count += 1;
        labelGroups.set(labelId, group);
      }
    }
    const groupButtons = [
      ...[...areaGroups].map(([id, group]) => ({ type: "area", id, ...group })),
      ...[...labelGroups].map(([id, group]) => ({ type: "label", id, ...group })),
    ].map((group) => `
      <button type="button" class="target-group-button" data-action="select-target-group"
        data-picker-mode="${mode}" data-group-type="${group.type}" data-group-id="${escapeHtml(group.id)}">
        ${escapeHtml(group.name || group.id)}<small>${group.count}</small>
      </button>`).join("");
    const choices = this._lights.map((light) => {
      const location = [
        light.area,
        ...(light.labels || []),
      ].filter(Boolean).join(" · ");
      const searchText = [
        light.name,
        light.entity_id,
        location,
      ].join(" ").toLowerCase();
      return `<label class="target-choice" data-search="${escapeHtml(searchText)}">
        <input type="checkbox" data-target-entity value="${escapeHtml(light.entity_id)}"
          ${selectedIds.includes(light.entity_id) ? "checked" : ""}>
        <span><strong>${escapeHtml(light.name)}</strong>
          <small>${escapeHtml(location || light.entity_id)}</small>
        </span>
      </label>`;
    }).join("");
    return `<div class="target-picker" data-target-picker="${mode}">
      <input type="search" data-target-filter placeholder="${this._t.targetSearch}">
      ${groupButtons ? `<div class="target-group-list">${groupButtons}</div>` : ""}
      <p class="target-picker-hint">${this._t.targetHint}</p>
      <div class="target-choices">${choices}</div>
    </div>`;
  }

  _renderLiveView(t) {
    const activeSequence = this._sequences.find(
      (item) => item.id === this._playingSequenceId,
    );
    const isActive = Boolean(
      this._audioLiveActive || activeSequence || this._mode === "live",
    );
    const activeTitle = this._audioLiveActive
      ? t.liveAudio
      : activeSequence?.name || (this._mode === "live" ? t.liveMode : t.noActiveSequence);
    const lights = this._lights.map((light) => {
      const isOn = light.state === "on";
      const color = isOn && Array.isArray(light.rgb_color)
        ? rgbHex(light.rgb_color)
        : "var(--primary-background-color)";
      const brightness = Math.round((Number(light.brightness) || 0) * 100 / 255);
      return `<article class="card live-light">
        <span class="live-light-color" style="background:${color}"></span>
        <span><span class="live-light-name">${escapeHtml(light.name)}</span>
          <small class="live-light-meta">${escapeHtml(light.area || light.entity_id)} · ${t.brightnessLabel} ${brightness}%</small>
        </span>
        <span class="live-badge ${isOn ? "" : "off"}">${isOn ? t.lightOn : t.lightOff}</span>
      </article>`;
    }).join("");
    const sequences = this._sequences.map((sequence) => {
      const clip = sequence.tracks?.[0]?.clips?.[0] || sequence.steps?.[0];
      return `<button class="live-sequence" data-action="play-listed"
        data-id="${escapeHtml(sequence.id)}" ${this._busy ? "disabled" : ""}>
        <span class="swatch" style="background:${rgbHex(clip?.color)}"></span>
        <span class="seq-copy"><span class="seq-name">${escapeHtml(sequence.name)}</span>
          <span class="seq-meta">${sequence.tracks?.length || 1} ${t.track.toLowerCase()}</span></span>
      </button>`;
    }).join("");
    return `<section class="live-view">
      <div class="live-overview">
        <article class="card live-card">
          <span class="live-label">${t.onAir}</span>
          <h2 class="live-title">${escapeHtml(activeTitle)}</h2>
          <span class="live-state"><i class="dot" style="background:${isActive ? "var(--fx-good)" : "var(--fx-muted)"}"></i>
            ${escapeHtml(this._mode.toUpperCase())}${this._audioLiveActive ? ` · ${t.liveAudio}` : ""}
          </span>
        </article>
        <article class="card live-card">
          <span class="live-label">${t.currentSequence}</span>
          <h2 class="live-title">${escapeHtml(activeSequence?.name || t.noActiveSequence)}</h2>
          <span class="live-state">${this._lights.length} ${t.liveLights.toLowerCase()}</span>
        </article>
      </div>
      <article class="card live-card">
        <div class="card-head"><h2>${t.liveLights}</h2></div>
        <div class="live-light-grid">${lights || `<div class="empty">${t.noLights}</div>`}</div>
      </article>
      <article class="card live-card">
        <div class="card-head"><h2>${t.launchSequence}</h2></div>
        <div class="live-sequence-list">${sequences || `<div class="empty">${t.empty}</div>`}</div>
      </article>
    </section>`;
  }

  _render() {
    if (!this.shadowRoot) return;
    const t = this._t;
    const sequence = this._sequence;
    const track = this._selectedTrack;
    const clip = this._selectedClip;
    const tracks = sequence?.tracks || [];
    const total = tracks.reduce(
      (end, item) => Math.max(end, ...item.clips.map((value) => value.start + value.duration)),
      0,
    );
    const canvasWidth = Math.max(12 * PIXELS_PER_SECOND, Math.ceil(total * PIXELS_PER_SECOND));
    const ruler = Array.from({ length: Math.floor(canvasWidth / (PIXELS_PER_SECOND * 2)) + 1 }, (_, index) =>
      `<span class="ruler-mark" style="left:${index * PIXELS_PER_SECOND * 2}px">${timeLabel(index * 2)}</span>`
    ).join("");
    const lanes = tracks.map((item) => {
      const targetNames = item.entity_ids.map((id) =>
        this._lights.find((light) => light.entity_id === id)?.name || id
      ).join(", ");
      const clips = item.clips.map((itemClip) => {
        const label = itemClip.kind === "off"
          ? t.offClip
          : itemClip.kind === "on"
            ? t.onClip
            : itemClip.kind === "plugin"
              ? itemClip.plugin_id
              : ["native", "home_assistant", "ledfx"].includes(itemClip.kind)
                ? itemClip.effect
                : t.colorStep;
        const background = itemClip.kind === "off"
          ? "linear-gradient(135deg,#323846,#697080)"
          : itemClip.kind === "on"
            ? "linear-gradient(135deg,#40bb87,#267c67)"
            : ["native", "home_assistant", "plugin", "ledfx"].includes(itemClip.kind)
              ? "linear-gradient(135deg,#8b7cff,#45c2b1)"
              : rgbHex(itemClip.color);
        const width = Math.max(22, itemClip.duration * PIXELS_PER_SECOND);
        const transitionWidth = Math.min(
          width,
          Math.max(0, Number(itemClip.transition) || 0) * PIXELS_PER_SECOND,
        );
        const transitionLabel = itemClip.transition
          ? ` · T ${Number(itemClip.transition).toFixed(1)}s`
          : "";
        const clipEnvelope = itemClip.brightness_curve
          ? (() => {
            const points = itemClip.brightness_curve
              .map((point) => `${(point.time * 100).toFixed(1)},${((1 - point.value) * 100).toFixed(1)}`)
              .join(" ");
            return `<svg class="clip-envelope" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
              <polygon points="0,100 ${points} 100,100"></polygon>
              <polyline points="${points}"></polyline>
              ${itemClip.brightness_curve.map((point) =>
                `<circle cx="${(point.time * 100).toFixed(1)}" cy="${((1 - point.value) * 100).toFixed(1)}" r="2"></circle>`
              ).join("")}
            </svg>`;
          })()
          : "";
        return `<button class="clip-block ${item.id === this._selectedTrackId && itemClip.id === this._selectedClipId ? "active" : ""}"
          style="left:${itemClip.start * PIXELS_PER_SECOND}px;width:${width}px;background:${background}"
          data-track-id="${escapeHtml(item.id)}" data-clip-id="${escapeHtml(itemClip.id)}"
          aria-label="${escapeHtml(label)} at ${Number(itemClip.start).toFixed(1)} seconds for ${Number(itemClip.duration).toFixed(1)} seconds${itemClip.transition ? ` with a ${Number(itemClip.transition).toFixed(1)} second transition` : ""}${itemClip.brightness_curve ? ", with brightness envelope" : ""}">
          ${transitionWidth ? `<span class="transition-mark" style="width:${transitionWidth}px" title="${t.transitionLegend}"></span>` : ""}
          ${clipEnvelope}
          <span class="clip-title">${escapeHtml(label)}</span>
          <span class="clip-time">${Number(itemClip.start).toFixed(1)}s · ${Number(itemClip.duration).toFixed(1)}s${transitionLabel}</span>
          <span class="resize-handle" data-resize-handle aria-label="Resize clip"></span>
        </button>`;
      }).join("");
      return `<div class="track-lane" style="grid-template-columns:150px ${canvasWidth}px">
        <div class="track-head">
          <strong>${escapeHtml(item.name)}</strong>
          <small title="${escapeHtml(targetNames)}">${escapeHtml(targetNames)}</small>
          <button class="track-remove" data-action="remove-track" data-track-id="${escapeHtml(item.id)}" ${tracks.length <= 1 ? "disabled" : ""}>${t.removeTrack}</button>
        </div>
        <div class="track-lane-content">${clips}</div>
      </div>`;
    }).join("");
    const sequences = this._sequences.map((item) => {
      const firstClip = item.tracks?.[0]?.clips?.[0];
      const color = rgbHex(firstClip?.color);
      const count = item.tracks?.reduce((sum, lane) => sum + lane.clips.length, 0) || item.steps?.length || 0;
      const duration = item.tracks?.reduce(
        (end, lane) => Math.max(end, ...lane.clips.map((value) => value.start + value.duration)),
        0,
      ) || 0;
      return `<button class="sequence-item ${item.id === this._selectedId ? "active" : ""}"
        data-action="select-sequence" data-id="${escapeHtml(item.id)}">
        <span class="swatch" style="background:${color}"></span>
        <span class="seq-copy"><span class="seq-name">${escapeHtml(item.name)}</span>
        <span class="seq-meta">${count} clips · ${timeLabel(duration)}</span></span>
      </button>`;
    }).join("");
    const agents = this._agents.map((agent) =>
      `<option value="${escapeHtml(agent.id)}">${escapeHtml(agent.name)}</option>`
    ).join("");
    const clipKind = clip?.kind || "color";
    const nativeEffectOptions = this._nativeEffects.map((item) =>
      `<option value="${escapeHtml(item.id)}" ${clip?.effect === item.id ? "selected" : ""}>${escapeHtml(item.name)}</option>`
    ).join("");
    const pluginEffectOptions = this._pluginEffects.map((item) =>
      `<option value="${escapeHtml(item.id)}" ${clip?.plugin_id === item.id ? "selected" : ""}>${escapeHtml(item.label_fr && this._t === TEXT.fr ? item.label_fr : item.label)}</option>`
    ).join("");
    const homeAssistantEffectOptions = this._homeAssistantEffects.map((effect) =>
      `<option value="${escapeHtml(effect)}" ${clip?.effect === effect ? "selected" : ""}>${escapeHtml(effect)}</option>`
    ).join("");
    const ledfxEffectOptions = this._ledfxEffects.map((item) =>
      `<option value="${escapeHtml(item.id)}" ${clip?.effect === item.id ? "selected" : ""}>${escapeHtml(item.name)}${item.category ? ` · ${escapeHtml(item.category)}` : ""}</option>`
    ).join("");
    const currentHaEffect = clip?.kind === "home_assistant" &&
      !this._homeAssistantEffects.includes(clip.effect)
      ? `<option value="${escapeHtml(clip.effect)}" selected disabled>${escapeHtml(clip.effect)} (unavailable)</option>`
      : "";
    const currentLedFxEffect = clip?.kind === "ledfx" &&
      !this._ledfxEffects.some((item) => item.id === clip.effect)
      ? `<option value="${escapeHtml(clip.effect)}" selected disabled>${escapeHtml(clip.effect)} (unavailable)</option>`
      : "";
    const effectControl = clipKind === "native"
      ? `<label class="field">${t.effect}<select data-clip-field="effect">${nativeEffectOptions}</select></label>`
      : clipKind === "home_assistant"
        ? `<label class="field">${t.effect}<select data-clip-field="effect">${currentHaEffect}${homeAssistantEffectOptions || `<option value="">${t.noSupportedEffects}</option>`}</select></label>`
        : clipKind === "ledfx"
          ? `<label class="field">${t.effect}<select data-clip-field="effect">${currentLedFxEffect}${ledfxEffectOptions || `<option value="">${t.noLedFxEffects}</option>`}</select></label>`
        : clipKind === "plugin"
          ? `<label class="field">${t.effect}<select data-clip-field="plugin_id">${pluginEffectOptions}</select></label>`
          : "";
    const selectedPlugin = this._pluginEffects.find((item) => item.id === clip?.plugin_id);
    const pluginOptionsEditor = clipKind === "plugin" && selectedPlugin?.options?.length
      ? selectedPlugin.options.map((field) => {
        const label = this._t === TEXT.fr ? field.label_fr || field.label : field.label;
        const value = clip.options?.[field.id] ?? field.default;
        if (field.type === "color") {
          return `<label class="field">${escapeHtml(label)}
            <span class="color-field"><input type="color" data-plugin-option="${escapeHtml(field.id)}" value="${escapeHtml(value)}"><span class="color-value">${escapeHtml(String(value).toUpperCase())}</span></span>
          </label>`;
        }
        if (field.type === "boolean") {
          return `<label class="loop"><input type="checkbox" data-plugin-option="${escapeHtml(field.id)}" ${value ? "checked" : ""}> ${escapeHtml(label)}</label>`;
        }
        return `<label class="field">
          <span class="range-label"><span>${escapeHtml(label)}</span><span data-plugin-option-value="${escapeHtml(field.id)}">${formatOptionValue(value, field.step)}</span></span>
          <input type="range" data-plugin-option="${escapeHtml(field.id)}" min="${field.min}" max="${field.max}" step="${field.step}" value="${Number(value)}">
        </label>`;
      }).join("")
      : clipKind === "plugin" || clipKind === "ledfx"
        ? `<label class="field">${clipKind === "ledfx" ? t.ledfxOptions : t.pluginOptions}<textarea data-clip-field="options">${escapeHtml(JSON.stringify(clip.options || {}, null, 2))}</textarea></label>`
        : "";
    const brightnessCurve = clip?.brightness_curve || [
      { time: 0, value: 1 },
      { time: 1, value: 1 },
    ];
    const selectedBrightnessPoint = this._selectedBrightnessPoint &&
      this._selectedBrightnessPoint.clipId === clip?.id
      ? this._selectedBrightnessPoint.index
      : null;
    const canRemoveBrightnessPoint = Boolean(
      clip?.brightness_curve &&
      selectedBrightnessPoint > 0 &&
      selectedBrightnessPoint < brightnessCurve.length - 1
    );
    const curvePath = curvePointString(brightnessCurve);
    const curveArea = `8,112 ${curvePath} 292,112`;
    const curveHandles = curveHandlesHtml(
      brightnessCurve,
      clip?.duration || 0,
      selectedBrightnessPoint,
    );
    const brightnessCurveEditor = clip && !["off", "ledfx"].includes(clipKind)
      ? `<div class="field curve-editor">
          <div class="curve-heading">
            <span>${t.brightnessEnvelope}</span>
            <div class="curve-actions">
              <button type="button" data-action="remove-brightness-point"
                ${canRemoveBrightnessPoint ? "" : "disabled"}>${t.removeBrightnessPoint}</button>
              <button type="button" data-action="reset-brightness-curve"
                ${clip.brightness_curve ? "" : "disabled"}>${t.resetBrightnessCurve}</button>
            </div>
          </div>
          <div class="curve-layout">
            <div class="curve-levels"><span>${t.brightnessAtFull}</span><span>${t.brightnessAtZero}</span></div>
            <svg class="brightness-curve" data-brightness-curve viewBox="0 0 300 120"
              preserveAspectRatio="none" aria-label="${t.brightnessEnvelope}">
              <g class="curve-grid">
                <line x1="8" y1="8" x2="292" y2="8"></line>
                <line x1="8" y1="60" x2="292" y2="60"></line>
                <line x1="8" y1="112" x2="292" y2="112"></line>
                <line x1="8" y1="8" x2="8" y2="112"></line>
                <line x1="150" y1="8" x2="150" y2="112"></line>
                <line x1="292" y1="8" x2="292" y2="112"></line>
              </g>
              <polygon class="curve-area" data-curve-area points="${curveArea}"></polygon>
              <polyline class="curve-line" data-curve-line points="${curvePath}"></polyline>
              <g data-curve-points>${curveHandles}</g>
            </svg>
          </div>
          <div class="curve-time-labels"><span>0s</span><span>${Number(clip.duration).toFixed(1)}s</span></div>
          <p class="curve-help">${t.brightnessEnvelopeHelp}</p>
        </div>`
      : "";
    const newTargetPicker = this._renderTargetPicker("new");
    const trackTargetPicker = this._renderTargetPicker(
      "track",
      track?.entity_ids || [],
    );

    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <main class="page">
        <header class="topbar">
          <div>
            <h1>${t.title}</h1>
            <p class="subtitle">${t.subtitle}</p>
          </div>
          <div class="top-actions">
            <div class="view-tabs" aria-label="${t.title}">
              <button data-action="view" data-view="studio" aria-pressed="${this._view === "studio"}">${t.studioView}</button>
              <button data-action="view" data-view="live" aria-pressed="${this._view === "live"}">${t.liveView}</button>
            </div>
            <span class="status"><span class="dot"></span>${t.status}: ${escapeHtml(this._mode.toUpperCase())}${this._dirty ? ` · ${t.unsaved}` : ""}</span>
            <div class="transport" aria-label="${t.status}">
              ${["auto", "live", "off"].map((mode) => `<button class="mode-button" data-action="mode" data-mode="${mode}" aria-pressed="${this._mode === mode}">${t[mode]}</button>`).join("")}
            </div>
            <button data-action="stop">${t.stop}</button>
            <button class="primary" data-action="play" ${sequence ? "" : "disabled"}>${t.play}</button>
            <button data-action="save" ${!sequence || !this._dirty || this._busy ? "disabled" : ""}>${this._busy ? "…" : t.save}</button>
          </div>
        </header>
        ${this._notice ? `<div class="notice ${this._noticeError ? "error" : ""}" role="status">${escapeHtml(this._notice)}</div>` : ""}
        ${this._loading ? `<div class="card loading">${t.loading}</div>` : this._view === "live" ? this._renderLiveView(t) : `
          <section class="workspace">
            <aside class="card library">
              <div class="card-head"><h2>${t.library}</h2><button class="icon" data-action="new-sequence" title="${t.newSequence}" aria-label="${t.newSequence}">＋</button></div>
              <div class="sequence-list">${sequences || `<div class="empty">${t.empty}</div>`}</div>
            </aside>
            <section class="card editor">
              ${sequence ? `
                <div class="editor-head">
                  <div class="sequence-title">
                    <input type="text" data-field="name" value="${escapeHtml(sequence.name)}" aria-label="${t.name}" maxlength="80">
                    <span class="sequence-id">${escapeHtml(sequence.id)}</span>
                  </div>
                  <label class="loop"><input type="checkbox" data-field="repeat" ${sequence.repeat ? "checked" : ""}> ${t.loop}</label>
                  <div class="toolbar">
                    <button data-action="duplicate-sequence">${t.duplicateSequence}</button>
                    <button data-action="delete-sequence" class="danger">${t.deleteSequence}</button>
                  </div>
                </div>
                <div class="timeline-wrap">
                  <div class="timeline-toolbar">
                    <strong>${t.timeline}</strong>
                    <span>${t.total}: ${total.toFixed(2)}${t.seconds}</span>
                    <span class="timeline-legend"><i class="transition-swatch"></i>${t.transitionLegend}</span>
                    <button data-action="add-clip" ${!tracks.length || tracks.reduce((sum, item) => sum + item.clips.length, 0) >= 512 || track?.clips.length >= 256 ? "disabled" : ""}>${t.addStep}</button>
                    <button data-action="open-inspector" aria-label="${t.openInspector}" ${clip ? "" : "disabled"}>${t.openInspector}</button>
                  </div>
                  <div class="timeline-scroll">
                    <div class="track-tools">
                      <div class="field"><span>${t.groupLights}</span>
                        ${newTargetPicker}
                      </div>
                      <button data-action="add-track" ${this._lights.length && tracks.length < 64 ? "" : "disabled"}>${t.addTrack}</button>
                      <button class="icon" data-action="refresh-lights" title="${t.refreshLights}" aria-label="${t.refreshLights}">↻</button>
                    </div>
                    <div class="ruler" style="width:${canvasWidth}px">${ruler}</div>
                    <div class="track-lanes">${lanes || `<div class="empty">${t.noLights}</div>`}</div>
                  </div>
                </div>
              ` : `<div class="empty">${t.empty}</div>`}
            </section>
            <aside class="right-column">
              <section class="card inspector ${this._inspectorOpen && clip ? "open" : ""}" role="dialog" aria-modal="false" aria-label="${t.inspector}">
                <div class="card-head"><h2>${t.inspector}</h2><span class="seq-meta">${clip ? `${track.clips.indexOf(clip) + 1}/${track.clips.length}` : ""}</span><button class="icon" data-action="close-inspector" title="${t.closeInspector}" aria-label="${t.closeInspector}">×</button></div>
                ${clip ? `
                  <div class="form">
                    <label class="field">${t.groupName}
                      <input type="text" data-track-name value="${escapeHtml(track.name)}" maxlength="80">
                    </label>
                    <div class="field"><span>${t.groupLights}</span>
                      ${trackTargetPicker}
                    </div>
                    <button data-action="apply-track-targets">${t.groupLights}</button>
                    <label class="field">${t.start}
                      <input type="number" data-clip-field="start" min="0" max="3600" step="0.1" value="${Number(clip.start)}">
                    </label>
                    <label class="field">${t.duration}
                      <input type="number" data-clip-field="duration" min="0.05" max="3600" step="0.05" value="${Number(clip.duration)}">
                    </label>
                    ${clipKind !== "ledfx" ? `
                      <label class="field">${t.transition}
                        <input type="number" data-clip-field="transition" min="0" max="3600" step="0.1" value="${Number(clip.transition || 0)}">
                      </label>
                    ` : ""}
                    <label class="field">${t.effectKind}
                      <select data-clip-field="kind">
                        <option value="color" ${clipKind === "color" ? "selected" : ""}>${t.colorStep}</option>
                        <option value="on" ${clipKind === "on" ? "selected" : ""}>${t.onClip}</option>
                        <option value="off" ${clipKind === "off" ? "selected" : ""}>${t.offClip}</option>
                        <option value="native" ${clipKind === "native" ? "selected" : ""}>${t.nativeEffect}</option>
                        <option value="home_assistant" ${clipKind === "home_assistant" ? "selected" : ""} ${this._homeAssistantEffects.length || clipKind === "home_assistant" ? "" : "disabled"}>${t.homeAssistantEffect}</option>
                        <option value="ledfx" ${clipKind === "ledfx" ? "selected" : ""} ${this._ledfxEffects.length || clipKind === "ledfx" ? "" : "disabled"}>${t.ledfxEffect}</option>
                        <option value="plugin" ${clipKind === "plugin" ? "selected" : ""} ${this._pluginEffects.length || clipKind === "plugin" ? "" : "disabled"}>${t.pluginEffect}</option>
                      </select>
                    </label>
                    ${effectControl}
                    ${pluginOptionsEditor}
                    ${!["home_assistant", "ledfx", "off"].includes(clipKind) ? `
                      <label class="field">${t.colorStep}
                        <span class="color-field"><input type="color" data-clip-field="color" value="${rgbHex(clip.color)}"><span class="color-value">${rgbHex(clip.color).toUpperCase()}</span></span>
                      </label>
                    ` : ""}
                    ${!["ledfx", "off"].includes(clipKind) ? `
                      <label class="field"><span class="range-label"><span>${t.brightness}</span><span data-brightness-value>${clip.brightness}/255</span></span>
                        <input type="range" data-clip-field="brightness" min="0" max="255" step="1" value="${clip.brightness}">
                      </label>
                      ${brightnessCurveEditor}
                      <label class="loop"><input type="checkbox" data-clip-field="sync_to_music" ${clip.sync_to_music ? "checked" : ""} ${selectedPlugin && !selectedPlugin.supports_music_sync ? "disabled" : ""}> ${t.syncToMusic}</label>
                      ${clip.sync_to_music && selectedPlugin?.options?.some((field) => field.id === "tempo_bpm")
                        ? `<p class="curve-help" data-detected-bpm>${this._detectedBpm ? `${t.detectedTempo}: ${Math.round(this._detectedBpm)} BPM` : t.waitingForTempo}</p>`
                        : ""}
                    ` : ""}
                    <div class="step-actions">
                      <button data-action="duplicate-clip">${t.duplicate}</button>
                      <button data-action="delete-clip" class="danger" ${track.clips.length <= 1 ? "disabled" : ""}>${t.deleteStep}</button>
                    </div>
                  </div>
                ` : `<div class="empty">${t.chooseStep}</div>`}
              </section>
              <section class="card ai-card">
                <div class="card-head"><h2>${t.aiTitle}</h2></div>
                <p class="ai-description">${t.aiText}</p>
                <div class="ai-form">
                  <label class="field">${t.agent}
                    <select data-ai-agent ${this._agents.length ? "" : "disabled"}>${agents || `<option value="">${t.noAgents}</option>`}</select>
                  </label>
                  <label class="loop"><input type="checkbox" data-prefetch-toggle ${this._prefetchEnabled ? "checked" : ""} ${this._agents.length === 0 || this._busy ? "disabled" : ""}> ${t.prefetch}</label>
                  <p class="ai-description">${t.prefetchInfo}</p>
                  <textarea data-ai-prompt placeholder="${t.aiPrompt}">${escapeHtml(this._prompt)}</textarea>
                  <div class="ai-actions">
                    <button data-action="generate" ${this._agents.length === 0 || this._busy ? "disabled" : ""}>${t.generate}</button>
                    <button data-action="generate-track" ${this._agents.length === 0 || this._busy ? "disabled" : ""}>${t.generateTrack}</button>
                    <button class="primary" data-action="auto-configure" ${this._agents.length === 0 || this._busy ? "disabled" : ""}>${t.autoConfigure}</button>
                  </div>
                  <p class="ai-description">${t.trackInfo}</p>
                </div>
              </section>
            </aside>
          </section>
        `}
        <footer class="footer"><span>Home Assistant FX · ${t.sequence}</span><span>${this._dirty ? t.unsaved : t.saved}</span></footer>
      </main>`;

    if (this._agents.length) {
      const agentSelect = this.shadowRoot.querySelector("[data-ai-agent]");
      if (agentSelect && this._selectedAgent) agentSelect.value = this._selectedAgent;
      if (agentSelect && !this._selectedAgent) this._selectedAgent = agentSelect.value;
    }
  }

  _onInput(event) {
    if (event.target.matches("[data-target-filter]")) {
      const query = event.target.value.trim().toLowerCase();
      const picker = event.target.closest("[data-target-picker]");
      for (const choice of picker?.querySelectorAll(".target-choice") || []) {
        choice.hidden = !choice.dataset.search.includes(query);
      }
      return;
    }
    if (event.target.matches("[data-ai-prompt]")) {
      this._prompt = event.target.value;
      return;
    }
    if (event.target.matches("[data-plugin-option]")) {
      const value = [...this.shadowRoot.querySelectorAll("[data-plugin-option-value]")]
        .find((item) => item.dataset.pluginOptionValue === event.target.dataset.pluginOption);
      const field = this._pluginEffects
        .find((item) => item.id === this._selectedClip?.plugin_id)
        ?.options?.find((item) => item.id === event.target.dataset.pluginOption);
      if (value) value.textContent = formatOptionValue(event.target.value, field?.step ?? 1);
      return;
    }
    if (event.target.matches("[data-clip-field='brightness']")) {
      const output = this.shadowRoot.querySelector("[data-brightness-value]");
      if (output) output.textContent = `${event.target.value}/255`;
    }
  }

  _onChange(event) {
    const target = event.target;
    if (target.matches("[data-ai-agent]")) {
      this._selectedAgent = target.value;
      if (this._prefetchEnabled) {
        this._savePrefetchSettings(true, target.value).catch((error) => {
          this._busy = false;
          this._setNotice(error.message || this._t.unknownError, true);
        });
      }
      return;
    }
    if (target.matches("[data-prefetch-toggle]")) {
      this._savePrefetchSettings(target.checked, this._selectedAgent).catch((error) => {
        this._busy = false;
        this._setNotice(error.message || this._t.unknownError, true);
      });
      return;
    }
    const sequence = this._sequence;
    if (!sequence) return;
    if (target.dataset.field === "name") {
      sequence.name = target.value.trim() || sequence.name;
      this._changed();
    } else if (target.dataset.field === "repeat") {
      sequence.repeat = target.checked;
      this._changed();
    } else if (target.matches("[data-track-name]")) {
      if (!this._selectedTrack) return;
      this._selectedTrack.name = target.value.trim() || this._selectedTrack.name;
      this._changed();
    } else if (target.matches("[data-target-entity]")) {
      return;
    } else if (target.dataset.pluginOption) {
      const clip = this._selectedClip;
      if (!clip) return;
      const field = this._pluginEffects
        .find((item) => item.id === clip.plugin_id)?.options
        ?.find((item) => item.id === target.dataset.pluginOption);
      if (!field) return;
      clip.options ||= {};
      clip.options[field.id] = field.type === "number"
        ? Number(target.value)
        : field.type === "boolean"
          ? target.checked
          : target.value;
      this._changed();
    } else if (target.dataset.clipField) {
      const clip = this._selectedClip;
      if (!clip) return;
      if (target.dataset.clipField === "color") {
        clip.color = target.value.match(/[0-9a-f]{2}/gi).map((part) => parseInt(part, 16));
      } else if (target.dataset.clipField === "kind") {
        if (target.value === "home_assistant" && !this._homeAssistantEffects.length) {
          this._setNotice(this._t.noSupportedEffects, true);
          return;
        }
        if (target.value === "ledfx" && !this._ledfxEffects.length) {
          this._setNotice(this._t.noLedFxEffects, true);
          return;
        }
        if (target.value === "plugin" && !this._pluginEffects.length) return;
        clip.kind = target.value;
        if (["color", "on"].includes(target.value)) {
          delete clip.effect;
          delete clip.plugin_id;
          delete clip.options;
          clip.color ||= [255, 255, 255];
          clip.brightness ??= 255;
        } else if (target.value === "off") {
          delete clip.effect;
          delete clip.plugin_id;
          delete clip.options;
          delete clip.brightness_curve;
          delete clip.color;
          delete clip.sync_to_music;
        } else if (target.value === "native") {
          clip.effect = this._nativeEffects[0]?.id || "breathe";
          clip.color ||= [255, 255, 255];
          delete clip.plugin_id;
          delete clip.options;
        } else if (target.value === "home_assistant") {
          clip.effect = this._homeAssistantEffects[0];
          delete clip.color;
          delete clip.plugin_id;
          delete clip.options;
        } else if (target.value === "ledfx") {
          clip.effect = this._ledfxEffects[0].id;
          delete clip.color;
          delete clip.plugin_id;
          clip.options = {};
          delete clip.brightness_curve;
          delete clip.sync_to_music;
          delete clip.transition;
        } else {
          const plugin = this._pluginEffects[0];
          clip.plugin_id = plugin.id;
          delete clip.effect;
          clip.color ||= [255, 255, 255];
          clip.options = Object.fromEntries(
            (plugin.options || []).map((field) => [field.id, field.default]),
          );
          if (!plugin.supports_music_sync) delete clip.sync_to_music;
        }
      } else if (target.dataset.clipField === "effect") {
        clip.effect = target.value;
      } else if (target.dataset.clipField === "plugin_id") {
        clip.plugin_id = target.value;
        const plugin = this._pluginEffects.find((item) => item.id === target.value);
        clip.options = Object.fromEntries(
          (plugin?.options || []).map((field) => [field.id, field.default]),
        );
        if (plugin && !plugin.supports_music_sync) delete clip.sync_to_music;
      } else if (target.dataset.clipField === "options") {
        let options;
        try {
          options = JSON.parse(target.value || "{}");
        } catch (_error) {
          this._setNotice("Plugin options must be valid JSON.", true);
          return;
        }
        if (!options || Array.isArray(options) || typeof options !== "object") {
          this._setNotice("Plugin options must be a JSON object.", true);
          return;
        }
        clip.options = options;
      } else if (target.dataset.clipField === "sync_to_music") {
        if (target.checked) clip.sync_to_music = true;
        else delete clip.sync_to_music;
      } else if (target.dataset.clipField === "start") {
        const start = Number(target.value);
        if (!Number.isFinite(start) || start < 0 || start > 3600 || start + clip.duration > 3600) {
          this._setNotice("Start must keep the clip within 3600 seconds.", true);
          return;
        }
        clip.start = start;
      } else if (target.dataset.clipField === "duration") {
        const duration = Number(target.value);
        if (!Number.isFinite(duration) || duration < 0.05 || duration > 3600 || clip.start + duration > 3600) {
          this._setNotice("Duration must be between 0.05 and 3600 seconds.", true);
          return;
        }
        clip.duration = duration;
      } else if (target.dataset.clipField === "transition") {
        const transition = Number(target.value);
        if (!Number.isFinite(transition) || transition < 0 || transition > 3600) {
          this._setNotice("Transition must be between 0 and 3600 seconds.", true);
          return;
        }
        if (transition === 0) delete clip.transition;
        else clip.transition = transition;
      } else {
        clip.brightness = Number(target.value);
      }
      this._changed();
    }
  }

  async _onClick(event) {
    const clipButton = event.target.closest(".clip-block");
    if (clipButton && !this._drag) {
      this._selectedTrackId = clipButton.dataset.trackId;
      this._selectedClipId = clipButton.dataset.clipId;
      this._inspectorOpen = true;
      this._render();
      return;
    }
    const button = event.target.closest("button[data-action]");
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    try {
      if (action === "view") {
        this._view = button.dataset.view;
        this._render();
        if (this._view === "live") await this._refreshLive();
      } else if (action === "open-inspector") {
        this._inspectorOpen = true;
        this._render();
      } else if (action === "close-inspector") {
        this._inspectorOpen = false;
        this._render();
      } else if (action === "select-target-group") {
        this._selectTargetGroup(button);
      } else if (action === "refresh-lights") {
        await this._refreshLights();
      } else if (action === "play-listed") {
        await this._playSequence(button.dataset.id);
      } else if (action === "remove-brightness-point") {
        const clip = this._selectedClip;
        const selection = this._selectedBrightnessPoint;
        if (
          clip?.brightness_curve &&
          selection?.clipId === clip.id &&
          selection.index > 0 &&
          selection.index < clip.brightness_curve.length - 1
        ) {
          clip.brightness_curve.splice(selection.index, 1);
          this._selectedBrightnessPoint = null;
          this._changed();
        }
      } else if (action === "reset-brightness-curve") {
        const clip = this._selectedClip;
        if (clip?.brightness_curve) {
          delete clip.brightness_curve;
          this._selectedBrightnessPoint = null;
          this._changed();
        }
      } else if (action === "new-sequence") this._newSequence();
      else if (action === "select-sequence") this._selectSequence(button.dataset.id);
      else if (action === "add-track") this._addTrack();
      else if (action === "remove-track") this._removeTrack(button.dataset.trackId);
      else if (action === "apply-track-targets") this._applyTrackTargets();
      else if (action === "add-clip") this._addClip();
      else if (action === "duplicate-clip") this._duplicateClip();
      else if (action === "delete-clip") this._deleteClip();
      else if (action === "save") await this._save();
      else if (action === "delete-sequence") await this._deleteSequence();
      else if (action === "duplicate-sequence") this._duplicateSequence();
      else if (action === "play") await this._play();
      else if (action === "stop") await this._setMode("off");
      else if (action === "mode") await this._setMode(button.dataset.mode);
      else if (action === "generate") await this._generate();
      else if (action === "generate-track") await this._generateTrack();
      else if (action === "auto-configure") await this._autoConfigure();
    } catch (error) {
      this._busy = false;
      this._setNotice(error.message || this._t.unknownError, true);
    }
  }

  _selectTargetGroup(button) {
    const picker = this.shadowRoot.querySelector(
      `[data-target-picker="${button.dataset.pickerMode}"]`,
    );
    if (!picker) return;
    const entityIds = this._lights
      .filter((light) => button.dataset.groupType === "area"
        ? light.area_id === button.dataset.groupId
        : (light.label_ids || []).includes(button.dataset.groupId))
      .map((light) => light.entity_id);
    if (!entityIds.length) return;
    const selected = new Set(
      [...picker.querySelectorAll("[data-target-entity]:checked")]
        .map((input) => input.value),
    );
    const removeGroup = entityIds.every((entityId) => selected.has(entityId));
    for (const input of picker.querySelectorAll("[data-target-entity]")) {
      if (entityIds.includes(input.value)) input.checked = !removeGroup;
    }
  }

  _newSequence() {
    if (this._dirty && !window.confirm("Discard unsaved changes?")) return;
    if (!this._lights.length) {
      this._setNotice(this._t.noLights, true);
      return;
    }
    let id = "new_sequence";
    let suffix = 2;
    while (this._sequences.some((item) => item.id === id)) id = `new_sequence_${suffix++}`;
    const sequence = {
      id,
      name: this._t.newSequence,
      repeat: true,
      tracks: [{
        id: "track_all",
        name: this._t.allLights,
        entity_ids: this._lights.map((light) => light.entity_id),
        clips: [{
          id: createId("clip"),
          start: 0,
          duration: 2,
          kind: "color",
          color: [130, 90, 255],
          brightness: 180,
        }],
      }],
    };
    this._sequences.unshift(sequence);
    this._selectedId = sequence.id;
    this._selectedTrackId = sequence.tracks[0].id;
    this._selectedClipId = sequence.tracks[0].clips[0].id;
    this._inspectorOpen = true;
    this._dirty = true;
    this._setNotice("");
  }

  _duplicateSequence() {
    const source = this._sequence;
    if (!source) return;
    const baseId = source.id.slice(0, 52);
    let id = `${baseId}_copy`;
    let suffix = 2;
    while (this._sequences.some((item) => item.id === id)) {
      id = `${baseId}_copy_${suffix++}`;
    }
    const copy = JSON.parse(JSON.stringify(source));
    copy.id = id;
    copy.name = `${source.name}${this._t.copySuffix}`;
    this._sequences.unshift(copy);
    this._selectedId = id;
    this._ensureSelection();
    this._dirty = true;
    this._setNotice("");
  }

  _selectSequence(id) {
    if (this._dirty && !window.confirm("Discard unsaved changes?")) return;
    this._selectedId = id;
    this._selectedTrackId = null;
    this._selectedClipId = null;
    this._ensureSelection();
    this._dirty = false;
    this._setNotice("");
  }

  _addTrack() {
    const sequence = this._sequence;
    if (!sequence || !this._lights.length) return;
    if (sequence.tracks.length >= 64) {
      this._setNotice(this._t.maxTracks, true);
      return;
    }
    const picker = this.shadowRoot.querySelector('[data-target-picker="new"]');
    const selected = [...(picker?.querySelectorAll("[data-target-entity]:checked") || [])]
      .map((input) => input.value);
    const entityIds = selected.length
      ? selected
      : this._lights.map((light) => light.entity_id);
    const name = entityIds.length === this._lights.length
      ? this._t.allLights
      : entityIds.map((entityId) =>
        this._lights.find((light) => light.entity_id === entityId)?.name || entityId
      ).join(" + ");
    const id = createId("track");
    const track = {
      id,
      name,
      entity_ids: entityIds,
      clips: [{
        id: createId("clip"),
        start: 0,
        duration: 2,
        kind: "color",
        color: [255, 255, 255],
        brightness: 255,
      }],
    };
    sequence.tracks.push(track);
    this._selectedTrackId = track.id;
    this._selectedClipId = track.clips[0].id;
    this._changed();
  }

  _removeTrack(trackId) {
    const sequence = this._sequence;
    if (!sequence || sequence.tracks.length <= 1) return;
    sequence.tracks = sequence.tracks.filter((track) => track.id !== trackId);
    this._ensureSelection();
    this._changed();
  }

  _addClip() {
    const sequence = this._sequence;
    const track = this._selectedTrack || sequence?.tracks?.[0];
    if (!track) return;
    const totalClips = sequence.tracks.reduce((sum, item) => sum + item.clips.length, 0);
    if (totalClips >= 512) {
      this._setNotice(this._t.maxClips, true);
      return;
    }
    if (track.clips.length >= 256) {
      this._setNotice(this._t.maxClips, true);
      return;
    }
    const start = Math.max(...track.clips.map((clip) => clip.start + clip.duration));
    const clip = {
      id: createId("clip"),
      start: Math.min(start, 3598),
      duration: 2,
      kind: "color",
      color: [130, 90, 255],
      brightness: 180,
    };
    track.clips.push(clip);
    this._selectedTrackId = track.id;
    this._selectedClipId = clip.id;
    this._inspectorOpen = true;
    this._changed();
  }

  _duplicateClip() {
    const track = this._selectedTrack;
    const source = this._selectedClip;
    if (!track || !source) return;
    const totalClips = this._sequence.tracks.reduce((sum, item) => sum + item.clips.length, 0);
    if (totalClips >= 512 || track.clips.length >= 256) {
      this._setNotice(this._t.maxClips, true);
      return;
    }
    const duplicate = {
      ...source,
      id: createId("clip"),
      start: Math.min(source.start + source.duration, 3600 - source.duration),
      color: source.color ? [...source.color] : undefined,
      options: source.options ? { ...source.options } : undefined,
    };
    track.clips.push(duplicate);
    this._selectedClipId = duplicate.id;
    this._inspectorOpen = true;
    this._changed();
  }

  _deleteClip() {
    const track = this._selectedTrack;
    if (!track || track.clips.length <= 1) return;
    track.clips = track.clips.filter((clip) => clip.id !== this._selectedClipId);
    this._selectedClipId = track.clips[0]?.id || null;
    this._changed();
  }

  _applyTrackTargets() {
    const track = this._selectedTrack;
    const picker = this.shadowRoot.querySelector('[data-target-picker="track"]');
    const entityIds = [...(picker?.querySelectorAll("[data-target-entity]:checked") || [])]
      .map((input) => input.value);
    if (!track || !entityIds.length) {
      this._setNotice(this._t.noLights, true);
      return;
    }
    track.entity_ids = entityIds;
    this._changed();
  }

  _brightnessCurvePosition(event, svg) {
    const bounds = svg.getBoundingClientRect();
    const x = ((event.clientX - bounds.left) / bounds.width) * 300;
    const y = ((event.clientY - bounds.top) / bounds.height) * 120;
    return {
      time: Math.max(0, Math.min(1, (x - 8) / 284)),
      value: Math.max(0, Math.min(1, 1 - (y - 8) / 104)),
    };
  }

  _drawBrightnessCurve(svg, points) {
    const path = curvePointString(points);
    svg.querySelector("[data-curve-area]").setAttribute(
      "points",
      `8,112 ${path} 292,112`,
    );
    svg.querySelector("[data-curve-line]").setAttribute("points", path);
    const clip = this._selectedClip;
    const selectedIndex = this._selectedBrightnessPoint &&
      this._selectedBrightnessPoint.clipId === clip?.id
      ? this._selectedBrightnessPoint.index
      : null;
    svg.querySelector("[data-curve-points]").innerHTML = curveHandlesHtml(
      points,
      clip?.duration || 0,
      selectedIndex,
    );
    const selection = this._selectedBrightnessPoint;
    const removeButton = this.shadowRoot.querySelector(
      '[data-action="remove-brightness-point"]',
    );
    if (removeButton) {
      removeButton.disabled = !(
        selection &&
        selection.clipId === clip?.id &&
        selection.index > 0 &&
        selection.index < points.length - 1
      );
    }
  }

  _onDoubleClick(event) {
    const point = event.target.closest("[data-curve-index]");
    const clip = this._selectedClip;
    if (!point || !clip?.brightness_curve) return;
    const index = Number(point.dataset.curveIndex);
    if (index <= 0 || index >= clip.brightness_curve.length - 1) return;
    clip.brightness_curve.splice(index, 1);
    this._selectedBrightnessPoint = null;
    event.preventDefault();
    this._changed();
  }

  _onPointerDown(event) {
    const curve = event.target.closest("[data-brightness-curve]");
    if (curve && event.button === 0) {
      const clip = this._selectedClip;
      if (!clip) return;
      const points = (clip.brightness_curve || [
        { time: 0, value: 1 },
        { time: 1, value: 1 },
      ]).map((point) => ({ ...point }));
      const targetPoint = event.target.closest("[data-curve-index]");
      let pointIndex;
      if (targetPoint) {
        pointIndex = Number(targetPoint.dataset.curveIndex);
      } else {
        if (points.length >= 64) {
          this._setNotice(this._t.brightnessCurveLimit, true);
          return;
        }
        const position = this._brightnessCurvePosition(event, curve);
        const foundIndex = points.findIndex((point) => point.time >= position.time);
        pointIndex = foundIndex === -1
          ? points.length - 1
          : Math.max(1, foundIndex);
        const lower = points[pointIndex - 1].time + 0.01;
        const upper = points[pointIndex].time - 0.01;
        if (lower > upper) return;
        position.time = Math.max(lower, Math.min(upper, position.time));
        points.splice(pointIndex, 0, {
          time: Math.round(position.time * 1000) / 1000,
          value: Math.round(position.value * 1000) / 1000,
        });
        clip.brightness_curve = points;
      }
      this._selectedBrightnessPoint = {
        clipId: clip.id,
        index: pointIndex,
      };
      this._drag = {
        type: "brightness-curve",
        pointerId: event.pointerId,
        svg: curve,
        pointIndex,
        changed: !targetPoint,
      };
      curve.setPointerCapture?.(event.pointerId);
      this._drawBrightnessCurve(curve, points);
      event.preventDefault();
      return;
    }
    const button = event.target.closest(".clip-block");
    if (!button || event.button !== 0) return;
    const track = this._sequence?.tracks.find((item) => item.id === button.dataset.trackId);
    const clip = track?.clips.find((item) => item.id === button.dataset.clipId);
    if (!clip) return;
    this._selectedTrackId = track.id;
    this._selectedClipId = clip.id;
    this._drag = {
      pointerId: event.pointerId,
      button,
      resize: Boolean(event.target.closest("[data-resize-handle]")),
      startX: event.clientX,
      start: clip.start,
      duration: clip.duration,
    };
    button.setPointerCapture?.(event.pointerId);
    event.preventDefault();
  }

  _onPointerMove(event) {
    if (!this._drag || event.pointerId !== this._drag.pointerId) return;
    if (this._drag.type === "brightness-curve") {
      const clip = this._selectedClip;
      const points = clip?.brightness_curve;
      if (!clip || !points) return;
      const pointIndex = this._drag.pointIndex;
      const position = this._brightnessCurvePosition(event, this._drag.svg);
      const point = points[pointIndex];
      if (pointIndex === 0) position.time = 0;
      else if (pointIndex === points.length - 1) position.time = 1;
      else {
        const lower = points[pointIndex - 1].time + 0.01;
        const upper = points[pointIndex + 1].time - 0.01;
        position.time = Math.max(lower, Math.min(upper, position.time));
      }
      const nextPoint = {
        time: Math.round(position.time * 1000) / 1000,
        value: Math.round(position.value * 1000) / 1000,
      };
      if (
        Math.abs(nextPoint.time - point.time) < 0.005 &&
        Math.abs(nextPoint.value - point.value) < 0.005
      ) return;
      points[pointIndex] = nextPoint;
      this._drag.changed = true;
      this._drawBrightnessCurve(this._drag.svg, points);
      return;
    }
    const delta = (event.clientX - this._drag.startX) / PIXELS_PER_SECOND;
    if (this._drag.resize) {
      const duration = Math.max(0.05, Math.min(3600 - this._drag.start, this._drag.duration + delta));
      this._drag.button.style.width = `${Math.max(22, duration * PIXELS_PER_SECOND)}px`;
    } else {
      const start = Math.max(0, Math.min(3600 - this._drag.duration, this._drag.start + delta));
      this._drag.button.style.left = `${start * PIXELS_PER_SECOND}px`;
    }
  }

  _onPointerUp(event) {
    if (!this._drag || event.pointerId !== this._drag.pointerId) return;
    const drag = this._drag;
    this._drag = null;
    if (drag.type === "brightness-curve") {
      if (drag.changed) this._changed();
      return;
    }
    const delta = (event.clientX - drag.startX) / PIXELS_PER_SECOND;
    if (Math.abs(delta) < 0.06) {
      this._render();
      return;
    }
    const clip = this._sequence?.tracks
      .find((item) => item.id === this._selectedTrackId)?.clips
      .find((item) => item.id === this._selectedClipId);
    if (!clip) return;
    if (drag.resize) {
      clip.duration = Math.round(Math.max(0.05, Math.min(3600 - drag.start, drag.duration + delta)) * 10) / 10;
    } else {
      clip.start = Math.round(Math.max(0, Math.min(3600 - drag.duration, drag.start + delta)) * 10) / 10;
    }
    this._changed();
  }

  _changed() {
    this._dirty = true;
    this._notice = "";
    this._render();
  }

  async _save() {
    const sequence = this._sequence;
    if (!sequence) return;
    this._busy = true;
    this._render();
    await this._hass.callService(DOMAIN, "save_sequence", {
      sequence: JSON.parse(JSON.stringify(sequence)),
    });
    this._busy = false;
    this._dirty = false;
    this._setNotice(this._t.saved);
    await this._refresh();
  }

  async _deleteSequence() {
    const sequence = this._sequence;
    if (!sequence || !window.confirm(this._t.confirmDelete)) return;
    if (!this._savedIds.has(sequence.id)) {
      this._sequences = this._sequences.filter((item) => item.id !== sequence.id);
      this._selectedId = this._sequences[0]?.id || null;
      this._selectedTrackId = null;
      this._selectedClipId = null;
      this._ensureSelection();
      this._dirty = false;
      this._render();
      return;
    }
    this._busy = true;
    this._render();
    await this._hass.callService(DOMAIN, "delete_sequence", { sequence_id: sequence.id });
    this._busy = false;
    this._dirty = false;
    await this._refresh();
  }

  async _play() {
    const sequence = this._sequence;
    if (!sequence) return;
    await this._playSequence(sequence.id);
  }

  async _playSequence(sequenceId) {
    const sequence = this._sequences.find((item) => item.id === sequenceId);
    if (!sequence) return;
    await this._hass.callService(DOMAIN, "play_sequence", {
      sequence_id: sequenceId,
    });
    this._playingSequenceId = sequenceId;
    await this._refresh();
  }

  async _setMode(mode) {
    await this._hass.callService(DOMAIN, "set_mode", { mode });
    this._mode = mode;
    await this._refresh();
  }

  async _generate() {
    const prompt = this.shadowRoot.querySelector("[data-ai-prompt]")?.value.trim();
    const agentId = this.shadowRoot.querySelector("[data-ai-agent]")?.value;
    if (!prompt || !agentId) throw new Error("Enter a prompt and choose an agent.");
    this._busy = true;
    this._render();
    const sequenceId = `ai_${Date.now()}`;
    await this._hass.callService(DOMAIN, "generate_ambience", {
      prompt,
      sequence_id: sequenceId,
      agent_id: agentId,
    });
    await this._refresh();
    this._selectedId = sequenceId;
    this._ensureSelection();
    this._busy = false;
    this._setNotice(this._t.saved);
  }

  async _generateTrack() {
    const agentId = this.shadowRoot.querySelector("[data-ai-agent]")?.value;
    if (!agentId) throw new Error("Choose a conversation agent.");
    this._busy = true;
    this._render();
    const sequenceId = `track_${Date.now()}`;
    await this._hass.callService(DOMAIN, "generate_track_sequence", {
      sequence_id: sequenceId,
      agent_id: agentId,
    });
    await this._refresh();
    this._selectedId = sequenceId;
    this._ensureSelection();
    this._busy = false;
    this._setNotice(this._t.saved);
  }

  async _autoConfigure() {
    const prompt = this.shadowRoot.querySelector("[data-ai-prompt]")?.value.trim();
    const agentId = this.shadowRoot.querySelector("[data-ai-agent]")?.value;
    if (!prompt || !agentId) throw new Error("Enter a prompt and choose an agent.");
    this._busy = true;
    this._render();
    await this._hass.callService(DOMAIN, "auto_configure", { prompt, agent_id: agentId });
    this._busy = false;
    this._dirty = false;
    this._setNotice(this._t.autoApplied);
    window.setTimeout(() => this._refresh(), 1200);
  }

  async _savePrefetchSettings(enabled, agentId) {
    if (enabled && !agentId) throw new Error("Choose a conversation agent.");
    this._busy = true;
    this._render();
    const data = { enabled };
    if (enabled) data.agent_id = agentId;
    await this._hass.callService(DOMAIN, "set_track_prefetch", data);
    this._busy = false;
    await this._refresh();
    this._setNotice(this._t.prefetchSaved);
  }

  _setNotice(message, isError = false) {
    this._notice = message;
    this._noticeError = isError;
    this._render();
  }
}

customElements.define("homeassistant-fx-sequencer", HomeAssistantFxSequencer);
