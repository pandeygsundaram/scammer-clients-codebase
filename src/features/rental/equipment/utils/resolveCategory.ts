import type { EquipmentCategory } from "../types";

export function resolveMainCategoryDynamic(
  categories: EquipmentCategory[],
  categoryId: string
): { code: string; name: string } | null {
  if (!categoryId || !categories?.length) return null;

  for (const mainCat of categories) {
    if (mainCat.id === categoryId) {
      return {
        code: mainCat.code,
        name: mainCat.name,
      };
    }
    if (mainCat.children) {
      for (const subcat of mainCat.children) {
        if (subcat.id === categoryId) {
          return {
            code: mainCat.code,
            name: mainCat.name,
          };
        }
        if (subcat.children) {
          for (const subSubcat of subcat.children) {
            if (subSubcat.id === categoryId) {
              return {
                code: mainCat.code,
                name: mainCat.name,
              };
            }
          }
        }
      }
    }
  }

  return null;
}
