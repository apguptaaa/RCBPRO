import argparse
import json
import re
import unicodedata
from pathlib import Path

from openpyxl import load_workbook


PLACEHOLDER_IMAGE = "/images/menu-placeholder.svg"


def clean_name(value):
    if value is None:
        return ""
    name = " ".join(str(value).split())
    return re.sub(r"\bHumpers\b", "Hampers", name, flags=re.IGNORECASE)


def string_id(value):
    if value is None:
        return ""
    if isinstance(value, float) and value.is_integer():
        return str(int(value))
    return str(value).strip()


def number(value):
    if value is None or (isinstance(value, str) and not value.strip()):
        return 0
    if isinstance(value, (int, float)):
        return float(value)
    return float(str(value).replace(",", "").replace("₹", "").strip())


def tax_percent(value):
    if value is None:
        return 0
    match = re.search(r"\d+(?:\.\d+)?", str(value))
    return float(match.group()) if match else 0


def slug(value):
    normalized = unicodedata.normalize("NFKD", value).encode("ascii", "ignore").decode()
    return re.sub(r"-+", "-", re.sub(r"[^a-z0-9]+", "-", normalized.lower())).strip("-")


def rows_by_headers(sheet):
    rows = sheet.iter_rows(values_only=True)
    headers = [str(value).strip().lower() if value is not None else "" for value in next(rows)]
    return [
        {header: value for header, value in zip(headers, row)}
        for row in rows
        if any(value is not None for value in row)
    ]


def required(row, key, sheet_name, row_number):
    value = row.get(key)
    if value is None or not str(value).strip():
        raise ValueError(f"{sheet_name} row {row_number}: missing {key}")
    return value


def convert_workbook(workbook_path):
    workbook = load_workbook(workbook_path, data_only=True, read_only=True)
    if "Catalogues" not in workbook.sheetnames or "Add-ons" not in workbook.sheetnames:
        raise ValueError("Workbook must contain 'Catalogues' and 'Add-ons' sheets.")

    categories = []
    category_by_name = {}
    items = []
    item_by_id = {}

    catalogue_rows = rows_by_headers(workbook["Catalogues"])
    for row_number, row in enumerate(catalogue_rows, start=2):
        catalogue_id = string_id(required(row, "catalogue_id", "Catalogues", row_number))
        name = clean_name(required(row, "item name", "Catalogues", row_number))
        category_name = clean_name(required(row, "category", "Catalogues", row_number))
        subcategory_name = clean_name(row.get("subcategory"))

        category = category_by_name.get(category_name)
        if category is None:
            category_id = slug(category_name)
            category = {"id": category_id, "name": category_name, "subcategories": []}
            category_by_name[category_name] = category
            categories.append(category)

        if subcategory_name and not any(
            subcategory["name"] == subcategory_name
            for subcategory in category["subcategories"]
        ):
            category["subcategories"].append(
                {
                    "id": f"{category['id']}:{slug(subcategory_name)}",
                    "name": subcategory_name,
                }
            )

        item = item_by_id.get(catalogue_id)
        if item is None:
            item = {
                "catalogueId": catalogue_id,
                "name": name,
                "category": category_name,
                "subcategory": subcategory_name,
                "description": str(row.get("description") or "").strip(),
                "imageUrl": str(row.get("image url") or "").strip() or PLACEHOLDER_IMAGE,
                "taxPercent": tax_percent(row.get("taxes")),
                "gstType": clean_name(row.get("gst type")),
                "foodType": clean_name(row.get("food type tag")),
                "variants": [],
                "modifierGroupIds": [],
            }
            item_by_id[catalogue_id] = item
            items.append(item)

        variant_id = string_id(row.get("variant_id"))
        item["variants"].append(
            {
                "variantId": variant_id,
                "name": clean_name(row.get("variant_name")),
                "price": number(row.get("current_price")),
            }
        )
        modifier_ids = row.get("modifier_group_id")
        if modifier_ids is not None:
            for modifier_id in str(modifier_ids).split(","):
                modifier_id = modifier_id.strip()
                if modifier_id and modifier_id not in item["modifierGroupIds"]:
                    item["modifierGroupIds"].append(modifier_id)

    modifier_groups = []
    modifier_group_by_id = {}
    addon_rows = rows_by_headers(workbook["Add-ons"])
    for row_number, row in enumerate(addon_rows, start=2):
        group_id = string_id(required(row, "modifier_group_id", "Add-ons", row_number))
        group_name = clean_name(required(row, "modifier_group_name", "Add-ons", row_number))
        group = modifier_group_by_id.get(group_id)
        if group is None:
            group = {"id": group_id, "name": group_name, "options": []}
            modifier_group_by_id[group_id] = group
            modifier_groups.append(group)
        group["options"].append(
            {
                "id": string_id(required(row, "catalogue_id", "Add-ons", row_number)),
                "name": clean_name(required(row, "catalogue_name", "Add-ons", row_number)),
                "price": number(row.get("price")),
            }
        )

    return {
        "categories": categories,
        "items": items,
        "modifierGroups": modifier_groups,
    }


def main():
    parser = argparse.ArgumentParser(description="Convert the Zomato menu workbook to normalized JSON.")
    parser.add_argument("workbook", type=Path, help="Path to Menu-data.xlsx")
    parser.add_argument(
        "--output",
        type=Path,
        default=Path(__file__).resolve().parents[1] / "public" / "menu.json",
        help="Output JSON path (defaults to public/menu.json)",
    )
    args = parser.parse_args()

    menu = convert_workbook(args.workbook)
    args.output.parent.mkdir(parents=True, exist_ok=True)
    args.output.write_text(json.dumps(menu, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(
        f"Wrote {len(menu['items'])} items, {len(menu['categories'])} categories, "
        f"and {len(menu['modifierGroups'])} modifier groups to {args.output}"
    )


if __name__ == "__main__":
    main()
