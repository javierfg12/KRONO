import { useCallback, useEffect, useMemo, useState, type CSSProperties, type ReactNode } from "react";
import ScreenView, { type InputOverlay, type InteractiveTarget } from "./ScreenView";
import { APP_SCREENS, APP_SCREENS_BY_ID } from "./screens";
import { CUSTOM_REMINDER_ID, FIRST_OBLIGATION_ID } from "./extraScreens";
import { needsFirstObligation, previewCustomReminder, validateCustomReminderDays } from "./flowLogic";
import type { DesignScreen, ScreenLayer } from "./types";
import {
  addObligation,
  loadObligations,
  saveObligations,
  STORAGE_KEY,
  updateObligation,
} from "../obligations/storage";
import {
  computeNoticeDate,
  formatDisplayDate,
  getDisplayStatus,
  isValidISODate,
  normalizeObligation,
  type Obligation,
} from "../obligations/model";
import {
  defaultCategoryForType,
  todayISO,
  validateAddForm,
} from "../obligations/formValidation";
import {
  postponeObligation,
  resolveObligation,
  type PostponePeriod,
} from "../obligations/actions";
import { getNextReminderDate } from "../obligations/reminders";
import "./figma.css";

/**
 * Implementación fiel a App en Figma:
 * - La geometría y los estilos provienen de los 40 frames (src/figma/screens-N.json).
 * - Las zonas de clic conservan las 423 conexiones originales, con las transiciones
 *   funcionales de formulario/cálculo corregidas donde el prototipo era ilustrativo.
 * - Los datos del prototipo se conservan hasta que el usuario guarda datos propios.
 * - Reutilizamos los módulos de persistencia, validación y recordatorios del proyecto.
 *
 * Autenticación, recuperación de contraseñas y push del sistema operativo no tienen
 * backend ni servicio externo en KRONO; son demostraciones de interfaz, NO servicios
 * implementados. Nunca guardar contraseñas en localStorage.
 */

const IDS = {
  splash: "147:189",
  first: FIRST_OBLIGATION_ID,
  customNotice: CUSTOM_REMINDER_ID,
  login: "147:198",
  loginError: "147:217",
  register: "147:237",
  registerError: "147:260",
  forgot: "147:285",
  forgotDone: "147:300",
  home: "147:315",
  add: "147:360",
  obligations: "147:391",
  search: "147:437",
  noResults: "147:480",
  pending: "147:511",
  completed: "147:557",
  form: "147:594",
  formError: "147:629",
  notice: "147:666",
  created: "147:701",
  detail: "147:716",
  edit: "147:760",
  editDone: "147:794",
  discard: "147:808",
  resolve: "147:824",
  deleteConfirm: "147:840",
  deleted: "147:856",
  lock: "147:871",
  postpone: "147:899",
  postponeDone: "147:936",
  alerts: "147:950",
  alertDetail: "147:988",
  history: "147:1032",
  noAlerts: "147:1070",
  profile: "147:1096",
  editProfile: "147:1133",
  prefs: "147:1167",
  logout: "147:1211",
  prefsDone: "147:1227",
  password: "147:1241",
  economy: "147:1276",
  noPayments: "147:1318",
} as const;

type Profile = { first: string; last: string; email: string };
type Settings = {
  push: boolean;
  subscriptions: boolean;
  bills: boolean;
  documents: boolean;
  days: 1 | 3 | 7 | 30;
};
type Period = "month" | "quarter" | "year";
type ScreenList = { top: number; height: number; rows: Obligation[]; count: number };

const demoProfile: Profile = {
  first: "David",
  last: "Pesquera",
  email: "david@email.com",
};
const defaultSettings: Settings = {
  push: true,
  subscriptions: true,
  bills: true,
  documents: true,
  days: 3,
};
const sampleDetails: Record<string, Partial<Obligation>> = {
  "Spotify": {
    name: "Spotify", dueDate: "2026-12-15", amount: 9.99,
    description: "Suscripción", status: "Próxima", reminderDays: 3,
  },
  "ITV coche": {
    name: "ITV coche", dueDate: "2026-12-10",
    description: "Documento", status: "Próxima", reminderDays: 3,
  },
  "Seguro de hogar": {
    name: "Seguro de hogar", dueDate: "2026-11-05",
    description: "Pago", status: "Completada", reminderDays: 3,
  },
};

const FIELD_KEYS: Record<string, string[]> = {
  [IDS.login]: ["login.email", "login.password"],
  [IDS.loginError]: ["login.email", "login.password"],
  [IDS.register]: ["register.first", "register.email", "register.password", "register.confirm"],
  [IDS.registerError]: ["register.first", "register.email", "register.password", "register.confirm"],
  [IDS.forgot]: ["forgot.email"],
  [IDS.search]: ["search.query"],
  [IDS.form]: ["add.name", "add.amount", "add.date", "add.category"],
  [IDS.formError]: ["add.name", "add.amount", "add.date", "add.category"],
  [IDS.edit]: ["edit.name", "edit.amount", "edit.date"],
  [IDS.editProfile]: ["profile.first", "profile.last", "profile.email"],
  [IDS.password]: ["password.current", "password.new", "password.confirm"],
};

const LIST_REGIONS: Record<string, { top: number; height: number }> = {
  [IDS.home]: { top: 190, height: 282 },
  [IDS.obligations]: { top: 204, height: 546 },
  [IDS.search]: { top: 243, height: 490 },
  [IDS.pending]: { top: 204, height: 546 },
  [IDS.completed]: { top: 204, height: 546 },
  [IDS.alerts]: { top: 195, height: 291 },
  [IDS.history]: { top: 195, height: 291 },
  [IDS.economy]: { top: 410, height: 340 },
};

function readJSON<T>(key: string, fallback: T): T {
  try {
    const value = window.localStorage.getItem(key);
    return value ? (JSON.parse(value) as T) : fallback;
  } catch {
    return fallback;
  }
}
function writeJSON(key: string, value: unknown) {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Modo privado o almacenamiento bloqueado: el estado React sigue disponible.
  }
}
function hasSavedData() {
  try { return window.localStorage.getItem(STORAGE_KEY) !== null; }
  catch { return false; }
}
function currentScreenFromURL(): string {
  const parameters = new URLSearchParams(window.location.search);
  const requested = parameters.get("screen");
  if (!requested || !APP_SCREENS_BY_ID.has(requested)) return IDS.splash;
  if (!parameters.has("qa") && requested === IDS.home &&
      needsFirstObligation(loadObligations().length, hasSavedData())) return IDS.first;
  return requested;
}
function dateFromField(raw: string): string {
  const text = raw.trim();
  if (isValidISODate(text)) return text;
  const match = /^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/.exec(text);
  if (!match) return text;
  const iso = match[3] + "-" + match[2].padStart(2, "0") + "-" + match[1].padStart(2, "0");
  return iso;
}
function ddmmyyyy(iso: string): string {
  if (!isValidISODate(iso)) return iso;
  const [year, month, day] = iso.split("-");
  return day + "/" + month + "/" + year;
}
function dateLong(iso: string): string {
  if (!isValidISODate(iso)) return iso;
  return new Intl.DateTimeFormat("es-ES", {
    timeZone: "UTC", day: "numeric", month: "long", year: "numeric",
  }).format(new Date(iso + "T12:00:00Z"));
}
function money(value: number | undefined): string {
  return value === undefined
    ? "Sin importe"
    : value.toLocaleString("es-ES", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + " €";
}
function overdueOrPending(item: Obligation): boolean {
  return item.status !== "Completada" && item.status !== "Cancelada";
}
function periodEnd(start: Date, period: Period): Date {
  if (period === "year") return new Date(start.getFullYear() + 1, 0, 1);
  if (period === "month") return new Date(start.getFullYear(), start.getMonth() + 1, 1);
  return new Date(start.getFullYear(), start.getMonth() + 3, start.getDate());
}
function shortDescription(item: Obligation, timeOnly = false): string {
  const amount = item.amount !== undefined ? money(item.amount) + " · " : "";
  const type = item.category || item.description || "Obligación";
  return timeOnly
    ? type + " · " + formatDisplayDate(item.dueDate)
    : type + " · " + amount + formatDisplayDate(item.dueDate);
}
function getScreenList(
  screenId: string,
  obligations: Obligation[],
  search: string,
  period: Period,
): ScreenList | undefined {
  const region = LIST_REGIONS[screenId];
  if (!region) return undefined;
  const today = todayISO();
  let rows = [...obligations];
  if (screenId === IDS.home || screenId === IDS.pending || screenId === IDS.alerts) {
    rows = rows.filter(overdueOrPending);
  }
  if (screenId === IDS.completed || screenId === IDS.history) {
    rows = rows.filter((item) => item.status === "Completada");
  }
  if (screenId === IDS.search && search.trim()) {
    const query = search.trim().toLocaleLowerCase("es");
    rows = rows.filter((item) =>
      (item.name + " " + item.category + " " + item.description).toLocaleLowerCase("es").includes(query),
    );
  }
  if (screenId === IDS.economy) {
    const start = new Date();
    const end = periodEnd(start, period);
    rows = rows.filter((item) => {
      if (!overdueOrPending(item) || item.amount === undefined) return false;
      const due = new Date(item.dueDate + "T12:00:00Z");
      return due >= new Date(start.getFullYear(), start.getMonth(), period === "quarter" ? start.getDate() : 1)
        && due < end;
    });
  }
  if (screenId === IDS.alerts) {
    // No ocultar los avisos atrasados sin resolver: siguen requiriendo atención.
    rows = rows.filter((item) => {
      const next = getNextReminderDate(item, today);
      return next !== undefined || item.reminderDays === undefined;
    });
  }
  rows.sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  return { ...region, rows, count: rows.length };
}
function cardStatus(item: Obligation): string {
  return getDisplayStatus(item, todayISO());
}
function badgeColors(state: string): CSSProperties {
  if (state === "Completada" || state === "Pagada") return { backgroundColor: "#e6f2e9", color: "#386548" };
  if (state === "Vencida") return { backgroundColor: "#fae5e3", color: "#a83b30" };
  if (state === "En plazo") return { backgroundColor: "#e6f0f6", color: "#315e78" };
  return { backgroundColor: "#fff1d8", color: "#986018" };
}

export default function FigmaApp() {
  const [screenId, setScreenId] = useState(currentScreenFromURL);
  const [scale, setScale] = useState(1);
  const [items, setItems] = useState<Obligation[]>(loadObligations);
  const [savedData, setSavedData] = useState(hasSavedData);
  const [draft, setDraft] = useState<Record<string, string>>({});
  const [selectedId, setSelectedId] = useState<number | null>(1);
  const [selectedName, setSelectedName] = useState("Netflix");
  const [selectedType, setSelectedType] = useState("Suscripción de pago");
  const [reminderDays, setReminderDays] = useState<number>(3);
  const [reminderMode, setReminderMode] = useState<"preset" | "custom">("preset");
  const [customReminderDays, setCustomReminderDays] = useState("3");
  const [customReminderError, setCustomReminderError] = useState("");
  const [postponePeriod, setPostponePeriod] = useState<PostponePeriod>(3);
  const [period, setPeriod] = useState<Period>("quarter");
  const [profile, setProfile] = useState<Profile>(() => readJSON("krono-profile", demoProfile));
  const [settings, setSettings] = useState<Settings>(() => readJSON("krono-settings", defaultSettings));
  const [message, setMessage] = useState("");
  const [lastCreated, setLastCreated] = useState<Obligation | null>(null);
  const [detailOrigin, setDetailOrigin] = useState<string>(IDS.obligations);
  const [postponeOrigin, setPostponeOrigin] = useState<string>(IDS.detail);

  const screen: DesignScreen = APP_SCREENS_BY_ID.get(screenId) || APP_SCREENS_BY_ID.get(IDS.home)!;
  const selected: Obligation | undefined = items.find((item) => item.id === selectedId)
    || items.find((item) => item.name === selectedName)
    || (sampleDetails[selectedName]
      ? normalizeObligation({
          id: -1,
          name: selectedName,
          dueDate: sampleDetails[selectedName].dueDate || "2026-12-15",
          description: sampleDetails[selectedName].description || "",
          amount: sampleDetails[selectedName].amount,
          status: sampleDetails[selectedName].status || "Próxima",
          reminderDays: sampleDetails[selectedName].reminderDays,
        })
      : undefined);

  function refreshItems() {
    setItems(loadObligations());
    setSavedData(hasSavedData());
  }
  const navigate = useCallback((id: string, replace = false) => {
    if (!APP_SCREENS_BY_ID.has(id)) return;
    if (id === IDS.home && needsFirstObligation(loadObligations().length, hasSavedData()) &&
        !new URLSearchParams(window.location.search).has("qa")) id = IDS.first;
    // Rellenar los formularios al entrar, no dentro de un efecto React.
    if (id === IDS.edit) {
      const item = items.find((o) => o.id === selectedId);
      if (item) setDraft((current) => ({
        ...current,
        "edit.name": item.name,
        "edit.amount": item.amount === undefined ? "" : String(item.amount).replace(".", ","),
        "edit.date": ddmmyyyy(item.dueDate),
      }));
    }
    if (id === IDS.editProfile) {
      setDraft((current) => ({
        ...current,
        "profile.first": profile.first,
        "profile.last": profile.last,
        "profile.email": profile.email,
      }));
    }
    setScreenId(id);
    const url = new URL(window.location.href);
    url.searchParams.set("screen", id);
    if (replace) window.history.replaceState({}, "", url.toString());
    else window.history.pushState({}, "", url.toString());
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [items, selectedId, profile]);
  function enterFirstObligation() {
    // Solo sustituye las muestras cuando aún no se ha guardado ninguna obligación propia.
    if (!hasSavedData()) {
      saveObligations([]);
      setItems([]);
      setSavedData(true);
    }
    navigate(IDS.first);
  }
  function selectRecord(item: Obligation) {
    setSelectedId(item.id > 0 ? item.id : null);
    setSelectedName(item.name);
  }
  function selectCard(layer: ScreenLayer) {
    const label = layer.n.replace(/^card\//, "").replace(/ \/ Instancia$/, "").replace(/ — Pago próximo$/, "").trim();
    const found = items.find((item) => item.name === label);
    if (found) selectRecord(found);
    else if (label) { setSelectedId(null); setSelectedName(label); }
  }
  function resolveTargetId(): number | undefined {
    const match = items.find((item) => item.name === selectedName || item.id === selectedId);
    if (match) return match.id;
    const demo = sampleDetails[selectedName];
    if (!demo) return undefined;
    // Materializar un ejemplo únicamente si el usuario decide actuar sobre él.
    const result = addObligation({
      name: selectedName,
      description: demo.description || "Obligación",
      dueDate: demo.dueDate || "2026-12-15",
      amount: demo.amount,
      reminderDays: demo.reminderDays,
      category: demo.description,
      status: demo.status,
    });
    if (!result.ok) return undefined;
    setSelectedId(result.obligation.id);
    refreshItems();
    return result.obligation.id;
  }

  useEffect(() => {
    const measure = () => setScale(Math.min(1, window.innerWidth / 390));
    measure();
    window.addEventListener("resize", measure);
    const pop = () => setScreenId(currentScreenFromURL());
    window.addEventListener("popstate", pop);
    return () => {
      window.removeEventListener("resize", measure);
      window.removeEventListener("popstate", pop);
    };
  }, []);
  useEffect(() => {
    document.title = "KRONO · " + screen.name.split("·").pop()?.trim();
  }, [screen.name]);
  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      // Acceso al buscador sin alterar el diseño visual aprobado.
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        navigate(IDS.search);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate]);

  useEffect(() => {
    if (screenId !== IDS.splash) return;
    const timer = window.setTimeout(() => navigate(IDS.login, true), 1800);
    return () => window.clearTimeout(timer);
  }, [screenId, navigate]);
  const query = draft["search.query"] || "";
  const list = useMemo(() => {
    // Spotify aparece en el prototipo como ejemplo pero no es un dato guardado.
    const demoSpotify = sampleDetails["Spotify"];
    const displayItems = screenId === IDS.search && !savedData && demoSpotify
      ? [...items, normalizeObligation({
          id: -2,
          name: "Spotify",
          description: demoSpotify.description || "Suscripción",
          dueDate: demoSpotify.dueDate || "2026-12-15",
          amount: demoSpotify.amount,
          status: demoSpotify.status || "Próxima",
          reminderDays: demoSpotify.reminderDays,
        })]
      : items;
    return getScreenList(screenId, displayItems, query, period);
  }, [screenId, items, query, period, savedData]);

  function validRegistration(): boolean {
    const first = draft["register.first"] || "";
    const email = draft["register.email"] || "";
    const password = draft["register.password"] || "";
    return first.trim().length > 0
      && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
      && password.length >= 8
      && password === draft["register.confirm"];
  }
  function validateAndContinue() {
    const errors = validateAddForm({
      name: draft["add.name"] || "",
      amount: draft["add.amount"] || "",
      date: dateFromField(draft["add.date"] || ""),
    }, todayISO());
    if (Object.keys(errors).length) {
      setMessage(Object.values(errors).join(" "));
      navigate(IDS.formError);
    } else {
      setMessage("");
      navigate(IDS.notice);
    }
  }
  function saveNewObligation() {
    const date = dateFromField(draft["add.date"] || "");
    const errors = validateAddForm({
      name: draft["add.name"] || "",
      amount: draft["add.amount"] || "",
      date,
    }, todayISO());
    if (Object.keys(errors).length) {
      setMessage(Object.values(errors).join(" "));
      navigate(IDS.formError);
      return;
    }
    const amountRaw = (draft["add.amount"] || "").trim();
    // Los ejemplos de Figma son ficticios: no convertirlos en datos del usuario.
    if (!savedData) saveObligations([]);
    const result = addObligation({
      name: (draft["add.name"] || "").trim(),
      description: selectedType,
      dueDate: date,
      amount: amountRaw ? Number(amountRaw.replace(",", ".")) : undefined,
      category: (draft["add.category"] || "").trim() || defaultCategoryForType(selectedType),
      reminderDays,
    });
    if (!result.ok) {
      setMessage(result.errors.join(" "));
      navigate(IDS.formError);
      return;
    }
    setLastCreated(result.obligation);
    selectRecord(result.obligation);
    refreshItems();
    setMessage("");
    navigate(IDS.created);
  }
  function saveEditedObligation() {
    const existing = items.find((item) => item.id === selectedId);
    if (!existing) { setMessage("No se ha encontrado la obligación."); return; }
    const date = dateFromField(draft["edit.date"] || "");
    const amountText = (draft["edit.amount"] || "").trim();
    const errors = validateAddForm({
      name: draft["edit.name"] || "",
      amount: amountText,
      date,
    }, todayISO());
    if (Object.keys(errors).length) {
      setMessage(Object.values(errors).join(" "));
      return;
    }
    const updated = normalizeObligation({
      ...existing,
      name: (draft["edit.name"] || "").trim(),
      dueDate: date,
      amount: amountText ? Number(amountText.replace(",", ".")) : undefined,
    });
    updateObligation(updated);
    selectRecord(updated);
    refreshItems();
    setMessage("");
    navigate(IDS.editDone);
  }
  function confirmResolve() {
    const id = resolveTargetId();
    if (id === undefined) { setMessage("No se ha encontrado la obligación."); return; }
    const result = resolveObligation(id);
    if (!result.ok) { setMessage("No se ha podido completar la obligación."); return; }
    refreshItems();
    setMessage("");
    navigate(IDS.completed);
  }
  function confirmPostpone() {
    const id = resolveTargetId();
    if (id === undefined) { setMessage("No se ha encontrado la obligación."); return; }
    // Los registros ficticios previos al flujo de alta no llevaban reminderDays;
    // sin un aviso configurado, la acción de posponer no tendría efecto.
    const current = loadObligations().find((item) => item.id === id);
    if (current && current.reminderDays === undefined) {
      updateObligation(normalizeObligation({ ...current, reminderDays: 3 }));
    }
    const result = postponeObligation(id, postponePeriod, todayISO());
    if (!result.ok) { setMessage("No se ha podido posponer el aviso."); return; }
    refreshItems();
    setMessage("");
    navigate(IDS.postponeDone);
  }
  function confirmDelete() {
    const id = resolveTargetId();
    if (id === undefined) { setMessage("No se ha encontrado la obligación."); return; }
    saveObligations(loadObligations().filter((o) => o.id !== id));
    setSelectedId(null);
    refreshItems();
    setMessage("");
    navigate(IDS.deleted);
  }
  function saveProfile() {
    const first = (draft["profile.first"] || "").trim();
    const last = (draft["profile.last"] || "").trim();
    const email = (draft["profile.email"] || "").trim();
    if (!first || !last || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setMessage("Revisa nombre, apellidos y correo.");
      return;
    }
    const next = { first, last, email };
    setProfile(next);
    writeJSON("krono-profile", next);
    setMessage("");
    navigate(IDS.prefsDone);
  }
  function onOriginalAction(layer: ScreenLayer, destination: string) {
    const n = layer.n;
    if (destination === IDS.postpone) setPostponeOrigin(screenId);
    if (screenId === IDS.postpone && (n === "back" || n.includes("Cancelar"))) {
      return navigate(postponeOrigin);
    }
    if (n.startsWith("card/")) {
      selectCard(layer);
      if (destination === IDS.detail || destination === IDS.alertDetail) setDetailOrigin(screenId);
    }
    if (screenId === IDS.customNotice) {
      if (n === "custom-confirm") {
        const check = validateCustomReminderDays(customReminderDays);
        if (!check.ok) { setCustomReminderError(check.message); return; }
        setReminderDays(check.days);
        setReminderMode("custom");
        setCustomReminderError("");
        return navigate(IDS.notice);
      }
      if (n === "custom-back" || n === "custom-cancel") {
        setCustomReminderError("");
        return navigate(IDS.notice);
      }
    }
    if (screenId === IDS.add && n.startsWith("card/")) {
      const category = n.replace("card/", "").trim();
      setSelectedType(category);
      setDraft((state) => ({
        ...state, "add.category": defaultCategoryForType(category),
      }));
      setReminderDays(settings.days === 30 ? 3 : settings.days);
      setReminderMode("preset");
      setCustomReminderError("");
    }
    if (screenId === IDS.form && n.includes("Siguiente")) return validateAndContinue();
    if (screenId === IDS.notice && n.includes("Guardar obligación")) return saveNewObligation();
    if (screenId === IDS.edit && n.includes("Guardar cambios")) return saveEditedObligation();
    if (screenId === IDS.resolve && n.includes("Marcar como resuelta")) return confirmResolve();
    if (screenId === IDS.postpone && n.includes("Confirmar aplazamiento")) return confirmPostpone();
    if (screenId === IDS.deleteConfirm && n.includes("Sí, eliminar")) return confirmDelete();
    if (screenId === IDS.editProfile && n.includes("Guardar cambios")) return saveProfile();
    if (screenId === IDS.prefs && n.includes("Guardar ajustes")) {
      writeJSON("krono-settings", settings);
      return navigate(IDS.prefsDone);
    }
    if (screenId === IDS.password && n.includes("Guardar nueva contraseña")) {
      const pwd = draft["password.new"] || "";
      if (pwd.length < 8 || pwd !== draft["password.confirm"]) {
        setMessage("La nueva contraseña debe tener 8 caracteres y coincidir.");
        return;
      }
      // Solo navegación de demostración: no existe servicio de contraseñas.
      setDraft((d) => ({
        ...d,
        "password.current": "", "password.new": "", "password.confirm": "",
      }));
      return navigate(IDS.prefsDone);
    }
    if ((screenId === IDS.login || screenId === IDS.loginError) && n.includes("Iniciar sesión")) {
      const email = draft["login.email"] || "";
      const password = draft["login.password"] || "";
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || password.length === 0) {
        setMessage("Introduce un correo y una contraseña.");
        return navigate(IDS.loginError);
      }
      setMessage("");
      if (needsFirstObligation(items.length, savedData)) return enterFirstObligation();
      return navigate(IDS.home);
    }
    if ((screenId === IDS.register || screenId === IDS.registerError) && n.includes("Crear cuenta")) {
      if (!validRegistration()) {
        setMessage("Comprueba los datos y la contraseña.");
        return navigate(IDS.registerError);
      }
      const newProfile: Profile = {
        first: draft["register.first"] || "Usuario", last: "", email: draft["register.email"] || "",
      };
      setProfile(newProfile);
      writeJSON("krono-profile", newProfile);
      setMessage("");
      if (needsFirstObligation(items.length, savedData)) return enterFirstObligation();
      return navigate(IDS.home);
    }
    if (screenId === IDS.logout && n.includes("Sí, cerrar sesión")) {
      return navigate(IDS.login);
    }
    if (screenId === IDS.detail && n === "back") return navigate(detailOrigin);
    if (screenId === IDS.created && n.includes("Volver")) {
      setDraft((old) => ({
        ...old,
        "add.name": "", "add.amount": "", "add.date": "", "add.category": "",
      }));
    }
    if (destination === IDS.economy && savedData) {
      const rows = getScreenList(IDS.economy, items, "", period)?.rows || [];
      if (rows.length === 0) return navigate(IDS.noPayments);
    }
    if (destination === IDS.alerts && savedData) {
      const rows = getScreenList(IDS.alerts, items, "", period)?.rows || [];
      if (rows.length === 0) return navigate(IDS.noAlerts);
    }
    navigate(destination);
  }

  // Los campos editables se superponen exactamente a los textos "value" de Figma.
  const inputs: Record<string, InputOverlay> = {};
  const fieldKeys = FIELD_KEYS[screenId] || [];
  const valueLayers = screen.layers.filter((layer) => layer.n === "value").sort((a, b) => a.y - b.y);
  valueLayers.forEach((layer, i) => {
    const key = fieldKeys[i];
    if (!key) return;
    const fallback =
      key === "profile.first" ? profile.first :
      key === "profile.last" ? profile.last :
      key === "profile.email" ? profile.email :
      "";
    inputs[layer.id] = {
      value: draft[key] ?? fallback,
      placeholder: layer.text || undefined,
      type: key.includes("password") ? "password" : key.endsWith("email") ? "email" : "text",
      inputMode: key.includes("amount") ? "decimal" : key.endsWith(".date") ? "numeric" : key.endsWith("email") ? "email" : "text",
      onChange: (value) => {
        setDraft((current) => ({ ...current, [key]: value }));
        setMessage("");
      },
      onKeyDown: (keyName) => {
        if (key === "search.query" && keyName === "Enter") {
          const rows = getScreenList(IDS.search, items, draft["search.query"] || "", period)?.rows || [];
          if (rows.length === 0) navigate(IDS.noResults);
        }
      },
    };
  });

  if (screenId === IDS.customNotice) {
    const layer = screen.layers.find((part) => part.n === "custom-days-value");
    if (layer) {
      inputs[layer.id] = {
        value: customReminderDays,
        placeholder: "Ej. 10",
        type: "number",
        inputMode: "numeric",
        onChange: (value) => {
          setCustomReminderDays(value);
          setCustomReminderError("");
        },
      };
    }
  }

  // Variables de pantalla: solo cambian los contenidos ligados a datos reales.
  const overrides: Record<string, string> = {};
  const visualStyles: Record<string, CSSProperties> = {};
  const hide = new Set<string>();
  if (screenId === IDS.first) {
    const firstName = profile.first && profile.first !== demoProfile.first ? profile.first : "";
    if (firstName) {
      const subtitle = screen.layers.find((layer) => layer.n === "welcome-eyebrow");
      if (subtitle) overrides[subtitle.id] = "BIENVENIDO, " + firstName.toLocaleUpperCase("es");
    }
  }
  if (screenId === IDS.customNotice) {
    const preview = previewCustomReminder(
      dateFromField(draft["add.date"] || ""), customReminderDays, todayISO(),
    );
    for (const layer of screen.layers) {
      if (layer.n === "custom-due-date") {
        const due = dateFromField(draft["add.date"] || "");
        overrides[layer.id] = isValidISODate(due) ? dateLong(due) : "Sin fecha válida";
      }
      if (layer.n === "custom-preview-value") {
        overrides[layer.id] = preview.ok
          ? formatDisplayDate(preview.noticeDate) + " · " + preview.days + " días antes"
          : "Introduce los días para ver la fecha";
      }
      if (layer.n === "custom-error") {
        overrides[layer.id] = customReminderError || (preview.ok
          ? (preview.alreadyPassed ? "La fecha calculada ya pasó; el aviso aparecerá hoy en la app." : "")
          : preview.message);
      }
    }
  }
  const liveList = list && (savedData || (screenId === IDS.search && !!query.trim()));
  if (liveList) {
    screen.layers.forEach((layer) => {
      if (layer.y >= list.top && layer.y < list.top + list.height - 4) {
        hide.add(layer.id);
      }
    });
  }

  // En las variantes de error, mostrar la razón real de la validación.
  if (message && new Set<string>([
    IDS.formError, IDS.loginError, IDS.registerError, IDS.edit,
    IDS.editProfile,
  ]).has(screenId)) {
    const explanation = message.split(".")[0] + ".";
    screen.layers.filter((layer) => layer.n === "subtitle").forEach((layer) => {
      overrides[layer.id] = explanation.length > 58
        ? explanation.slice(0, 55) + "…" : explanation;
    });
  }
  if (selected && (screenId === IDS.detail || screenId === IDS.alertDetail)) {
    const status = cardStatus(selected);
    for (const layer of screen.layers) {
      if (layer.k !== "text") continue;
      if (layer.n === "title" && layer.y > 140 && layer.y < 245) overrides[layer.id] = selected.name;
      if (layer.n === "due" && layer.y > 140 && layer.y < 245) {
        overrides[layer.id] = selected.description;
      }
      if (layer.n === "label" && layer.y > 140 && layer.y < 245) {
        overrides[layer.id] = status;
        visualStyles[layer.id] = { color: badgeColors(status).color };
      }
      if (layer.n === "status" && layer.y > 140 && layer.y < 245) {
        visualStyles[layer.id] = { backgroundColor: badgeColors(status).backgroundColor };
      }
      if (layer.n === "detail-value") {
        if (layer.y < 300) overrides[layer.id] = ddmmyyyy(selected.dueDate);
        else if (layer.y < 350) overrides[layer.id] = money(selected.amount);
        else if (layer.y < 400) overrides[layer.id] =
          selected.reminderDays === undefined ? "Sin aviso" : selected.reminderDays + " días antes";
        else overrides[layer.id] = selected.category || selected.description;
      }
    }
  }
  const addDate = dateFromField(draft["add.date"] || "");
  if (screenId === IDS.notice && draft["add.name"]) {
    for (const layer of screen.layers) {
      if (layer.n === "summary/obligation") overrides[layer.id] =
        draft["add.name"] + " · " + defaultCategoryForType(selectedType);
      if (layer.n === "summary/due-date" && isValidISODate(addDate)) {
        overrides[layer.id] = "Vence el " + dateLong(addDate);
      }
      if (layer.n === "summary/alert-date" && isValidISODate(addDate)) {
        overrides[layer.id] = formatDisplayDate(computeNoticeDate(addDate, reminderDays))
          + " · " + reminderDays + " días antes";
      }
    }
  }
  if (screenId === IDS.created && lastCreated) {
    for (const layer of screen.layers) {
      if (layer.n === "summary/obligation") overrides[layer.id] =
        lastCreated.name + " · " + (lastCreated.category || lastCreated.description);
      if (layer.n === "summary/due-date") overrides[layer.id] =
        "Fecha límite: " + formatDisplayDate(lastCreated.dueDate);
      if (layer.n === "summary/reminder") overrides[layer.id] =
        (lastCreated.reminderDays || 3) + " días antes";
      if (layer.n === "summary/alert-date" && lastCreated.noticeDate) overrides[layer.id] =
        formatDisplayDate(lastCreated.noticeDate) + " · " + (lastCreated.reminderDays || 3) + " días antes";
    }
  }
  if (screenId === IDS.postponeDone) {
    const label = postponePeriod === "month" ? "1 mes" :
      postponePeriod === 7 ? "1 semana" : postponePeriod + (postponePeriod === 1 ? " día" : " días");
    screen.layers.filter((l) => l.n === "success-copy").forEach((l) => {
      overrides[l.id] = "Aviso aplazado " + label + ".";
    });
  }
  if (screenId === IDS.profile) {
    screen.layers.forEach((layer) => {
      if (layer.n === "profile-name") overrides[layer.id] = (profile.first + " " + profile.last).trim();
      if (layer.n === "profile-email") overrides[layer.id] = profile.email;
      if (layer.n === "avatar-letter") overrides[layer.id] = (profile.first[0] || "U").toUpperCase();
    });
  }
  if (screenId === IDS.home && savedData) {
    const pending = items.filter(overdueOrPending);
    const total = pending.reduce((sum, item) => sum + (item.amount || 0), 0);
    screen.layers.forEach((layer) => {
      if (layer.n === "summary-amount") overrides[layer.id] = money(total);
      if (layer.n === "chip-label" && layer.y < 200) overrides[layer.id] =
        pending.length + " PRÓXIMAS";
    });
  }
  // Los chips del resumen conservan el aspecto seleccionado de Foundations
  // cuando el periodo cambia. Por defecto Figma muestra 3 MESES.
  if (screenId === IDS.economy) {
    const active = ["month", "quarter", "year"].indexOf(period);
    const chips = screen.layers.filter((layer) => layer.n === "chip" && layer.y < 190)
      .sort((a, b) => a.x - b.x);
    const labels = screen.layers.filter((layer) => layer.n === "chip-label" && layer.y < 190)
      .sort((a, b) => a.x - b.x);
    chips.forEach((layer, i) => {
      visualStyles[layer.id] = { backgroundColor: i === active ? "#fbe9dd" : "#f1ede7" };
    });
    labels.forEach((layer, i) => {
      visualStyles[layer.id] = { color: i === active ? "#a84a25" : "#716c66" };
    });
  }
  if (screenId === IDS.economy && savedData && list) {
    const total = list.rows.reduce((sum, item) => sum + (item.amount || 0), 0);
    screen.layers.forEach((layer) => {
      if (layer.n === "economy-amount") overrides[layer.id] = money(total);
      if (layer.n === "economy-count") overrides[layer.id] =
        list.rows.length + " obligaciones económicas";
      if (layer.n === "economy-label") overrides[layer.id] =
        "TOTAL PREVISTO " +
        (period === "month" ? "ESTE MES" : period === "year" ? "ESTE AÑO" : "EN 3 MESES");
    });
  }
  // También se mueve el peso visual del texto seleccionado de cada opción.
  if (screenId === IDS.notice || screenId === IDS.postpone) {
    const name = screenId === IDS.notice ? "radio-label" : "option";
    const choices: Array<1 | 3 | 7 | "month" | "custom"> = screenId === IDS.notice
      ? [1, 3, 7, "custom"] : [1, 3, 7, "month"];
    const active = screenId === IDS.notice
      ? (reminderMode === "custom" ? "custom" : reminderDays) : postponePeriod;
    screen.layers.filter((layer) => layer.n === name).sort((a, b) => a.y - b.y)
      .forEach((layer, i) => {
        if (choices[i] === active) visualStyles[layer.id] = { fontWeight: 600 };
        else visualStyles[layer.id] = { fontWeight: 400 };
      });
  }
  if (screenId === IDS.notice || screenId === IDS.postpone) {
    const options = screen.layers
      .filter((layer) => layer.n === (screenId === IDS.notice ? "radio" : "radio"))
      .sort((a, b) => a.y - b.y);
    const selection = screenId === IDS.notice
      ? (reminderMode === "custom" ? 3 : [1, 3, 7].indexOf(reminderDays))
      : ([1, 3, 7, "month"] as PostponePeriod[]).indexOf(postponePeriod);
    options.forEach((layer, i) => {
      overrides[layer.id] = i === selection ? "◉" : "○";
    });
    if (screenId === IDS.notice) {
      screen.layers.forEach((layer) => {
        if (layer.n === "radio-label" && layer.y > 340 && layer.y < 395) {
          overrides[layer.id] = reminderMode === "custom"
            ? "Personalizada · " + reminderDays + " días" : "Personalizada · Elegir días";
          visualStyles[layer.id] = { color: "#292725", fontWeight: reminderMode === "custom" ? 600 : 400 };
        }
        if (layer.n === "radio-option" && layer.y > 330 && layer.y < 395) {
          visualStyles[layer.id] = { backgroundColor: "#ffffff" };
        }
        if (layer.n === "radio" && layer.y > 340 && layer.y < 395) {
          visualStyles[layer.id] = { color: "#a84a25" };
        }
      });
    }
  }
  if (screenId === IDS.prefs) {
    const flags: Array<keyof Pick<Settings, "push" | "subscriptions" | "bills" | "documents">> =
      ["push", "subscriptions", "bills", "documents"];
    const chips = screen.layers.filter((l) => l.n === "chip-label" && l.y < 400)
      .sort((a, b) => a.y - b.y);
    const chipBackgrounds = screen.layers
      .filter((l) => l.n === "chip" && l.y < 400)
      .sort((a, b) => a.y - b.y);
    chips.forEach((chip, i) => {
      const active = settings[flags[i]];
      overrides[chip.id] = active ? "Activo" : "Inactivo";
      visualStyles[chip.id] = { color: active ? "#315e78" : "#716c66" };
      if (chipBackgrounds[i]) {
        visualStyles[chipBackgrounds[i].id] = {
          backgroundColor: active ? "#e6f0f6" : "#f1ede7",
        };
      }
    });
    const options = screen.layers.filter((l) => l.n === "default-option").sort((a, b) => a.y - b.y);
    options.forEach((l, i) => {
      const values = [1, 3, 7, 30];
      overrides[l.id] = (values[i] === settings.days ? "◉ " : "○ ") +
        ["1 día antes", "3 días antes (recomendado)", "1 semana antes", "1 mes antes"][i];
    });
  }

  const targets: InteractiveTarget[] = [];
  if (screenId === IDS.notice) {
    screen.layers.filter((l) => l.n === "radio-label").sort((a, b) => a.y - b.y)
      .forEach((l, i) => {
        targets.push({
          id: "notice-" + i,
          label: i === 3 ? "Elegir días de antelación personalizados"
            : "Avisar " + [1, 3, 7][i] + " días antes",
          x: 24, y: l.y - 12, w: 342, h: 44,
          onClick: () => {
            if (i === 3) {
              setCustomReminderDays(String(reminderDays));
              setCustomReminderError("");
              navigate(IDS.customNotice);
            } else {
              setReminderMode("preset");
              setReminderDays([1, 3, 7][i]);
            }
          },
        });
      });
  }
  if (screenId === IDS.postpone) {
    screen.layers.filter((l) => l.n === "option").sort((a, b) => a.y - b.y)
      .forEach((l, i) => {
        const choices: PostponePeriod[] = [1, 3, 7, "month"];
        targets.push({
          id: "postpone-" + i, label: "Posponer " + String(choices[i]),
          x: 24, y: l.y - 12, w: 342, h: 44,
          onClick: () => setPostponePeriod(choices[i]),
        });
      });
  }
  if (screenId === IDS.prefs) {
    const flags: Array<keyof Pick<Settings, "push" | "subscriptions" | "bills" | "documents">> =
      ["push", "subscriptions", "bills", "documents"];
    screen.layers.filter((l) => l.n === "setting-label").sort((a, b) => a.y - b.y)
      .forEach((l, i) => {
        const key = flags[i];
        targets.push({
          id: "setting-" + i, label: "Alternar " + l.text,
          x: 24, y: l.y - 16, w: 342, h: 50,
          onClick: () => setSettings((state) => ({ ...state, [key]: !state[key] })),
        });
      });
    screen.layers.filter((l) => l.n === "default-option").sort((a, b) => a.y - b.y)
      .forEach((l, i) => {
        const days = [1, 3, 7, 30][i] as Settings["days"];
        targets.push({
          id: "default-" + i, label: "Antelación por defecto: " + days + " días",
          x: 28, y: l.y - 5, w: 330, h: 28,
          onClick: () => setSettings((state) => ({ ...state, days })),
        });
      });
  }
  if (screenId === IDS.economy) {
    screen.layers.filter((l) => l.n === "chip-label" && l.y < 200)
      .sort((a, b) => a.x - b.x)
      .forEach((l, i) => {
        const ranges: Period[] = ["month", "quarter", "year"];
        targets.push({
          id: "period-" + i, label: "Ver " + l.text,
          x: l.x - 4, y: l.y - 5, w: l.w + 8, h: l.h + 12,
          onClick: () => setPeriod(ranges[i]),
        });
      });
  }
  // Figma incluye la pantalla de edición pero no le dio un enlace visible.
  // El bloque de resumen del detalle permite acceder a ella sin cambiar el diseño.
  if (screenId === IDS.detail) {
    targets.push({
      id: "edit-detail-card",
      label: "Editar los datos de esta obligación",
      x: 24, y: 166, w: 342, h: 84,
      onClick: () => navigate(IDS.edit),
    });
  }
  if (screenId === IDS.home && !savedData) {
    screen.layers.filter((l) => l.n.startsWith("card/") && l.h >= 70 && !l.react?.length)
      .forEach((l) => targets.push({
        id: "home-" + l.id, label: "Consultar " + l.n,
        x: l.x, y: l.y, w: l.w, h: l.h,
        onClick: () => {
          selectCard(l);
          setDetailOrigin(IDS.home);
          navigate(IDS.detail);
        },
      }));
  }

  let overlay: ReactNode = null;
  if (liveList && list) {
    const mode = screenId === IDS.history ? "history" :
      screenId === IDS.economy ? "economy" : "standard";
    overlay = (
      <div
        className="krono-live-list"
        style={{
          position: "absolute", left: 24, top: list.top, width: 342, height: list.height,
          overflowY: "auto", zIndex: 130,
        }}
      >
        {list.rows.length ? list.rows.map((item) => {
          const status = mode === "economy" ? money(item.amount)
            : mode === "history" ? "Completada" : cardStatus(item);
          const desc = mode === "history"
            ? "Aviso anterior · " + shortDescription(item, true)
            : mode === "economy"
              ? shortDescription(item, true)
              : shortDescription(item);
          const content = (
            <>
              <span className="krono-live-title">{item.name}</span>
              <span className="krono-live-subtitle">{desc}</span>
              <span className="krono-live-badge" style={mode === "economy"
                ? { background: "#fbe9dd", color: "#a84a25" } : badgeColors(status)}>
                {status}
              </span>
            </>
          );
          if (mode === "history") {
            return <div key={item.id} className="krono-live-card">{content}</div>;
          }
          return (
            <button type="button" className="krono-live-card" key={item.id}
              onClick={() => {
                selectRecord(item);
                setDetailOrigin(screenId);
                navigate(screenId === IDS.alerts ? IDS.alertDetail : IDS.detail);
              }}>
              {content}
            </button>
          );
        }) : (
          <p className="krono-no-live-items">
            {screenId === IDS.completed ? "Todavía no hay obligaciones completadas." :
              screenId === IDS.history ? "Aún no tienes avisos anteriores." :
              screenId === IDS.search ? "No hay resultados para esta búsqueda." :
              "No hay obligaciones para mostrar."}
          </p>
        )}
      </div>
    );
  }

  return (
    <main className="krono-workspace">
      <ScreenView
        screen={screen}
        scale={scale}
        inputs={inputs}
        overrides={overrides}
        hide={hide}
        visualStyles={visualStyles}
        targets={targets}
        overlay={overlay}
        onAction={onOriginalAction}
      />
      <div className="krono-sr-only" role="status" aria-live="polite">
        {message}
      </div>
      {new URLSearchParams(window.location.search).has("qa") && (
        <aside className="krono-qa-panel" aria-label="Inspector de pantallas de KRONO">
          <strong>KRONO · 42 pantallas (40 originales + 2 nuevas)</strong>
          <label htmlFor="krono-qa-select">Ver pantalla original</label>
          <select
            id="krono-qa-select"
            value={screenId}
            onChange={(event) => navigate(event.currentTarget.value)}
          >
            {APP_SCREENS.map((item) => (
              <option key={item.id} value={item.id}>{item.name}</option>
            ))}
          </select>
          <small>Modo de revisión visual. No aparece en la aplicación normal.</small>
        </aside>
      )}

    </main>
  );
}
