"""Schools and companies still on earlier default colours move to the Steward blue gradient."""


def migrate(cr, version):
    for column, olds, new in (("theme_brand_color", ("#12355B", "#1B3F8F"), "#282B90"),
                              ("theme_primary_color", ("#0F8B8D", "#1E4FA6"), "#156EC4"),
                              ("theme_accent_color", ("#E0A72A", "#3FA9E0"), "#00A8E1")):
        cr.execute(f"UPDATE res_company SET {column} = %s WHERE upper({column}) IN %s", (new, olds))
