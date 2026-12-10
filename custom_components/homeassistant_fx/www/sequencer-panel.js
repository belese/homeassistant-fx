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
    addTrack: "Add track",
    track: "Track",
    groupLights: "Track lights",
    allLights: "All available lights",
    transitionLegend: "Striped area = transition",
    removeTrack: "Remove track",
    inspector: "Clip inspector",
    chooseStep: "Select a timeline clip to edit it",
    duration: "Duration (seconds)",
    transition: "Transition (seconds)",
    brightness: "Brightness",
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
    addTrack: "Ajouter une piste",
    track: "Piste",
    groupLights: "Lumières de la piste",
    allLights: "Toutes les lumières disponibles",
    transitionLegend: "Zone hachurée = transition",
    removeTrack: "Supprimer la piste",
    inspector: "Édition du clip",
    chooseStep: "Sélectionnez un clip pour le modifier",
    duration: "Durée (secondes)",
    transition: "Transition (secondes)",
    brightness: "Luminosité",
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
  .transition-mark { position:absolute; z-index:0; inset:0 auto 0 0; border-right:2px solid rgba(255,255,255,.8); background:repeating-linear-gradient(135deg,rgba(255,255,255,.38) 0 2px,transparent 2px 7px); pointer-events:none; }
  .clip-title,.clip-time { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; text-shadow:0 1px 4px rgba(0,0,0,.75); }
  .clip-title,.clip-time { position:relative; z-index:1; }
  .clip-title { font-size:10px; font-weight:700; }
  .clip-time { font-size:10px; }
  .resize-handle { position:absolute; top:0; right:0; width:8px; height:100%; cursor:ew-resize; background:rgba(255,255,255,.24); }
  .track-tools { display:flex; align-items:center; gap:8px; margin-bottom:10px; }
  .track-tools select { min-width:180px; min-height:76px; }
  .track-remove { padding:4px 7px; font-size:10px; }
  .inspector { padding-bottom:16px; }
  .form { padding:0 17px; display:grid; gap:14px; }
  label.field { display:grid; gap:6px; color:var(--fx-muted); font-size:12px; }
  input[type="text"],input[type="number"],select,textarea { width:100%; min-width:0; border:1px solid var(--fx-border); border-radius:9px; background:var(--primary-background-color); color:var(--primary-text-color); padding:9px 10px; outline:none; }
  input:focus,select:focus,textarea:focus { border-color:var(--fx-accent); }
  .color-field { display:flex; align-items:center; gap:10px; }
  input[type="color"] { width:44px; height:38px; padding:3px; border-radius:9px; border:1px solid var(--fx-border); background:transparent; }
  .color-value { font:12px ui-monospace,monospace; color:var(--fx-muted); }
  input[type="range"] { width:100%; accent-color:var(--fx-accent); }
  .range-label { display:flex; justify-content:space-between; gap:8px; }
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
  @media(max-width:700px) { .page { padding:18px 12px 32px; } .topbar { align-items:flex-start; flex-direction:column; } .workspace { grid-template-columns:1fr; } .right-column { grid-column:auto; } .library { min-height:0; } .sequence-list { max-height:190px; overflow:auto; } .editor-head { align-items:flex-start; } .top-actions { width:100%; } .top-actions button { flex:1; } .transport { width:100%; } }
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
    this._drag = null;
    this._mode = "off";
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
      if (!this._selectedId || !this._sequences.some((item) => item.id === this._selectedId)) {
        this._selectedId = this._sequences[0]?.id || null;
      }
      this._ensureSelection();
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
      this._prefetchEnabled = Boolean(data.prefetch_enabled);
      if (data.prefetch_agent_id) this._selectedAgent = data.prefetch_agent_id;
      if (!this._sequences.some((item) => item.id === this._selectedId)) {
        this._selectedId = this._sequences[0]?.id || null;
      }
      this._ensureSelection();
      this._dirty = false;
      this._render();
    } catch (error) {
      this._setNotice(error.message || this._t.unknownError, true);
    }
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
        return `<button class="clip-block ${item.id === this._selectedTrackId && itemClip.id === this._selectedClipId ? "active" : ""}"
          style="left:${itemClip.start * PIXELS_PER_SECOND}px;width:${width}px;background:${background}"
          data-track-id="${escapeHtml(item.id)}" data-clip-id="${escapeHtml(itemClip.id)}"
          aria-label="${escapeHtml(label)} at ${Number(itemClip.start).toFixed(1)} seconds for ${Number(itemClip.duration).toFixed(1)} seconds${itemClip.transition ? ` with a ${Number(itemClip.transition).toFixed(1)} second transition` : ""}">
          ${transitionWidth ? `<span class="transition-mark" style="width:${transitionWidth}px" title="${t.transitionLegend}"></span>` : ""}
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
      `<option value="${escapeHtml(item.id)}" ${clip?.plugin_id === item.id ? "selected" : ""}>${escapeHtml(item.source)} · ${escapeHtml(item.label)}</option>`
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
    const pluginOptionsEditor = clipKind === "plugin" || clipKind === "ledfx"
      ? `<label class="field">${clipKind === "ledfx" ? t.ledfxOptions : t.pluginOptions}<textarea data-clip-field="options">${escapeHtml(JSON.stringify(clip.options || {}, null, 2))}</textarea></label>`
      : "";
    const selectedPlugin = this._pluginEffects.find((item) => item.id === clip?.plugin_id);
    const lightOptions = this._lights.map((light) =>
      `<option value="${escapeHtml(light.entity_id)}">${escapeHtml(light.name)}</option>`
    ).join("");
    const clipLightOptions = this._lights.map((light) =>
      `<option value="${escapeHtml(light.entity_id)}" ${track?.entity_ids.includes(light.entity_id) ? "selected" : ""}>${escapeHtml(light.name)}</option>`
    ).join("");

    this.shadowRoot.innerHTML = `
      <style>${STYLE}</style>
      <main class="page">
        <header class="topbar">
          <div>
            <h1>${t.title}</h1>
            <p class="subtitle">${t.subtitle}</p>
          </div>
          <div class="top-actions">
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
        ${this._loading ? `<div class="card loading">${t.loading}</div>` : `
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
                    <button data-action="add-track" ${this._lights.length && tracks.length < 64 ? "" : "disabled"}>${t.addTrack}</button>
                  </div>
                  <div class="timeline-scroll">
                    <div class="track-tools">
                      <label class="field">${t.groupLights}
                        <select data-new-track-targets multiple size="2" ${this._lights.length ? "" : "disabled"}>${lightOptions}</select>
                      </label>
                    </div>
                    <div class="ruler" style="width:${canvasWidth}px">${ruler}</div>
                    <div class="track-lanes">${lanes || `<div class="empty">${t.noLights}</div>`}</div>
                  </div>
                </div>
              ` : `<div class="empty">${t.empty}</div>`}
            </section>
            <aside class="right-column">
              <section class="card inspector">
                <div class="card-head"><h2>${t.inspector}</h2><span class="seq-meta">${clip ? `${track.clips.indexOf(clip) + 1}/${track.clips.length}` : ""}</span></div>
                ${clip ? `
                  <div class="form">
                    <label class="field">${t.groupName}
                      <input type="text" data-track-name value="${escapeHtml(track.name)}" maxlength="80">
                    </label>
                    <label class="field">${t.groupLights}
                      <select data-track-entities multiple size="3">${clipLightOptions}</select>
                    </label>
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
                      <label class="loop"><input type="checkbox" data-clip-field="sync_to_music" ${clip.sync_to_music ? "checked" : ""} ${selectedPlugin && !selectedPlugin.supports_music_sync ? "disabled" : ""}> ${t.syncToMusic}</label>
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
    if (event.target.matches("[data-ai-prompt]")) {
      this._prompt = event.target.value;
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
    } else if (target.matches("[data-track-entities]")) {
      return;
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
          delete clip.sync_to_music;
          delete clip.transition;
        } else {
          clip.plugin_id = this._pluginEffects[0].id;
          delete clip.effect;
          clip.color ||= [255, 255, 255];
          clip.options ||= {};
          const plugin = this._pluginEffects[0];
          if (!plugin.supports_music_sync) delete clip.sync_to_music;
        }
      } else if (target.dataset.clipField === "effect") {
        clip.effect = target.value;
      } else if (target.dataset.clipField === "plugin_id") {
        clip.plugin_id = target.value;
        const plugin = this._pluginEffects.find((item) => item.id === target.value);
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
      this._render();
      return;
    }
    const button = event.target.closest("button[data-action]");
    if (!button || button.disabled) return;
    const action = button.dataset.action;
    try {
      if (action === "new-sequence") this._newSequence();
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
      tracks: (this._lights.length <= 64
        ? this._lights.map((light, index) => ({
          id: `track_${index + 1}`,
          name: light.name,
          entity_ids: [light.entity_id],
        }))
        : [{
          id: "track_all",
          name: this._t.allLights,
          entity_ids: this._lights.map((light) => light.entity_id),
        }]).map((track) => ({
        ...track,
        clips: [{
          id: createId("clip"),
          start: 0,
          duration: 2,
          kind: "color",
          color: [130, 90, 255],
          brightness: 180,
        }],
      })),
    };
    this._sequences.unshift(sequence);
    this._selectedId = sequence.id;
    this._selectedTrackId = sequence.tracks[0].id;
    this._selectedClipId = sequence.tracks[0].clips[0].id;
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
    const selector = this.shadowRoot.querySelector("[data-new-track-targets]");
    if (!sequence || !this._lights.length) return;
    if (sequence.tracks.length >= 64) {
      this._setNotice(this._t.maxTracks, true);
      return;
    }
    const selected = [...(selector?.selectedOptions || [])].map((option) => option.value);
    const entityIds = selected.length ? selected : [this._lights[0].entity_id];
    const id = createId("track");
    const track = {
      id,
      name: entityIds.map((entityId) =>
        this._lights.find((light) => light.entity_id === entityId)?.name || entityId
      ).join(" + "),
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
    const selector = this.shadowRoot.querySelector("[data-track-entities]");
    const entityIds = [...(selector?.selectedOptions || [])].map((option) => option.value);
    if (!track || !entityIds.length) {
      this._setNotice(this._t.noLights, true);
      return;
    }
    track.entity_ids = entityIds;
    this._changed();
  }

  _onPointerDown(event) {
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
    await this._hass.callService(DOMAIN, "play_sequence", { sequence_id: sequence.id });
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
