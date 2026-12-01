export const BMC_ZONE_KEYS = [
  "key_partners",
  "key_activities",
  "key_resources",
  "value_propositions",
  "customer_relationships",
  "channels",
  "customer_segments",
  "cost_structure",
  "revenue_streams",
] as const;

export type BmcZoneKey = (typeof BMC_ZONE_KEYS)[number];

export type BmcItemType = "note" | "card" | "image";
export type BmcImageFit = "cover" | "contain";
export type BmcFontSize = "sm" | "base" | "lg";

export interface BmcItem {
  id: string;
  type: BmcItemType;
  title?: string;
  content: string;
  assetId?: string;
  imageFit?: BmcImageFit;
  imageRounded?: boolean;
  bgColor: string;
  textColor: string;
  fontSize: BmcFontSize;
}

export interface BmcZone {
  key: BmcZoneKey;
  title: string;
  subtitle: string;
  headerColor: string;
  bgColor: string;
  borderColor: string;
  iconName?: string;
  items: BmcItem[];
}

export interface BmcHeader {
  show: boolean;
  title: string;
  author: string;
  date: string;
}

export interface BmcDiagramData extends Record<string, unknown> {
  version: 1;
  header: BmcHeader;
  showSubtitles: boolean;
  borderStyle: "solid" | "dashed";
  themePreset: string;
  zones: Record<BmcZoneKey, BmcZone>;
}

export interface BmcZoneDefaultMeta {
  key: BmcZoneKey;
  title: string;
  subtitle: string;
  defaultIcon: string;
  headerColor: string;
  bgColor: string;
  borderColor: string;
}

export const BMC_ZONE_DEFAULTS: Record<BmcZoneKey, BmcZoneDefaultMeta> = {
  key_partners: {
    key: "key_partners",
    title: "Socios Clave",
    subtitle: "¿Quiénes son nuestros socios y proveedores clave?",
    defaultIcon: "handshake",
    headerColor: "#e0f2fe",
    bgColor: "#ffffff",
    borderColor: "#bae6fd",
  },
  key_activities: {
    key: "key_activities",
    title: "Actividades Clave",
    subtitle: "¿Qué actividades clave requiere nuestra propuesta de valor?",
    defaultIcon: "activity",
    headerColor: "#e0e7ff",
    bgColor: "#ffffff",
    borderColor: "#c7d2fe",
  },
  key_resources: {
    key: "key_resources",
    title: "Recursos Clave",
    subtitle: "¿Qué recursos clave (físicos, humanos, intelectuales) necesitamos?",
    defaultIcon: "boxes",
    headerColor: "#ede9fe",
    bgColor: "#ffffff",
    borderColor: "#ddd6fe",
  },
  value_propositions: {
    key: "value_propositions",
    title: "Propuesta de Valor",
    subtitle: "¿Qué valor entregamos al cliente y qué problema resolvemos?",
    defaultIcon: "gift",
    headerColor: "#fef3c7",
    bgColor: "#fffbeb",
    borderColor: "#fde68a",
  },
  customer_relationships: {
    key: "customer_relationships",
    title: "Relaciones con Clientes",
    subtitle: "¿Qué tipo de relación espera cada segmento de clientes?",
    defaultIcon: "heart",
    headerColor: "#ffe4e6",
    bgColor: "#ffffff",
    borderColor: "#fecdd3",
  },
  channels: {
    key: "channels",
    title: "Canales",
    subtitle: "¿A través de qué canales llegamos a nuestros clientes?",
    defaultIcon: "truck",
    headerColor: "#fce7f3",
    bgColor: "#ffffff",
    borderColor: "#fbcfe8",
  },
  customer_segments: {
    key: "customer_segments",
    title: "Segmentos de Clientes",
    subtitle: "¿Para quién creamos valor? ¿Quiénes son nuestros clientes más importantes?",
    defaultIcon: "users",
    headerColor: "#dcfce7",
    bgColor: "#ffffff",
    borderColor: "#bbf7d0",
  },
  cost_structure: {
    key: "cost_structure",
    title: "Estructura de Costos",
    subtitle: "¿Cuáles son los costos más importantes inherentes al modelo de negocio?",
    defaultIcon: "wallet",
    headerColor: "#f1f5f9",
    bgColor: "#ffffff",
    borderColor: "#cbd5e1",
  },
  revenue_streams: {
    key: "revenue_streams",
    title: "Fuentes de Ingresos",
    subtitle: "¿Por qué valor están dispuestos a pagar nuestros clientes?",
    defaultIcon: "coins",
    headerColor: "#d1fae5",
    bgColor: "#ffffff",
    borderColor: "#a7f3d0",
  },
};

export const BMC_THEME_PRESETS: Record<
  string,
  { label: string; borderColor: string; headerTint: string }
> = {
  classic: {
    label: "Clásico (Colores por bloque)",
    borderColor: "#cbd5e1",
    headerTint: "#f1f5f9",
  },
  slate: {
    label: "Minimalista Gris",
    borderColor: "#cbd5e1",
    headerTint: "#f1f5f9",
  },
  ocean: {
    label: "Océano Azul",
    borderColor: "#93c5fd",
    headerTint: "#dbeafe",
  },
  emerald: {
    label: "Esmeralda",
    borderColor: "#86efac",
    headerTint: "#dcfce7",
  },
};

export const BMC_ICON_OPTIONS = [
  { value: "", label: "Sin ícono" },
  { value: "handshake", label: "Socios / Alianza" },
  { value: "activity", label: "Actividad" },
  { value: "boxes", label: "Recursos" },
  { value: "gift", label: "Propuesta / Valor" },
  { value: "heart", label: "Relación" },
  { value: "truck", label: "Canal / Entrega" },
  { value: "users", label: "Clientes" },
  { value: "wallet", label: "Costos" },
  { value: "coins", label: "Ingresos" },
] as const;

export const STICKY_NOTE_COLORS = [
  "#fef9c3",
  "#dbeafe",
  "#dcfce7",
  "#ffe4e6",
  "#f3e8ff",
  "#ffedd5",
  "#ffffff",
] as const;
