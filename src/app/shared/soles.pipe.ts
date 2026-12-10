import { Pipe, PipeTransform } from '@angular/core';

const FORMATO = new Intl.NumberFormat('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

/** Formatea un monto en soles: 1148 → "S/ 1,148.00". */
@Pipe({ name: 'soles' })
export class SolesPipe implements PipeTransform {
  transform(valor: number | null | undefined): string {
    return valor == null ? '—' : `S/ ${FORMATO.format(valor)}`;
  }
}
