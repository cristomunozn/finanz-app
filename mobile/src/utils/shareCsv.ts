import { Platform, Share } from 'react-native';

/** En la web descarga el archivo; en el teléfono abre el menú de compartir con el contenido. */
export async function shareCsv(csv: string, filename: string) {
  if (Platform.OS === 'web') {
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    return;
  }
  await Share.share({ title: filename, message: csv });
}
