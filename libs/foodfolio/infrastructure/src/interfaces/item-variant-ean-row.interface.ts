/** active ist false, sobald Variante oder Item gelöscht sind; nur aktive EANs müssen eindeutig sein */
export interface ItemVariantEanRow {
  variant_id: string;
  ean: string;
  active: boolean;
}
