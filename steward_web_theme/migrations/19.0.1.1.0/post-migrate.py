"""Schools and companies still on the old default colours move to the Steward Pen Blue."""


def migrate(cr, version):
    for column, old, new in (("theme_brand_color", "#12355B", "#1B3F8F"),
                             ("theme_primary_color", "#0F8B8D", "#1E4FA6"),
                             ("theme_accent_color", "#E0A72A", "#3FA9E0")):
        cr.execute(f"UPDATE res_company SET {column} = %s WHERE upper({column}) = %s", (new, old))
