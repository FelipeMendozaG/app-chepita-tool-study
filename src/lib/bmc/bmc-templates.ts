import {
  BMC_ZONE_DEFAULTS,
  BMC_ZONE_KEYS,
  type BmcDiagramData,
  type BmcItem,
  type BmcZone,
  type BmcZoneKey,
} from "@/lib/bmc/bmc-types";

export function createEmptyBmcData(projectTitle = "Modelo de Negocio"): BmcDiagramData {
  const zones = {} as Record<BmcZoneKey, BmcZone>;
  for (const key of BMC_ZONE_KEYS) {
    const def = BMC_ZONE_DEFAULTS[key];
    zones[key] = {
      key,
      title: def.title,
      subtitle: def.subtitle,
      headerColor: def.headerColor,
      bgColor: def.bgColor,
      borderColor: def.borderColor,
      iconName: def.defaultIcon,
      items: [],
    };
  }

  return {
    version: 1,
    header: {
      show: true,
      title: projectTitle,
      author: "",
      date: new Date().toLocaleDateString("es-ES"),
    },
    showSubtitles: true,
    borderStyle: "solid",
    themePreset: "classic",
    zones,
  };
}

function makeNote(content: string, bgColor = "#fef9c3"): BmcItem {
  return {
    id: crypto.randomUUID(),
    type: "note",
    content,
    bgColor,
    textColor: "#0f172a",
    fontSize: "sm",
  };
}

function makeCard(
  title: string,
  content: string,
  bgColor = "#ffffff",
): BmcItem {
  return {
    id: crypto.randomUUID(),
    type: "card",
    title,
    content,
    bgColor,
    textColor: "#0f172a",
    fontSize: "sm",
  };
}

/**
 * Plantilla de ejemplo guía para estudiantes (Startup Estudiantil).
 */
export function createStudentStartupBmcData(
  projectTitle = "Tutorías Express Universitarias",
): BmcDiagramData {
  const base = createEmptyBmcData(projectTitle);
  base.header.author = "Equipo Emprendimiento";

  base.zones.key_partners.items = [
    makeNote("Centros de estudiantes y facultades", "#dbeafe"),
    makeNote("Tutores de últimos ciclos verificados", "#dbeafe"),
  ];
  base.zones.key_activities.items = [
    makeCard("Emparejamiento", "Conectar alumnos con tutores por materia"),
    makeNote("Control de calidad y reseñas", "#e0e7ff"),
  ];
  base.zones.key_resources.items = [
    makeNote("Plataforma web y app móvil", "#f3e8ff"),
    makeNote("Banco de guías y exámenes pasados", "#f3e8ff"),
  ];
  base.zones.value_propositions.items = [
    makeCard(
      "Refuerzo rápido",
      "Sesiones 1 a 1 bajo demanda antes de parciales y finales.",
      "#fef9c3",
    ),
    makeNote("Precios accesibles para estudiantes", "#dcfce7"),
  ];
  base.zones.customer_relationships.items = [
    makeNote("Comunidad en WhatsApp/Discord", "#ffe4e6"),
    makeNote("Asistencia automatizada + feedback", "#ffe4e6"),
  ];
  base.zones.channels.items = [
    makeNote("Redes sociales universitarias", "#fce7f3"),
    makeNote("Recomendación boca a boca", "#fce7f3"),
  ];
  base.zones.customer_segments.items = [
    makeCard("Estudiantes 1°–4° ciclo", "Necesitan aprobar cursos filtro."),
    makeNote("Grupos de estudio para proyectos", "#dcfce7"),
  ];
  base.zones.cost_structure.items = [
    makeNote("Pago por hora a tutores (70%)", "#f1f5f9"),
    makeNote("Hosting, dominio y marketing en campus", "#f1f5f9"),
  ];
  base.zones.revenue_streams.items = [
    makeCard("Comisión por sesión", "20% sobre cada tutoría reservada.", "#d1fae5"),
    makeNote("Membresía mensual ilimitada", "#dcfce7"),
  ];

  return base;
}

export function normalizeBmcData(
  raw: Record<string, unknown>,
  fallbackTitle: string,
): BmcDiagramData {
  const fallback = createEmptyBmcData(fallbackTitle);

  const rawHeader =
    typeof raw.header === "object" && raw.header !== null
      ? (raw.header as Partial<BmcDiagramData["header"]>)
      : {};

  const rawZones =
    typeof raw.zones === "object" && raw.zones !== null
      ? (raw.zones as Partial<Record<BmcZoneKey, Partial<BmcZone>>>)
      : {};

  const zones = {} as Record<BmcZoneKey, BmcZone>;
  for (const key of BMC_ZONE_KEYS) {
    const def = fallback.zones[key];
    const rz = rawZones[key];
    const items: BmcItem[] = Array.isArray(rz?.items)
      ? rz.items
          .filter(
            (item): item is BmcItem =>
              typeof item === "object" && item !== null && typeof item.id === "string",
          )
          .map((item) => ({
            id: item.id,
            type:
              item.type === "card" || item.type === "image"
                ? item.type
                : "note",
            title: typeof item.title === "string" ? item.title : undefined,
            content: typeof item.content === "string" ? item.content : "",
            assetId:
              typeof item.assetId === "string" ? item.assetId : undefined,
            imageFit: item.imageFit === "cover" ? "cover" : "contain",
            imageRounded:
              typeof item.imageRounded === "boolean" ? item.imageRounded : true,
            bgColor:
              typeof item.bgColor === "string" ? item.bgColor : "#fef9c3",
            textColor:
              typeof item.textColor === "string" ? item.textColor : "#0f172a",
            fontSize:
              item.fontSize === "base" || item.fontSize === "lg"
                ? item.fontSize
                : "sm",
          }))
      : [];

    zones[key] = {
      key,
      title: typeof rz?.title === "string" ? rz.title : def.title,
      subtitle: typeof rz?.subtitle === "string" ? rz.subtitle : def.subtitle,
      headerColor:
        typeof rz?.headerColor === "string" ? rz.headerColor : def.headerColor,
      bgColor: typeof rz?.bgColor === "string" ? rz.bgColor : def.bgColor,
      borderColor:
        typeof rz?.borderColor === "string" ? rz.borderColor : def.borderColor,
      iconName:
        typeof rz?.iconName === "string" ? rz.iconName : def.iconName,
      items,
    };
  }

  return {
    version: 1,
    header: {
      show:
        typeof rawHeader.show === "boolean"
          ? rawHeader.show
          : fallback.header.show,
      title:
        typeof rawHeader.title === "string"
          ? rawHeader.title
          : fallback.header.title,
      author:
        typeof rawHeader.author === "string"
          ? rawHeader.author
          : fallback.header.author,
      date:
        typeof rawHeader.date === "string"
          ? rawHeader.date
          : fallback.header.date,
    },
    showSubtitles:
      typeof raw.showSubtitles === "boolean" ? raw.showSubtitles : true,
    borderStyle: raw.borderStyle === "dashed" ? "dashed" : "solid",
    themePreset:
      typeof raw.themePreset === "string" ? raw.themePreset : "classic",
    zones,
  };
}
