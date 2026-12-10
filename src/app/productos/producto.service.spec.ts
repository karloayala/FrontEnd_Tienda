import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../environments/environment';
import { ProductoRequest, ProductoResponse, ProductoService } from './producto.service';

describe('ProductoService', () => {
  let service: ProductoService;
  let http: HttpTestingController;
  const apiUrl = `${environment.apiUrl}/productos`;
  const producto: ProductoResponse = {
    id: 8,
    nombre: 'Teclado',
    marca: 'Nova',
    precio: 120,
    stock: 12,
    categoriaId: 3,
  };
  const request: ProductoRequest = {
    nombre: producto.nombre,
    marca: producto.marca,
    precio: producto.precio,
    stock: producto.stock,
    categoriaId: producto.categoriaId,
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [ProductoService, provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductoService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('lists products from the backend', () => {
    service.listar().subscribe((result) => expect(result).toEqual([producto]));

    const req = http.expectOne(apiUrl);
    expect(req.request.method).toBe('GET');
    req.flush([producto]);
  });

  it('sends product requests using the backend field names and routes', () => {
    service.crear(request).subscribe((result) => expect(result).toEqual(producto));
    const createReq = http.expectOne(apiUrl);
    expect(createReq.request.method).toBe('POST');
    expect(createReq.request.body).toEqual(request);
    createReq.flush(producto);

    service
      .actualizar(producto.id, request)
      .subscribe((result) => expect(result).toEqual(producto));
    const updateReq = http.expectOne(`${apiUrl}/${producto.id}`);
    expect(updateReq.request.method).toBe('PUT');
    expect(updateReq.request.body).toEqual(request);
    updateReq.flush(producto);

    service.eliminar(producto.id).subscribe();
    const deleteReq = http.expectOne(`${apiUrl}/${producto.id}`);
    expect(deleteReq.request.method).toBe('DELETE');
    deleteReq.flush(null);
  });
});
