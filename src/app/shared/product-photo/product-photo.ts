import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

const FOTOS_PRODUCTOS = [
  { marca: 'asus', modelo: /\btuf gaming f15\b/i, archivo: 'asus-tuf-f15.png' },
  { marca: 'lenovo', modelo: /\bideapad 3\b(?! slim| gaming)/i, archivo: 'lenovo-ideapad-3.jpg' },
  { marca: 'logitech', modelo: /\bm185\b/i, archivo: 'logitech-m185.jpg' },
  { marca: 'logitech', modelo: /\bc920\b/i, archivo: 'logitech-c920.jpg' },
  { marca: 'hyperx', modelo: /\bcloud ii\b(?! wireless| core)/i, archivo: 'hyperx-cloud-ii.jpg' },
  { marca: 'redragon', modelo: /\bk552\b/i, archivo: 'redragon-k552.png' }
];

@Component({
  selector: 'app-product-photo',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (foto(); as archivo) {
      <img [src]="'productos/' + archivo" alt="" loading="lazy" decoding="async" />
    } @else {
      <span>Sin foto</span>
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      overflow: hidden;
      background: var(--soft);
      border-radius: 8px;
    }
    img { width: 100%; height: 100%; min-height: 0; object-fit: contain; background: white; }
    span { color: var(--muted); font-size: 11px; line-height: 1.1; text-align: center; }
  `
})
export class ProductPhoto {
  nombre = input.required<string>();
  marca = input<string>();

  protected foto = computed(() => {
    const marca = this.marca()?.trim().toLowerCase();
    const nombre = this.nombre();
    return FOTOS_PRODUCTOS.find(foto =>
      (marca === undefined || foto.marca === marca) && foto.modelo.test(nombre)
    )?.archivo;
  });
}
