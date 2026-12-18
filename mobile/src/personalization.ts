/**
 * Personalización de la app: cambia estos valores para hacer tu propia versión
 * (por ejemplo, una copia para otra persona). El nombre y el ícono de la app
 * instalable están en pwa/ (íconos: scripts/make-icons.py) y en app.json.
 */
export interface Personalization {
  /** Nombre que aparece en el saludo ("Buenos días, Ana"). Sin valor: saludo genérico. */
  userName?: string;
  /** Paleta de colores de theme.ts. */
  palette: 'default' | 'pastel';
  /** Guarda todo en el dispositivo, sin backend, y parte sin datos. */
  localOnly: boolean;
}

export const PERSONALIZATION: Personalization = {
  palette: 'default',
  localOnly: false,
};
