/** Parse API layout field_data (array or legacy object) into display fields. */
export function parseLayoutFieldData(
  fieldData: unknown,
): { label: string; value: string }[] {
  if (!fieldData) return [];

  let parsed: unknown = fieldData;
  if (typeof parsed === "string") {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return [];
    }
  }

  if (Array.isArray(parsed)) {
    return parsed.map((item: any) => ({
      label: item.key || item.label || "",
      value: String(item.default ?? item.value ?? ""),
    }));
  }

  if (typeof parsed === "object" && parsed !== null) {
    return Object.entries(parsed as Record<string, string>).map(
      ([label, value]) => ({
        label,
        value: String(value),
      }),
    );
  }

  return [];
}

/** Serialize form fields to backend layout field_data array. */
export function serializeLayoutFieldData(
  fields: Array<{ label: string; value: string }>,
): Array<{ key: string; default: string }> {
  return fields.map((field) => ({
    key: field.label,
    default: field.value,
  }));
}

export type LayoutFormSection = {
  id?: string;
  title?: string;
  subtitle?: string;
  description?: string;
  fields?: Array<{ label: string; value: string }>;
};

/** Build one layout row for multipart `layouts[i]` JSON payload. */
export function serializeLayoutPayload(
  section: LayoutFormSection,
  options: { includeId?: boolean } = {},
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    title: section.title ?? "",
    field_data: serializeLayoutFieldData(section.fields ?? []),
  };

  const description =
    section.subtitle?.trim() ||
    section.description?.trim() ||
    "";
  if (description) {
    payload.description = description;
  }

  if (options.includeId && section.id) {
    payload.id = section.id;
  }

  return payload;
}

export function resolveLayoutTitle(layout: {
  title?: string;
  name?: string;
}): string {
  return layout.title || layout.name || "";
}
