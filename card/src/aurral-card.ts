import { LitElement, html, css, nothing, type TemplateResult } from "lit";
import { customElement, property, state } from "lit/decorators.js";

declare const __CARD_VERSION__: string;
/** The integration version this card file was built for. */
export const CARD_VERSION = __CARD_VERSION__;

const CARD_TYPE = "aurral-card";

type View = "home" | "search" | "library" | "playlists" | "dj" | "queue";
const DOMAIN = "aurral";

const FEATURE = {
  PAUSE: 1,
  SEEK: 2,
  VOLUME_SET: 4,
  PREVIOUS: 16,
  NEXT: 32,
  PLAY_MEDIA: 512,
  SELECT_SOURCE: 2048,
  PLAY: 16384,
  SHUFFLE_SET: 32768,
  REPEAT_SET: 262144,
} as const;

const ICON = {
  dj: "M9,5A4,4 0 0,1 13,9A4,4 0 0,1 9,13A4,4 0 0,1 5,9A4,4 0 0,1 9,5M9,15C11.67,15 17,16.34 17,19V21H1V19C1,16.34 6.33,15 9,15M16.76,5.36C18.78,7.56 18.78,10.61 16.76,12.63L15.08,10.94C15.92,9.76 15.92,8.23 15.08,7.05L16.76,5.36M20.07,2C24,6.05 23.97,12.11 20.07,16L18.44,14.37C21.21,11.19 21.21,6.65 18.44,3.63L20.07,2Z",
  radio:
    "M12,10A2,2 0 0,1 14,12C14,12.5 13.82,12.94 13.53,13.29L16.7,22H14.57L12,14.93L9.43,22H7.3L10.47,13.29C10.18,12.94 10,12.5 10,12A2,2 0 0,1 12,10M12,8A4,4 0 0,0 8,12C8,12.5 8.1,13 8.28,13.46L7.4,15.86C6.53,14.81 6,13.47 6,12A6,6 0 0,1 12,6A6,6 0 0,1 18,12C18,13.47 17.47,14.81 16.6,15.86L15.72,13.46C15.9,13 16,12.5 16,12A4,4 0 0,0 12,8M12,4A8,8 0 0,0 4,12C4,14.36 5,16.5 6.64,17.94L5.92,19.94C3.54,18.11 2,15.23 2,12A10,10 0 0,1 12,2A10,10 0 0,1 22,12C22,15.23 20.46,18.11 18.08,19.94L17.36,17.94C19,16.5 20,14.36 20,12A8,8 0 0,0 12,4Z",
  play: "M8,5.14V19.14L19,12.14L8,5.14Z",
  pause: "M14,19H18V5H14M6,19H10V5H6V19Z",
  next: "M16,18H18V6H16M6,18L14.5,12L6,6V18Z",
  previous: "M6,18V6H8V18H6M9.5,12L18,6V18L9.5,12Z",
  search:
    "M9.5,3A6.5,6.5 0 0,1 16,9.5C16,11.11 15.41,12.59 14.44,13.73L14.71,14H15.5L20.5,19L19,20.5L14,15.5V14.71L13.73,14.44C12.59,15.41 11.11,16 9.5,16A6.5,6.5 0 0,1 3,9.5A6.5,6.5 0 0,1 9.5,3M9.5,5C7,5 5,7 5,9.5C5,12 7,14 9.5,14C12,14 14,12 14,9.5C14,7 12,5 9.5,5Z",
  plus: "M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",
  check: "M21,7L9,19L3.5,13.5L4.91,12.09L9,16.17L19.59,5.59L21,7Z",
  queue: "M3 16H10V14H3M18 14V10H16V14H12V16H16V20H18V16H22V14M14 6H3V8H14M14 10H3V12H14V10Z",
  close:
    "M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",
  note: "M12,3V12.26C11.5,12.09 11,12 10.5,12C8,12 6,14 6,16.5C6,19 8,21 10.5,21C13,21 15,19 15,16.5V6H19V3H12Z",
  album:
    "M12,11A1,1 0 0,0 11,12A1,1 0 0,0 12,13A1,1 0 0,0 13,12A1,1 0 0,0 12,11M12,16.5C9.5,16.5 7.5,14.5 7.5,12C7.5,9.5 9.5,7.5 12,7.5C14.5,7.5 16.5,9.5 16.5,12C16.5,14.5 14.5,16.5 12,16.5M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",
  home: "M10,20V14H14V20H19V12H22L12,3L2,12H5V20H10Z",
  refresh:
    "M17.65,6.35C16.2,4.9 14.21,4 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20C15.73,20 18.84,17.45 19.73,14H17.65C16.83,16.33 14.61,18 12,18A6,6 0 0,1 6,12A6,6 0 0,1 12,6C13.66,6 15.14,6.69 16.22,7.78L13,11H20V4L17.65,6.35Z",
  playlistPlay: "M19,9H2V11H19V9M19,5H2V7H19V5M2,15H15V13H2V15M17,13V19L22,16L17,13Z",
  queueList:
    "M15,6H3V8H15V6M15,10H3V12H15V10M3,16H11V14H3V16M17,6V14.18C16.69,14.07 16.35,14 16,14A3,3 0 0,0 13,17A3,3 0 0,0 16,20A3,3 0 0,0 19,17V8H22V6H17Z",
  shuffle:
    "M14.83,13.41L13.42,14.82L16.55,17.95L14.5,20H20V14.5L17.96,16.54L14.83,13.41M14.5,4L16.54,6.04L4,18.59L5.41,20L17.96,7.46L20,9.5V4M10.59,9.17L5.41,4L4,5.41L9.17,10.58L10.59,9.17Z",
  repeat: "M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",
  repeatOne:
    "M13,15V9H12L10,10V11H11.5V15M17,17H7V14L3,18L7,22V19H19V13H17M7,7H17V10L21,6L17,2V5H5V11H7V7Z",
  speaker:
    "M12,12A3,3 0 0,0 9,15A3,3 0 0,0 12,18A3,3 0 0,0 15,15A3,3 0 0,0 12,12M12,20A5,5 0 0,1 7,15A5,5 0 0,1 12,10A5,5 0 0,1 17,15A5,5 0 0,1 12,20M12,4A2,2 0 0,1 14,6A2,2 0 0,1 12,8C10.89,8 10,7.1 10,6C10,4.89 10.89,4 12,4M17,2H7C5.89,2 5,2.89 5,4V20A2,2 0 0,0 7,22H17A2,2 0 0,0 19,20V4C19,2.89 18.1,2 17,2Z",
  volume:
    "M14,3.23V5.29C16.89,6.15 19,8.83 19,12C19,15.17 16.89,17.84 14,18.7V20.77C18,19.86 21,16.28 21,12C21,7.72 18,4.14 14,3.23M16.5,12C16.5,10.23 15.5,8.71 14,7.97V16C15.5,15.29 16.5,13.76 16.5,12M3,9V15H7L12,20V4L7,9H3Z",
} as const;

interface StateObj {
  state: string;
  attributes: Record<string, unknown>;
}

interface Hass {
  states: Record<string, StateObj | undefined>;
  entities?: Record<string, { platform?: string } | undefined>;
  callService(domain: string, service: string, data?: Record<string, unknown>): Promise<unknown>;
  callWS<T>(message: Record<string, unknown>): Promise<T>;
  fetchWithAuth(path: string, init?: RequestInit): Promise<Response>;
}

export interface AurralCardConfig {
  type?: string;
  entity: string;
  title?: string;
  show_search?: boolean;
  show_volume?: boolean;
  show_devices?: boolean;
  /** Device names to show as chips. Empty or missing shows every device. */
  devices?: string[];
  /** Playback device this card sends music to when it starts playback. */
  default_device?: string;
  show_queue?: boolean;
  show_library?: boolean;
  show_playlists?: boolean;
  show_radio?: boolean;
  /** Show the DJ buttons. Off unless set, because the DJ needs a plugin on the Aurral server. */
  show_dj?: boolean;
  /** Card height in pixels outside a Sections dashboard, where the Layout tab sets the size. */
  height?: number;
  library_sort?: "default" | "played" | "plays" | "released" | "random";
}

interface LibraryAlbum {
  library_album_id: number;
  title: string;
  artist: string | null;
  image_path?: string;
}

interface PlaylistRow {
  playlist_id: string;
  name: string;
  owner: string | null;
  track_count: number | null;
  image_path?: string;
}

interface LibraryPage {
  page: number;
  has_more: boolean;
  total: number | null;
  albums: LibraryAlbum[];
}

interface QueueRow {
  index: number;
  is_current: boolean;
  title: string;
  artist: string;
  album: string;
  duration: number | null;
  image_url?: string;
  image_path?: string;
}

interface QueueResponse {
  mode: string;
  editable: boolean;
  total: number;
  current_index: number;
  tracks: QueueRow[];
}

interface TrackResult {
  title: string;
  artist: string | null;
  album: string | null;
  in_library: boolean;
  library_album_id: number | null;
  library_track_id: number | null;
  track_mbid: string | null;
  album_mbid: string | null;
  artist_mbid: string | null;
  image_url?: string;
  image_path?: string;
}

interface AlbumResult {
  title: string;
  artist: string | null;
  in_library: boolean;
  library_album_id: number | null;
  album_mbid?: string | null;
  artist_mbid?: string | null;
  image_url?: string;
  image_path?: string;
}

interface ArtistResult {
  name: string;
  artist_mbid?: string | null;
  in_library?: boolean;
  image_url?: string;
  image_path?: string;
}

interface SearchResponse {
  tracks: TrackResult[];
  albums: AlbumResult[];
  artists?: ArtistResult[];
  playlists?: PlaylistRow[];
}

type RowStatus = "busy" | "done" | "error";

export const formatTime = (seconds: number): string => {
  const total = Math.max(0, Math.floor(Number.isFinite(seconds) ? seconds : 0));
  const minutes = Math.floor(total / 60);
  const rest = String(total % 60).padStart(2, "0");
  return minutes >= 60
    ? `${Math.floor(minutes / 60)}:${String(minutes % 60).padStart(2, "0")}:${rest}`
    : `${minutes}:${rest}`;
};

export const currentPosition = (stateObj: StateObj, now: number): number => {
  const position = Number(stateObj.attributes.media_position);
  if (!Number.isFinite(position)) return 0;
  const duration = Number(stateObj.attributes.media_duration) || Infinity;
  const updated = Date.parse(String(stateObj.attributes.media_position_updated_at ?? ""));
  const elapsed = stateObj.state === "playing" && Number.isFinite(updated) ? (now - updated) / 1000 : 0;
  return Math.min(duration, Math.max(0, position + elapsed));
};

const icon = (path: string): TemplateResult =>
  html`<svg viewBox="0 0 24 24" aria-hidden="true"><path d=${path}></path></svg>`;

const EDITOR_TYPE = "aurral-card-editor";
// How long the card shows why a DJ set has no spoken breaks.
const DJ_NOTE_MS = 60_000;
// The card keeps one size while its views change. These are pixels.
const DEFAULT_HEIGHT = 640;
const MIN_HEIGHT = 380;
const MAX_HEIGHT = 2000;
/** The card height a config asks for, kept within sane bounds. */
const cardHeight = (config: Partial<AurralCardConfig> | undefined): number => {
  const value = Number(config?.height);
  return Number.isFinite(value) && value > 0 ? Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, Math.round(value))) : DEFAULT_HEIGHT;
};
const EDITOR_DEFAULTS = {
  show_search: true,
  show_volume: true,
  show_devices: true,
  show_queue: true,
  show_library: true,
  show_playlists: true,
  show_radio: true,
  show_dj: false,
};

const EDITOR_LABELS: Record<string, string> = {
  entity: "Aurral player",
  title: "Title (optional)",
  show_search: "Show the Search button",
  show_volume: "Show the volume slider",
  show_devices: "Show the playback device chips",
  devices: "Devices to show (optional)",
  default_device: "Default playback device (optional)",
  show_queue: "Show the Queue button",
  show_library: "Show the Library button",
  show_playlists: "Show the Playlists button",
  show_radio: "Show the Start radio buttons",
  show_dj: "Show the DJ button",
  height: "Card height (optional)",
  library_sort: "Library album order",
};

/** The device names a player offers, as the card's chips show them. */
const offeredDevices = (stateObj: StateObj | undefined): string[] => {
  const list = stateObj?.attributes.source_list;
  return Array.isArray(list) ? list.filter((d): d is string => typeof d === "string" && d !== "") : [];
};

/** The editor form. The device fields list the devices the chosen player offers. */
export const editorSchema = (offered: string[], config: Partial<AurralCardConfig>): unknown[] => {
  const listed = Array.isArray(config.devices) ? config.devices.filter((d): d is string => typeof d === "string") : [];
  const chosen = typeof config.default_device === "string" ? config.default_device : "";
  // Keep a saved name in the list even when the player no longer offers it.
  const merge = (extra: string[]) => {
    const seen = new Set(offered.map((name) => name.toLowerCase()));
    return [...offered, ...extra.filter((name) => name && !seen.has(name.toLowerCase()))];
  };
  const option = (name: string) => ({ value: name, label: name });
  return [
    { name: "entity", required: true, selector: { entity: { filter: { domain: "media_player", integration: DOMAIN } } } },
    { name: "title", selector: { text: {} } },
    { name: "show_search", selector: { boolean: {} } },
    { name: "show_volume", selector: { boolean: {} } },
    { name: "show_devices", selector: { boolean: {} } },
    {
      name: "devices",
      // Tick boxes when the player lists devices. Free text when it lists none yet.
      selector: {
        select: offered.length
          ? { multiple: true, mode: "list", options: merge(listed).map(option) }
          : { multiple: true, custom_value: true, options: listed.map(option) },
      },
    },
    {
      name: "default_device",
      selector: {
        select: {
          mode: "dropdown",
          custom_value: true,
          options: [{ value: "", label: "No default" }, ...merge([chosen]).map(option)],
        },
      },
    },
    { name: "show_queue", selector: { boolean: {} } },
    { name: "show_library", selector: { boolean: {} } },
    { name: "show_playlists", selector: { boolean: {} } },
    { name: "show_radio", selector: { boolean: {} } },
    { name: "show_dj", selector: { boolean: {} } },
    { name: "height", selector: { number: { min: MIN_HEIGHT, max: MAX_HEIGHT, step: 10, mode: "box", unit_of_measurement: "px" } } },
    {
      name: "library_sort",
      selector: {
        select: {
          mode: "dropdown",
          options: [
            { value: "default", label: "Aurral default" },
            { value: "played", label: "Recently played" },
            { value: "plays", label: "Most played" },
            { value: "released", label: "Newest release" },
            { value: "random", label: "Random" },
          ],
        },
      },
    },
  ];
};

/** Home Assistant loads its form element on demand. A built-in card editor brings it in. */
const loadHaForm = async (): Promise<boolean> => {
  if (customElements.get("ha-form")) return true;
  try {
    const helpers = await (window as unknown as { loadCardHelpers?: () => Promise<any> }).loadCardHelpers?.();
    helpers?.createCardElement?.({ type: "button" });
    await customElements.whenDefined("hui-button-card");
    await (customElements.get("hui-button-card") as any)?.getConfigElement?.();
  } catch {
    // Fall through to the wait below.
  }
  return Promise.race([
    customElements.whenDefined("ha-form").then(() => true),
    new Promise<boolean>((resolve) => window.setTimeout(() => resolve(false), 5000)),
  ]);
};

@customElement(EDITOR_TYPE)
export class AurralCardEditor extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  @state() private _config?: AurralCardConfig;
  @state() private _form: "loading" | "ready" | "missing" = "loading";

  setConfig(config: AurralCardConfig): void {
    this._config = config;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    void loadHaForm().then((found) => {
      this._form = found ? "ready" : "missing";
    });
  }

  private _changed(event: CustomEvent<{ value: Record<string, unknown> }>): void {
    event.stopPropagation();
    const config: Record<string, unknown> = { ...this._config, ...event.detail.value };
    // Empty choices mean "not set", so they leave the saved config.
    if (!Array.isArray(config.devices) || !config.devices.length) delete config.devices;
    if (typeof config.default_device !== "string" || !config.default_device.trim()) delete config.default_device;
    if (!config.title) delete config.title;
    if (config.height === undefined || config.height === null || config.height === "") delete config.height;
    this._config = config as unknown as AurralCardConfig;
    this.dispatchEvent(new CustomEvent("config-changed", { detail: { config }, bubbles: true, composed: true }));
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    if (this._form === "loading") return html`<p>Loading the editor</p>`;
    if (this._form === "missing")
      return html`<p>The visual editor did not load. Reload the page, or edit the card in YAML.</p>`;
    const offered = offeredDevices(this.hass.states[this._config.entity]);
    const help = offered.length
      ? ""
      : " This player lists no devices yet. Add speakers in the Aurral integration options, or type a name.";
    const helpers: Record<string, string> = {
      devices: `Tick the devices this card shows as chips. Leave all unticked to show every device.${help}`,
      default_device: `Music started from this card goes to this device. Pick "No default" to keep the device in use.${help}`,
      show_dj: "Songs from your Library with a short spoken break ahead of every few. Needs the DJ plugin installed and turned on in Aurral 3.5.0 or newer.",
      height: `The card keeps this height in every view. Leave empty for ${DEFAULT_HEIGHT} px. On a Sections dashboard this is ignored. Set the size on the Layout tab there.`,
    };
    return html`<ha-form
      .hass=${this.hass}
      .data=${{ ...EDITOR_DEFAULTS, library_sort: "default", devices: [], default_device: "", ...this._config }}
      .schema=${editorSchema(offered, this._config)}
      .computeLabel=${(schema: { name: string }) => EDITOR_LABELS[schema.name]}
      .computeHelper=${(schema: { name: string }) => helpers[schema.name]}
      @value-changed=${this._changed}
    ></ha-form>`;
  }
}

@customElement(CARD_TYPE)
export class AurralCard extends LitElement {
  @property({ attribute: false }) hass?: Hass;
  /** Set by Home Assistant: "grid" in a Sections dashboard, "panel" in a panel view. */
  @property({ attribute: false }) layout?: string;
  @state() private _config?: AurralCardConfig;
  @state() private _now = Date.now();
  @state() private _query = "";
  @state() private _results?: SearchResponse;
  @state() private _searching = false;
  @state() private _error = "";
  @state() private _status: Record<string, RowStatus> = {};
  @state() private _images: Record<string, string> = {};
  @state() private _view: View = "home";
  @state() private _queue?: QueueResponse;
  private _queueSignature?: string;
  private _queueSeq = 0;
  @state() private _albums: LibraryAlbum[] = [];
  @state() private _libraryMore = false;
  @state() private _libraryLoading = false;
  private _libraryPage = 0;
  @state() private _playlists?: PlaylistRow[];
  @state() private _playlistsLoading = false;
  @state() private _djRequest = "";
  @state() private _djBusy = false;
  /** What the DJ plugin said about a set that came back without spoken breaks. */
  @state() private _djNote = "";
  private _djNoteTimer?: number;
  private _timer?: number;
  private _resize?: ResizeObserver;
  /** The device the user last picked on this card, which overrides the card's default. */
  private _pickedDevice?: string;
  private _searchSeq = 0;

  static getConfigElement(): HTMLElement {
    return document.createElement(EDITOR_TYPE);
  }

  static getStubConfig(hass: Hass): AurralCardConfig {
    const entity = Object.keys(hass.states).find(
      (id) => id.startsWith("media_player.") && hass.entities?.[id]?.platform === DOMAIN,
    );
    return { entity: entity ?? "", show_search: true, show_volume: true, show_devices: true, show_queue: true, show_library: true, show_playlists: true, show_radio: true };
  }

  setConfig(config: AurralCardConfig): void {
    if (!config || typeof config.entity !== "string" || !config.entity.startsWith("media_player.")) {
      throw new Error("Pick the Aurral media player entity");
    }
    this._config = { show_search: true, show_volume: true, show_devices: true, show_queue: true, show_library: true, show_playlists: true, show_radio: true, ...config };
    // A new album order means a new list.
    this._albums = [];
    this._libraryPage = 0;
    this._libraryMore = false;
    if (this._view === "library") void this._loadLibrary(true);
    if (this._view !== "home" && !this._tabs().some((tab) => tab.view === this._view)) this._view = "home";
  }

  /** Masonry view counts height in units of about 50 pixels. */
  getCardSize(): number {
    return Math.ceil(cardHeight(this._config) / 50);
  }

  /** Sections view: a fixed block of rows, which the editor's Layout tab resizes. A row is 56 px plus an 8 px gap. */
  getGridOptions() {
    return { columns: 12, min_columns: 6, rows: 10, min_rows: 6 };
  }

  protected override willUpdate(): void {
    // Sections gives the card a fixed cell to fill. Other views get the configured height.
    this.style.height = this.layout === "grid" ? "100%" : `${cardHeight(this._config)}px`;
  }

  override connectedCallback(): void {
    super.connectedCallback();
    // A short card drops the volume bar, then the cover, so the controls stay in view.
    this._resize = new ResizeObserver((entries) => {
      const height = entries[0]?.contentRect.height ?? 0;
      this.toggleAttribute("short", height > 0 && height < 560);
      this.toggleAttribute("tiny", height > 0 && height < 480);
    });
    this._resize.observe(this);
    this._timer = window.setInterval(() => {
      if (this._stateObj?.state === "playing") this._now = Date.now();
    }, 1000);
  }

  override disconnectedCallback(): void {
    super.disconnectedCallback();
    window.clearInterval(this._timer);
    window.clearTimeout(this._djNoteTimer);
    this._resize?.disconnect();
    Object.values(this._images).forEach((url) => URL.revokeObjectURL(url));
    this._images = {};
  }

  private get _stateObj(): StateObj | undefined {
    return this._config ? this.hass?.states[this._config.entity] : undefined;
  }

  private _supports(flag: number): boolean {
    return (Number(this._stateObj?.attributes.supported_features) & flag) !== 0;
  }

  private get _entryId(): string | undefined {
    const id = this._stateObj?.attributes.config_entry_id;
    return typeof id === "string" ? id : undefined;
  }

  private async _player(service: string, data: Record<string, unknown> = {}): Promise<void> {
    try {
      this._error = "";
      await this.hass!.callService("media_player", service, { entity_id: this._config!.entity, ...data });
    } catch (err) {
      this._error = this._message(err);
    }
  }

  private _message(err: unknown): string {
    const message = (err as { message?: unknown })?.message;
    return typeof message === "string" && message ? message : "Something went wrong";
  }

  private _seek(event: MouseEvent): void {
    const duration = Number(this._stateObj?.attributes.media_duration);
    if (!this._supports(FEATURE.SEEK) || !(duration > 0)) return;
    const bar = event.currentTarget as HTMLElement;
    const rect = bar.getBoundingClientRect();
    const ratio = Math.min(1, Math.max(0, (event.clientX - rect.left) / rect.width));
    void this._player("media_seek", { seek_position: Math.round(ratio * duration) });
  }

  private _renderDevices(stateObj: StateObj): TemplateResult | typeof nothing {
    if (!this._config?.show_devices) return nothing;
    const list = stateObj.attributes.source_list;
    const offered = Array.isArray(list) ? list.filter((d): d is string => typeof d === "string") : [];
    const devices = this._shownDevices(offered);
    const current = typeof stateObj.attributes.source === "string" ? stateObj.attributes.source : "";
    if (!offered.length) {
      const hint =
        stateObj.attributes.live_control === true
          ? "Open Aurral on a device, or add speakers in the Aurral integration options"
          : "Add speakers in the Aurral integration options";
      return html`<div class="hint">${icon(ICON.speaker)}<span>${hint}</span></div>`;
    }
    // Every offered device is hidden by this card's own list.
    if (!devices.length) return nothing;
    const canPick = this._supports(FEATURE.SELECT_SOURCE);
    return html`<div class="chips" role="listbox" aria-label="Playback devices">
      ${devices.map(
        (name) =>
          html`<button
            class="chip ${name === current ? "selected" : ""}"
            role="option"
            aria-selected=${name === current ? "true" : "false"}
            ?disabled=${!canPick || name === current}
            @click=${() => this._selectDevice(name)}
          >
            ${icon(name === current ? ICON.check : ICON.speaker)}
            <span>${name}</span>
            ${name === this._defaultDevice ? html`<span class="chip-default">default</span>` : nothing}
          </button>`,
      )}
    </div>`;
  }

  /** True when the integration is newer than this copy of the card. */
  private get _stale(): boolean {
    const version = this._stateObj?.attributes.integration_version;
    return typeof version === "string" && version !== "" && version !== CARD_VERSION;
  }

  /** Drop the browser's cached copies of the dashboard, then load it again. */
  private async _reload(): Promise<void> {
    try {
      if ("caches" in window) {
        const names = await caches.keys();
        await Promise.all(names.map((name) => caches.delete(name)));
      }
    } catch {
      // Clearing is best effort. Reloading still helps.
    }
    window.location.reload();
  }

  private _setView(view: View): void {
    this._view = view;
    this._error = "";
    if (view === "queue") void this._loadQueue();
    if (view === "library" && !this._albums.length) void this._loadLibrary(true);
    if (view === "playlists") void this._loadPlaylists();
  }

  protected override updated(): void {
    // Reload the open queue whenever the integration reports that it changed.
    const signature = this._stateObj?.attributes.queue_signature;
    if (this._view === "queue" && typeof signature === "string" && signature !== this._queueSignature) {
      void this._loadQueue();
    }
  }

  private async _loadQueue(): Promise<void> {
    if (!this.hass) return;
    const signature = this._stateObj?.attributes.queue_signature;
    this._queueSignature = typeof signature === "string" ? signature : undefined;
    const seq = ++this._queueSeq;
    try {
      const data: Record<string, unknown> = {};
      if (this._entryId) data.config_entry_id = this._entryId;
      const result = await this.hass.callWS<{ response: QueueResponse }>({
        type: "call_service",
        domain: DOMAIN,
        service: "get_queue",
        service_data: data,
        return_response: true,
      });
      if (seq !== this._queueSeq) return;
      this._queue = result.response;
      result.response.tracks.forEach((row) => void this._loadImage(row.image_path));
    } catch (err) {
      if (seq === this._queueSeq) this._error = this._message(err);
    }
  }

  private async _queueAction(service: string, index: number): Promise<void> {
    if (!this.hass) return;
    try {
      this._error = "";
      const data: Record<string, unknown> = { index };
      if (this._entryId) data.config_entry_id = this._entryId;
      await this.hass.callService(DOMAIN, service, data);
    } catch (err) {
      this._error = this._message(err);
    }
    void this._loadQueue();
  }

  private _renderQueue(): TemplateResult | typeof nothing {
    if (!this._config?.show_queue) return nothing;
    const queue = this._queue;
    return html`${this._view === "queue" && queue
        ? queue.tracks.length
          ? html`<ul class="results queue">
              ${queue.tracks.map(
                (row) =>
                  html`<li class=${row.is_current ? "current" : ""}>
                    ${this._art(row)}
                    <div class="text">
                      <div class="primary-text">${row.title}</div>
                      <div class="secondary-text">${[row.artist, row.album].filter(Boolean).join(" · ")}</div>
                    </div>
                    ${queue.editable
                      ? html`${row.is_current
                            ? html`<span class="badge">Playing</span>`
                            : html`<button
                                class="action"
                                title="Play this"
                                aria-label=${`Play ${row.title}`}
                                @click=${() => this._queueAction("queue_jump", row.index)}
                              >
                                ${icon(ICON.play)}
                              </button>`}
                          <button
                            class="action"
                            title="Remove from queue"
                            aria-label=${`Remove ${row.title}`}
                            @click=${() => this._queueAction("queue_remove", row.index)}
                          >
                            ${icon(ICON.close)}
                          </button>`
                      : row.is_current
                        ? html`<span class="badge">Last played</span>`
                        : nothing}
                  </li>`,
              )}
            </ul>
            ${queue.total > queue.tracks.length
              ? html`<div class="empty">Showing ${queue.tracks.length} of ${queue.total}</div>`
              : nothing}`
          : html`<div class="empty">The queue is empty</div>`
        : nothing}`;
  }

  /** The devices this card shows: all of them, or only the ones its config lists. */
  private _shownDevices(offered: string[]): string[] {
    const listed = this._config?.devices;
    if (!Array.isArray(listed)) return offered;
    const wanted = new Set(
      listed.filter((name): name is string => typeof name === "string").map((name) => name.trim().toLowerCase()).filter(Boolean),
    );
    return wanted.size ? offered.filter((name) => wanted.has(name.trim().toLowerCase())) : offered;
  }

  /** The card's default device, when one is set and the player offers it. */
  private get _defaultDevice(): string {
    const wanted = (this._config?.default_device ?? "").trim().toLowerCase();
    const list = this._stateObj?.attributes.source_list;
    if (!wanted || !Array.isArray(list)) return "";
    const match = list.find((name) => typeof name === "string" && name.trim().toLowerCase() === wanted);
    return typeof match === "string" ? match : "";
  }

  /**
   * Point the player at this card's default device before the card starts playback.
   * Music that is already on, or paused, somewhere else stays there unless the card
   * replaces what is playing.
   */
  private async _useDefaultDevice(replacing: boolean): Promise<void> {
    const stateObj = this._stateObj;
    const name = this._defaultDevice;
    if (!stateObj || !name || stateObj.attributes.source === name) return;
    // A device picked on this card wins over the default, for as long as the player
    // stays on it. Once the player moves elsewhere, the default applies again.
    if (this._pickedDevice !== undefined) {
      if (stateObj.attributes.source === this._pickedDevice) return;
      this._pickedDevice = undefined;
    }
    const busy = stateObj.state === "playing" || stateObj.state === "paused" || stateObj.state === "buffering";
    if (busy && !replacing) return;
    if (!this._supports(FEATURE.SELECT_SOURCE)) return;
    await this.hass!.callService("media_player", "select_source", { entity_id: this._config!.entity, source: name });
  }

  private async _playPause(playing: boolean): Promise<void> {
    if (!playing) {
      try {
        await this._useDefaultDevice(false);
      } catch (err) {
        this._error = this._message(err);
        return;
      }
    }
    await this._player(playing ? "media_pause" : "media_play");
  }

  private async _selectDevice(name: string): Promise<void> {
    this._pickedDevice = name;
    await this._player("select_source", { source: name });
  }

  private async _search(event?: Event): Promise<void> {
    event?.preventDefault();
    const query = this._query.trim();
    if (!query || !this.hass) return;
    const seq = ++this._searchSeq;
    this._searching = true;
    this._error = "";
    try {
      const data: Record<string, unknown> = { query, limit: 8 };
      if (this._entryId) data.config_entry_id = this._entryId;
      const result = await this.hass.callWS<{ response: SearchResponse }>({
        type: "call_service",
        domain: DOMAIN,
        service: "search",
        service_data: data,
        return_response: true,
      });
      if (seq !== this._searchSeq) return;
      this._results = result.response;
      this._status = {};
      [...result.response.tracks, ...result.response.albums, ...(result.response.playlists ?? [])].forEach(
        (item) => void this._loadImage(item.image_path),
      );
    } catch (err) {
      if (seq === this._searchSeq) this._error = this._message(err);
    } finally {
      if (seq === this._searchSeq) this._searching = false;
    }
  }

  private _clear(): void {
    this._searchSeq++;
    this._query = "";
    this._results = undefined;
    this._searching = false;
    this._error = "";
  }

  private async _loadImage(path?: string): Promise<void> {
    if (!path || this._images[path] || !this.hass || !this._entryId) return;
    try {
      const url = `/api/aurral/image/${encodeURIComponent(this._entryId)}?path=${encodeURIComponent(path)}`;
      const response = await this.hass.fetchWithAuth(url);
      if (!response.ok) return;
      const blob = await response.blob();
      if (!blob.type.startsWith("image/")) return;
      this._images = { ...this._images, [path]: URL.createObjectURL(blob) };
    } catch {
      // Artwork is optional.
    }
  }

  private async _act(key: string, service: string, data: Record<string, unknown>): Promise<void> {
    if (this._status[key] === "busy" || !this.hass) return;
    this._status = { ...this._status, [key]: "busy" };
    try {
      if (service.startsWith("play_")) await this._useDefaultDevice(data.enqueue === undefined);
      if (this._entryId) data.config_entry_id = this._entryId;
      await this.hass.callService(DOMAIN, service, data);
      this._status = { ...this._status, [key]: "done" };
      if (service !== "add_track" && service !== "add_album") {
        // Playing again is allowed. Only a library request stays marked as done.
        window.setTimeout(() => {
          const { [key]: _done, ...rest } = this._status;
          this._status = rest;
        }, 2500);
      }
    } catch (err) {
      this._status = { ...this._status, [key]: "error" };
      this._error = this._message(err);
    }
  }

  /** Ask the DJ for a set. Building one takes from a few seconds to two minutes. */
  private async _startDj(event?: Event, mix = false): Promise<void> {
    event?.preventDefault();
    if (this._djBusy || !this.hass) return;
    this._djBusy = true;
    this._error = "";
    this._djNote = "";
    window.clearTimeout(this._djNoteTimer);
    try {
      await this._useDefaultDevice(true);
      const data: Record<string, unknown> = {};
      // The button on Now playing asks for the mix, whatever the DJ view's box holds.
      const request = mix ? "" : this._djRequest.trim();
      if (request) data.request = request;
      if (this._entryId) data.config_entry_id = this._entryId;
      const result = await this.hass.callWS<{ response?: { breaks?: unknown; message?: unknown } }>({
        type: "call_service",
        domain: DOMAIN,
        service: "play_dj",
        service_data: data,
        return_response: true,
      });
      // A set without breaks plays as plain music. The plugin's message says why, so show it.
      const set = result?.response;
      if (set && set.breaks === 0 && typeof set.message === "string" && set.message) {
        this._djNote = set.message;
        this._djNoteTimer = window.setTimeout(() => (this._djNote = ""), DJ_NOTE_MS);
      }
      // Show the set that just started, unless the user moved on to another view.
      if (this._view === "dj") this._view = "home";
    } catch (err) {
      this._error = this._message(err);
    } finally {
      this._djBusy = false;
    }
  }

  private _art(item: { image_url?: string; image_path?: string }): TemplateResult {
    const src = item.image_url ?? (item.image_path ? this._images[item.image_path] : undefined);
    return src
      ? html`<img class="thumb" src=${src} alt="" loading="lazy" referrerpolicy="no-referrer" />`
      : html`<div class="thumb placeholder">${icon(ICON.note)}</div>`;
  }

  private _button(key: string, label: string, path: string, action: () => void, primary = false): TemplateResult {
    const status = this._status[key];
    return html`<button
      class="action ${primary ? "primary" : ""} ${status ?? ""}"
      title=${label}
      aria-label=${label}
      ?disabled=${status === "busy" || status === "done"}
      @click=${action}
    >
      ${icon(status === "done" ? ICON.check : path)}
    </button>`;
  }

  private _trackRow(track: TrackResult, index: number): TemplateResult {
    const key = `t${index}`;
    const canPlay = track.in_library && this._supports(FEATURE.PLAY_MEDIA);
    const ids = { library_album_id: track.library_album_id, library_track_id: track.library_track_id };
    return html`<li>
      ${this._art(track)}
      <div class="text">
        <div class="primary-text">${track.title}</div>
        <div class="secondary-text">${[track.artist, track.album].filter(Boolean).join(" · ")}</div>
      </div>
      ${track.in_library
        ? canPlay
          ? html`${this._radioButton(`${key}r`, `Start radio from ${track.title}`, { ...ids })}
            ${this._button(`${key}q`, "Add to queue", ICON.queue, () =>
              this._act(`${key}q`, "play_track", { ...ids, enqueue: "add" }),
            )}
            ${this._button(`${key}p`, "Play", ICON.play, () => this._act(`${key}p`, "play_track", { ...ids }), true)}`
          : html`<span class="badge">In library</span>`
        : this._button(
            `${key}a`,
            "Add to library",
            ICON.plus,
            () =>
              this._act(`${key}a`, "add_track", {
                artist: track.artist ?? "",
                title: track.title,
                ...(track.album ? { album: track.album } : {}),
                ...(track.artist_mbid ? { artist_mbid: track.artist_mbid } : {}),
                ...(track.album_mbid ? { album_mbid: track.album_mbid } : {}),
                ...(track.track_mbid ? { track_mbid: track.track_mbid } : {}),
              }),
            true,
          )}
    </li>`;
  }

  private async _loadLibrary(reset: boolean): Promise<void> {
    if (!this.hass || this._libraryLoading) return;
    this._libraryLoading = true;
    try {
      const page = reset ? 1 : this._libraryPage + 1;
      const data: Record<string, unknown> = { page, page_size: 24, sort: this._config?.library_sort ?? "default" };
      if (this._entryId) data.config_entry_id = this._entryId;
      const result = await this.hass.callWS<{ response: LibraryPage }>({
        type: "call_service",
        domain: DOMAIN,
        service: "browse_albums",
        service_data: data,
        return_response: true,
      });
      this._libraryPage = page;
      this._albums = reset ? result.response.albums : [...this._albums, ...result.response.albums];
      this._libraryMore = result.response.has_more;
      result.response.albums.forEach((album) => void this._loadImage(album.image_path));
    } catch (err) {
      this._error = this._message(err);
    } finally {
      this._libraryLoading = false;
    }
  }

  private async _loadPlaylists(): Promise<void> {
    if (!this.hass || this._playlistsLoading) return;
    this._playlistsLoading = true;
    try {
      const data: Record<string, unknown> = {};
      if (this._entryId) data.config_entry_id = this._entryId;
      const result = await this.hass.callWS<{ response: { playlists: PlaylistRow[] } }>({
        type: "call_service",
        domain: DOMAIN,
        service: "browse_playlists",
        service_data: data,
        return_response: true,
      });
      this._playlists = result.response.playlists;
      result.response.playlists.forEach((row) => void this._loadImage(row.image_path));
    } catch (err) {
      this._error = this._message(err);
      this._playlists = this._playlists ?? [];
    } finally {
      this._playlistsLoading = false;
    }
  }

  private _playlistRow(row: PlaylistRow, prefix: string, canPlay: boolean): TemplateResult {
    const key = `${prefix}${row.playlist_id}`;
    const songs = row.track_count === null ? "" : `${row.track_count} ${row.track_count === 1 ? "song" : "songs"}`;
    return html`<li>
      ${this._art(row)}
      <div class="text">
        <div class="primary-text">${row.name}</div>
        <div class="secondary-text">${["Playlist", row.owner, songs].filter(Boolean).join(" · ")}</div>
      </div>
      ${canPlay
        ? html`${this._button(`${key}s`, `Shuffle ${row.name}`, ICON.shuffle, () =>
              this._act(`${key}s`, "play_playlist", { playlist_id: row.playlist_id, shuffle: true }),
            )}
            ${this._button(
              key,
              `Play ${row.name}`,
              ICON.play,
              () => this._act(key, "play_playlist", { playlist_id: row.playlist_id }),
              true,
            )}`
        : nothing}
    </li>`;
  }

  private _renderPlaylists(): TemplateResult | typeof nothing {
    if (!this._config?.show_playlists) return nothing;
    const canPlay = this._supports(FEATURE.PLAY_MEDIA);
    const rows = this._playlists;
    return html`${this._view === "playlists"
        ? this._playlistsLoading && !rows
          ? html`<div class="empty">Loading…</div>`
          : rows && rows.length
            ? html`${!canPlay ? html`<div class="empty">Pick a playback device to play a playlist</div>` : nothing}
                <ul class="results">
                  ${rows.map((row) => this._playlistRow(row, "p", canPlay))}
                </ul>`
            : html`<div class="empty">No playlists yet. Add usernames in the Aurral integration options.</div>`
        : nothing}`;
  }

  private _renderLibrary(): TemplateResult | typeof nothing {
    if (!this._config?.show_library) return nothing;
    const canPlay = this._supports(FEATURE.PLAY_MEDIA);
    return html`${this._view === "library"
        ? html`${!canPlay && this._albums.length
              ? html`<div class="empty">Pick a playback device to play an album</div>`
              : nothing}
            <div class="grid">
              ${this._albums.map((album) => {
                const key = `l${album.library_album_id}`;
                const src = album.image_path ? this._images[album.image_path] : undefined;
                return html`<button
                  class="tile ${this._status[key] ?? ""}"
                  aria-label=${`Play album ${album.title}`}
                  ?disabled=${!canPlay || this._status[key] === "busy"}
                  @click=${() => this._act(key, "play_album", { library_album_id: album.library_album_id })}
                >
                  ${src
                    ? html`<img src=${src} alt="" loading="lazy" />`
                    : html`<div class="tile-art placeholder">${icon(ICON.note)}</div>`}
                  <span class="tile-title">${album.title}</span>
                  <span class="tile-sub">${album.artist ?? ""}</span>
                </button>`;
              })}
            </div>
            ${this._libraryLoading ? html`<div class="empty">Loading…</div>` : nothing}
            ${!this._libraryLoading && !this._albums.length
              ? html`<div class="empty">No albums in the library yet</div>`
              : nothing}
            ${this._libraryMore && !this._libraryLoading
              ? html`<div class="device-row center">
                  <button class="device" @click=${() => this._loadLibrary(false)}>${icon(ICON.plus)}<span>More albums</span></button>
                </div>`
              : nothing}`
        : nothing}`;
  }

  /** A Start radio button, or nothing when the card hides radio or cannot play. */
  private _radioButton(key: string, label: string, seed: Record<string, unknown>): TemplateResult | typeof nothing {
    if (this._config?.show_radio === false || !this._supports(FEATURE.PLAY_MEDIA)) return nothing;
    return this._button(key, label, ICON.radio, () => this._act(key, "play_radio", seed));
  }

  private _artistRow(artist: ArtistResult, index: number): TemplateResult {
    const key = `r${index}`;
    return html`<li>
      ${this._art(artist)}
      <div class="text">
        <div class="primary-text">${artist.name}</div>
        <div class="secondary-text">Artist</div>
      </div>
      ${this._radioButton(key, `Start radio from ${artist.name}`, {
        artist_name: artist.name,
        ...(artist.artist_mbid ? { artist_mbid: artist.artist_mbid } : {}),
      })}
    </li>`;
  }

  private _albumRow(album: AlbumResult, index: number): TemplateResult {
    const key = `a${index}`;
    if (!album.in_library) {
      return html`<li>
        ${this._art(album)}
        <div class="text">
          <div class="primary-text">${album.title}</div>
          <div class="secondary-text">${["Album", album.artist].filter(Boolean).join(" · ")}</div>
        </div>
        ${this._button(
          key,
          "Add album to library",
          ICON.plus,
          () =>
            this._act(key, "add_album", {
              album_mbid: album.album_mbid,
              album_name: album.title,
              artist_mbid: album.artist_mbid,
              artist_name: album.artist ?? "",
            }),
          true,
        )}
      </li>`;
    }
    return html`<li>
      ${this._art(album)}
      <div class="text">
        <div class="primary-text">${album.title}</div>
        <div class="secondary-text">${["Album", album.artist].filter(Boolean).join(" · ")}</div>
      </div>
      ${this._radioButton(`${key}r`, `Start radio from ${album.title}`, { library_album_id: album.library_album_id })}
      ${this._button(
        key,
        "Play album",
        ICON.play,
        () => this._act(key, "play_album", { library_album_id: album.library_album_id }),
        true,
      )}
    </li>`;
  }

  private _renderResults(): TemplateResult | typeof nothing {
    if (!this._results) return nothing;
    const tracks = this._results.tracks.filter((t) => t.in_library || t.artist);
    const canPlay = this._supports(FEATURE.PLAY_MEDIA);
    const albums = this._results.albums.filter((a) =>
      a.in_library ? canPlay : Boolean(a.album_mbid && a.artist_mbid && a.artist),
    );
    const playlists = this._results.playlists ?? [];
    // An artist row only offers radio, so it shows only where radio can start.
    const artists =
      this._config?.show_radio !== false && canPlay ? (this._results.artists ?? []).filter((a) => a.name) : [];
    if (!tracks.length && !albums.length && !playlists.length && !artists.length)
      return html`<div class="empty">No results</div>`;
    return html`<ul class="results">
      ${playlists.map((row) => this._playlistRow(row, "sp", canPlay))}
      ${tracks.map((track, index) => this._trackRow(track, index))}
      ${albums.map((album, index) => this._albumRow(album, index))}
      ${artists.map((artist, index) => this._artistRow(artist, index))}
    </ul>`;
  }

  private _renderControls(stateObj: StateObj): TemplateResult | typeof nothing {
    const attrs = stateObj.attributes;
    if (!this._supports(FEATURE.PLAY) && !this._supports(FEATURE.PAUSE)) return nothing;
    const playing = stateObj.state === "playing";
    const repeat = attrs.repeat === "all" || attrs.repeat === "one" ? attrs.repeat : "off";
    const canShuffle = this._supports(FEATURE.SHUFFLE_SET);
    const canRepeat = this._supports(FEATURE.REPEAT_SET);
    return html`<div class="controls">
      <button
        class="toggle ${attrs.shuffle === true ? "on" : ""}"
        aria-label="Shuffle"
        aria-pressed=${attrs.shuffle === true ? "true" : "false"}
        ?disabled=${!canShuffle}
        @click=${() => this._player("shuffle_set", { shuffle: attrs.shuffle !== true })}
      >
        ${icon(ICON.shuffle)}
      </button>
      <button
        class="skip"
        aria-label="Previous"
        ?disabled=${!this._supports(FEATURE.PREVIOUS)}
        @click=${() => this._player("media_previous_track")}
      >
        ${icon(ICON.previous)}
      </button>
      <button
        class="main"
        aria-label=${playing ? "Pause" : "Play"}
        @click=${() => this._playPause(playing)}
      >
        ${icon(playing ? ICON.pause : ICON.play)}
      </button>
      <button
        class="skip"
        aria-label="Next"
        ?disabled=${!this._supports(FEATURE.NEXT)}
        @click=${() => this._player("media_next_track")}
      >
        ${icon(ICON.next)}
      </button>
      <button
        class="toggle ${repeat !== "off" ? "on" : ""}"
        aria-label=${`Repeat: ${repeat}`}
        ?disabled=${!canRepeat}
        @click=${() =>
          this._player("repeat_set", { repeat: repeat === "off" ? "all" : repeat === "all" ? "one" : "off" })}
      >
        ${icon(repeat === "one" ? ICON.repeatOne : ICON.repeat)}
      </button>
    </div>`;
  }

  /** Start radio from the song that is on, when it is a Library song. */
  private _renderNowRadio(stateObj: StateObj): TemplateResult | typeof nothing {
    const match = /^aurral:track:(\d+):(\d+)$/.exec(String(stateObj.attributes.media_content_id ?? ""));
    if (!match || !stateObj.attributes.media_title) return nothing;
    const button = this._radioButton("nowr", "Start radio from this song", {
      library_album_id: Number(match[1]),
      library_track_id: Number(match[2]),
    });
    return button === nothing ? nothing : html`<div class="now-radio">${button}</div>`;
  }

  /** One tap on Now playing starts the DJ's mix. The DJ view takes a request. */
  private _renderNowDj(): TemplateResult | typeof nothing {
    if (this._config?.show_dj !== true || !this._supports(FEATURE.PLAY_MEDIA)) return nothing;
    const busy = this._djBusy;
    return html`<div class="now-dj">
      <button
        class="action dj ${busy ? "busy" : ""}"
        title="Start the DJ"
        aria-label="Start the DJ"
        ?disabled=${busy}
        @click=${() => this._startDj(undefined, true)}
      >
        <span class="dj-label">DJ</span>
      </button>
    </div>`;
  }

  private _renderHome(stateObj: StateObj): TemplateResult {
    const attrs = stateObj.attributes;
    const title = typeof attrs.media_title === "string" ? attrs.media_title : "";
    const sub = [attrs.media_album_name, attrs.media_artist].filter((v) => typeof v === "string" && v).join(" • ");
    const picture = typeof attrs.entity_picture === "string" ? attrs.entity_picture : "";
    const duration = Number(attrs.media_duration) || 0;
    const position = currentPosition(stateObj, this._now);
    const volume = Number(attrs.volume_level);
    const idleText = typeof attrs.source === "string" ? "Nothing playing" : "Pick a playback device";
    return html`${this._renderDevices(stateObj)}
      <div class="cover-box">
        ${picture
          ? html`<img class="cover" src=${picture} alt="" />`
          : html`<div class="cover placeholder">${icon(ICON.note)}</div>`}
      </div>
      <div class="titles">
        <div class="track">${title || idleText}</div>
        <div class="sub">${title ? sub : ""}</div>
        ${this._renderNowDj()}
        ${this._renderNowRadio(stateObj)}
      </div>
      ${this._djBusy
        ? html`<div class="note" role="status">Building a DJ set. Up to two minutes.</div>`
        : this._djNote
          ? html`<div class="note" role="status">${this._djNote}</div>`
          : nothing}
      <div class="progress-block">
        <div
          class="progress ${this._supports(FEATURE.SEEK) ? "seekable" : ""}"
          role="slider"
          aria-label="Position"
          aria-valuemin="0"
          aria-valuemax=${Math.round(duration)}
          aria-valuenow=${Math.round(position)}
          @click=${this._seek}
        >
          <div class="bar">
            <div class="fill" style="width:${duration > 0 ? (position / duration) * 100 : 0}%"></div>
          </div>
        </div>
        <div class="times">
          <span>${title && duration > 0 ? formatTime(position) : ""}</span>
          <span class="where">${typeof attrs.source === "string" ? attrs.source : ""}</span>
          <span>${title && duration > 0 ? formatTime(duration) : ""}</span>
        </div>
      </div>
      ${this._renderControls(stateObj)}
      ${this._config?.show_volume && this._supports(FEATURE.VOLUME_SET) && Number.isFinite(volume)
        ? html`<label class="volume">
            ${icon(ICON.volume)}
            <input
              type="range"
              min="0"
              max="1"
              step="0.02"
              aria-label="Volume"
              style="--level:${Math.round(volume * 100)}%"
              .value=${String(volume)}
              @input=${(event: Event) =>
                (event.target as HTMLElement).style.setProperty(
                  "--level",
                  `${Math.round(Number((event.target as HTMLInputElement).value) * 100)}%`,
                )}
              @change=${(event: Event) =>
                this._player("volume_set", { volume_level: Number((event.target as HTMLInputElement).value) })}
            />
          </label>`
        : nothing}`;
  }

  /** A small now-playing strip, shown above the search, library, playlist and queue views. */
  private _renderMini(stateObj: StateObj): TemplateResult {
    const attrs = stateObj.attributes;
    const title = typeof attrs.media_title === "string" ? attrs.media_title : "";
    const artist = typeof attrs.media_artist === "string" ? attrs.media_artist : "";
    const picture = typeof attrs.entity_picture === "string" ? attrs.entity_picture : "";
    const playing = stateObj.state === "playing";
    const live = this._supports(FEATURE.PLAY) || this._supports(FEATURE.PAUSE);
    return html`<div class="mini">
      ${picture
        ? html`<img class="thumb" src=${picture} alt="" />`
        : html`<div class="thumb placeholder">${icon(ICON.note)}</div>`}
      <div class="text">
        <div class="primary-text">${title || "Nothing playing"}</div>
        <div class="secondary-text">${title ? artist : typeof attrs.source === "string" ? attrs.source : ""}</div>
      </div>
      ${live
        ? html`<button
            class="action primary"
            aria-label=${playing ? "Pause" : "Play"}
            @click=${() => this._playPause(playing)}
          >
            ${icon(playing ? ICON.pause : ICON.play)}
          </button>`
        : nothing}
    </div>`;
  }

  private _renderSearch(): TemplateResult {
    return html`<form class="search" @submit=${this._search}>
        <input
          type="search"
          enterkeyhint="search"
          autocomplete="off"
          placeholder="Search songs, albums, playlists"
          aria-label="Search Aurral"
          maxlength="200"
          .value=${this._query}
          @input=${(event: Event) => (this._query = (event.target as HTMLInputElement).value)}
        />
        ${this._results || this._query
          ? html`<button type="button" aria-label="Clear" @click=${this._clear}>${icon(ICON.close)}</button>`
          : nothing}
        <button type="submit" class="primary" aria-label="Search" ?disabled=${this._searching}>
          ${icon(ICON.search)}
        </button>
      </form>
      ${this._searching ? html`<div class="empty">Searching…</div>` : this._renderResults()}`;
  }

  private _renderDj(): TemplateResult {
    const busy = this._djBusy;
    return html`<form class="search" @submit=${this._startDj}>
        <input
          type="text"
          enterkeyhint="go"
          autocomplete="off"
          placeholder="What to play, such as 90s rock"
          aria-label="DJ request"
          maxlength="200"
          .value=${this._djRequest}
          ?disabled=${busy}
          @input=${(event: Event) => (this._djRequest = (event.target as HTMLInputElement).value)}
        />
        <button
          type="submit"
          class="primary ${busy ? "busy" : ""}"
          title="Start the DJ"
          aria-label="Start the DJ"
          ?disabled=${busy || !this._supports(FEATURE.PLAY_MEDIA)}
        >
          ${icon(ICON.dj)}
        </button>
      </form>
      <div class="empty" role="status">
        ${busy
          ? "The DJ is putting a set together. This takes up to two minutes."
          : "Songs from your Library with a short spoken break ahead of every few. Leave the box empty for a mix built from your own plays."}
      </div>`;
  }

  private _tabs(): Array<{ view: View; label: string; path: string }> {
    const config = this._config!;
    const tabs: Array<{ view: View; label: string; path: string; show: boolean }> = [
      { view: "home", label: "Now playing", path: ICON.home, show: true },
      { view: "search", label: "Search", path: ICON.search, show: config.show_search !== false },
      { view: "library", label: "Library", path: ICON.album, show: config.show_library !== false },
      { view: "playlists", label: "Playlists", path: ICON.queueList, show: config.show_playlists !== false },
      { view: "dj", label: "DJ", path: ICON.dj, show: config.show_dj === true },
      { view: "queue", label: "Queue", path: ICON.playlistPlay, show: config.show_queue !== false },
    ];
    return tabs.filter((tab) => tab.show);
  }

  private _renderView(stateObj: StateObj): TemplateResult | typeof nothing {
    switch (this._view) {
      case "search":
        return this._renderSearch();
      case "library":
        return this._renderLibrary();
      case "playlists":
        return this._renderPlaylists();
      case "dj":
        return this._renderDj();
      case "queue":
        return this._renderQueue();
      default:
        return this._renderHome(stateObj);
    }
  }

  protected override render(): TemplateResult | typeof nothing {
    if (!this._config || !this.hass) return nothing;
    const stateObj = this._stateObj;
    if (!stateObj) {
      return html`<ha-card><div class="empty">Entity ${this._config.entity} was not found</div></ha-card>`;
    }
    const tabs = this._tabs();
    const view = tabs.some((tab) => tab.view === this._view) ? this._view : "home";
    const heading = tabs.find((tab) => tab.view === view)?.label ?? "";
    return html`<ha-card .header=${this._config.title || undefined}>
      ${this._stale
        ? html`<div class="stale" role="status">
            <span>This card is out of date. Aurral was updated to ${String(stateObj.attributes.integration_version)}.</span>
            <button class="device" @click=${this._reload}>${icon(ICON.refresh)}<span>Reload</span></button>
          </div>`
        : nothing}
      <div class="content ${view}">
        ${stateObj.state === "unavailable"
          ? html`<div class="empty">Aurral is unavailable</div>`
          : view === "home"
            ? this._renderHome(stateObj)
            : html`${this._renderMini(stateObj)}
                <h3 class="heading">${heading}</h3>
                <div class="pane">${this._renderView(stateObj)}</div>`}
        ${this._error ? html`<div class="message" role="alert">${this._error}</div>` : nothing}
      </div>
      ${tabs.length > 1
        ? html`<nav class="footer" aria-label="Aurral views">
            ${tabs.map(
              (tab) =>
                html`<button
                  class="tab ${tab.view === view ? "active" : ""}"
                  aria-label=${tab.label}
                  aria-current=${tab.view === view ? "page" : "false"}
                  @click=${() => this._setView(tab.view)}
                >
                  ${icon(tab.path)}
                </button>`,
            )}
          </nav>`
        : nothing}
    </ha-card>`;
  }

  static override styles = css`
    :host {
      display: block;
      box-sizing: border-box;
      --aurral-touch: 56px;
      --aurral-soft: var(--secondary-background-color, rgba(127, 127, 127, 0.15));
    }
    /* The card is one fixed box. The header, the stale bar, and the footer keep their
       height. The content takes what is left and scrolls inside itself when needed. */
    ha-card {
      overflow: hidden;
      height: 100%;
      box-sizing: border-box;
      display: flex;
      flex-direction: column;
    }
    .content {
      padding: 16px 16px 12px;
      display: flex;
      flex-direction: column;
      gap: 14px;
      flex: 1 1 0;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .content > * {
      flex: none;
    }
    .content > .cover-box {
      /* The cover gives up height first, so the controls always fit. */
      flex: 1 1 0;
      min-height: 72px;
      display: flex;
      justify-content: center;
    }
    .content > .pane {
      flex: 1 1 0;
    }
    .stale,
    .footer {
      flex: none;
    }
    :host([short]) .volume,
    :host([tiny]) .cover-box {
      display: none;
    }
    svg {
      width: 28px;
      height: 28px;
      fill: currentColor;
      display: block;
      flex: none;
    }
    button {
      font: inherit;
      color: var(--primary-text-color);
      background: var(--aurral-soft);
      border: none;
      border-radius: 50%;
      width: var(--aurral-touch);
      height: var(--aurral-touch);
      flex: none;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
      touch-action: manipulation;
    }
    button:active {
      transform: scale(0.94);
    }
    button:focus-visible,
    input:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    button[disabled] {
      opacity: 0.35;
      cursor: default;
    }
    button.primary {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    button.done {
      background: var(--success-color, #43a047);
      color: #fff;
      opacity: 1;
    }
    button.error {
      background: var(--error-color, #db4437);
      color: #fff;
    }
    button.busy svg {
      animation: pulse 1s ease-in-out infinite;
    }
    @keyframes pulse {
      50% {
        opacity: 0.3;
      }
    }

    /* Playback device chips */
    .chips {
      display: flex;
      gap: 8px;
      overflow-x: auto;
      scrollbar-width: none;
      margin: 0 -16px;
      padding: 0 16px;
    }
    .chips::-webkit-scrollbar {
      display: none;
    }
    .chip {
      width: auto;
      border-radius: 28px;
      padding: 0 18px 0 14px;
      gap: 8px;
      white-space: nowrap;
    }
    .chip svg {
      width: 20px;
      height: 20px;
    }
    .chip-default {
      font-size: 0.75em;
      opacity: 0.75;
      border: 1px solid currentColor;
      border-radius: 10px;
      padding: 0 6px;
      line-height: 1.5;
    }
    .chip.selected,
    .chip.selected[disabled] {
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
      opacity: 1;
    }
    .hint {
      display: flex;
      align-items: center;
      gap: 10px;
      color: var(--secondary-text-color);
    }

    /* Now playing */
    .cover {
      height: 100%;
      max-width: 100%;
      aspect-ratio: 1;
      border-radius: 14px;
      object-fit: cover;
      background: linear-gradient(135deg, var(--primary-color), var(--accent-color, var(--primary-color)));
    }
    .placeholder {
      display: flex;
      align-items: center;
      justify-content: center;
      color: var(--secondary-text-color);
    }
    .cover.placeholder {
      color: var(--text-primary-color, #fff);
    }
    .cover.placeholder svg {
      width: 30%;
      height: 30%;
      opacity: 0.85;
    }
    .titles {
      text-align: center;
      min-width: 0;
      position: relative;
      /* Room on both sides, so the DJ and radio buttons never cover the text and the text stays centred. */
      padding: 0 60px;
    }
    .now-dj,
    .now-radio {
      position: absolute;
      top: 50%;
      transform: translateY(-50%);
    }
    .now-dj {
      left: 0;
    }
    .now-radio {
      right: 0;
    }
    .dj-label {
      font-weight: 700;
      letter-spacing: 0.04em;
    }
    button.busy .dj-label {
      animation: pulse 1s ease-in-out infinite;
    }
    .note {
      color: var(--secondary-text-color);
      text-align: center;
    }
    .track {
      font-size: 1.35em;
      font-weight: 700;
      line-height: 1.3;
    }
    .sub {
      margin-top: 4px;
      min-height: 1.3em;
    }
    .track,
    .sub,
    .primary-text,
    .secondary-text {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .sub,
    .secondary-text {
      color: var(--secondary-text-color);
    }
    .progress {
      height: 24px;
      display: flex;
      align-items: center;
    }
    .progress.seekable {
      cursor: pointer;
    }
    .bar {
      width: 100%;
      height: 5px;
      border-radius: 3px;
      background: var(--divider-color, rgba(127, 127, 127, 0.3));
      overflow: hidden;
    }
    .fill {
      height: 100%;
      background: var(--primary-text-color);
      opacity: 0.75;
    }
    .times {
      display: grid;
      grid-template-columns: 1fr auto 1fr;
      gap: 8px;
      font-variant-numeric: tabular-nums;
      color: var(--secondary-text-color);
      font-size: 0.9em;
      min-height: 1.3em;
    }
    .times span:last-child {
      text-align: right;
    }
    .where {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 50vw;
    }
    .controls {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 0 4px;
    }
    .controls button {
      background: none;
    }
    .controls .toggle {
      color: var(--secondary-text-color);
    }
    .controls .toggle svg {
      width: 24px;
      height: 24px;
    }
    .controls .toggle.on {
      color: var(--primary-color);
      background: var(--aurral-soft);
    }
    .controls .skip svg {
      width: 40px;
      height: 40px;
    }
    .controls .main {
      width: 76px;
      height: 76px;
      background: var(--primary-text-color);
      color: var(--card-background-color, var(--ha-card-background, #1c1c1c));
    }
    .controls .main svg {
      width: 40px;
      height: 40px;
    }
    .volume {
      display: flex;
      align-items: center;
      gap: 14px;
      color: var(--secondary-text-color);
    }
    .volume svg {
      width: 22px;
      height: 22px;
    }
    .volume input {
      flex: 1;
      min-width: 0;
      height: 40px;
      margin: 0;
      -webkit-appearance: none;
      appearance: none;
      border-radius: 10px;
      cursor: pointer;
      background: linear-gradient(
        to right,
        var(--primary-color) var(--level, 0%),
        var(--aurral-soft) var(--level, 0%)
      );
    }
    .volume input::-webkit-slider-thumb {
      -webkit-appearance: none;
      width: 6px;
      height: 22px;
      border-radius: 3px;
      background: var(--card-background-color, #000);
      box-shadow: 0 0 0 1px rgba(127, 127, 127, 0.4);
    }
    .volume input::-moz-range-thumb {
      width: 6px;
      height: 22px;
      border: none;
      border-radius: 3px;
      background: var(--card-background-color, #000);
    }

    /* Search, library, playlists and queue views */
    .mini {
      display: flex;
      align-items: center;
      gap: 12px;
    }
    .heading {
      margin: 0;
      font-size: 1.15em;
      font-weight: 700;
    }
    .pane {
      display: flex;
      flex-direction: column;
      gap: 12px;
      min-height: 0;
      overflow-y: auto;
      overscroll-behavior: contain;
    }
    .search {
      display: flex;
      gap: 10px;
      align-items: center;
      position: sticky;
      top: 0;
      z-index: 1;
      background: var(--card-background-color, var(--ha-card-background, transparent));
      padding-bottom: 4px;
    }
    .search input {
      flex: 1;
      min-width: 0;
      height: var(--aurral-touch);
      box-sizing: border-box;
      padding: 0 20px;
      font: inherit;
      font-size: 1.05em;
      color: var(--primary-text-color);
      background: var(--aurral-soft);
      border: none;
      border-radius: 28px;
    }
    .results {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    li {
      display: flex;
      align-items: center;
      gap: 12px;
      min-height: 64px;
      padding: 4px 0;
    }
    .thumb {
      width: 56px;
      height: 56px;
      border-radius: 8px;
      object-fit: cover;
      flex: none;
      background: var(--aurral-soft);
    }
    .text {
      flex: 1;
      min-width: 0;
    }
    .primary-text {
      font-size: 1.05em;
    }
    .queue li.current .primary-text {
      color: var(--primary-color);
      font-weight: 600;
    }
    .badge {
      color: var(--secondary-text-color);
      font-size: 0.85em;
      white-space: nowrap;
    }
    .device-row {
      display: flex;
    }
    .device-row.center {
      justify-content: center;
    }
    .device {
      width: auto;
      border-radius: 28px;
      padding: 0 18px 0 14px;
      gap: 10px;
    }
    .device svg {
      width: 22px;
      height: 22px;
    }
    .grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(132px, 1fr));
      gap: 12px;
    }
    .tile {
      width: auto;
      height: auto;
      border-radius: 12px;
      padding: 8px;
      background: none;
      display: flex;
      flex-direction: column;
      align-items: stretch;
      text-align: left;
      gap: 2px;
      min-width: 0;
    }
    .tile img,
    .tile-art {
      width: 100%;
      aspect-ratio: 1;
      border-radius: 10px;
      object-fit: cover;
      background: var(--aurral-soft);
      margin-bottom: 6px;
    }
    .tile-art svg {
      width: 44px;
      height: 44px;
    }
    .tile-title,
    .tile-sub {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .tile-sub {
      color: var(--secondary-text-color);
      font-size: 0.9em;
    }
    .tile.busy img,
    .tile.busy .tile-art {
      animation: pulse 1s ease-in-out infinite;
    }
    .tile.done img,
    .tile.done .tile-art {
      outline: 3px solid var(--success-color, #43a047);
    }
    .tile.error img,
    .tile.error .tile-art {
      outline: 3px solid var(--error-color, #db4437);
    }
    .tile.done,
    .tile.error {
      background: none;
      color: var(--primary-text-color);
    }
    .empty {
      color: var(--secondary-text-color);
      padding: 12px 0;
      text-align: center;
    }
    .message {
      color: var(--error-color, #db4437);
      text-align: center;
    }

    .stale {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 12px 16px;
      background: var(--warning-color, #ffa600);
      color: #000;
    }
    .stale span {
      flex: 1;
      min-width: 0;
    }
    .stale .device {
      background: rgba(0, 0, 0, 0.15);
      color: #000;
    }

    /* Function buttons */
    .footer {
      display: flex;
      justify-content: space-around;
      align-items: center;
      padding: 8px 12px;
      border-top: 1px solid var(--divider-color, rgba(127, 127, 127, 0.25));
    }
    .tab {
      background: none;
      color: var(--secondary-text-color);
    }
    .tab.active {
      background: var(--aurral-soft);
      color: var(--primary-text-color);
    }
`;
}

declare global {
  interface Window {
    customCards?: Array<Record<string, unknown>>;
  }
}

console.info(`%c AURRAL-CARD %c ${CARD_VERSION} `, "background:#1f2a44;color:#f5c26b", "");

window.customCards = window.customCards || [];
if (!window.customCards.some((card) => card.type === CARD_TYPE)) {
  window.customCards.push({
    type: CARD_TYPE,
    name: "Aurral",
    description: "Now playing, playback control, search, and add to library for Aurral.",
    preview: false,
    documentationURL: "https://github.com/cladkins/HA-Aurral",
  });
}
