import { http, HttpResponse } from 'msw';

export const handlers = [
  // Auth
  http.post('/api/auth/login', () => {
    return HttpResponse.json({
      user: { id: 1, username: 'admin', role: 'admin', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      accessToken: 'mock-access-token',
    });
  }),

  http.post('/api/auth/refresh', () => {
    return HttpResponse.json({ accessToken: 'mock-refreshed-token' });
  }),

  http.post('/api/auth/logout', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Inventory
  http.get('/api/inventory', () => {
    return HttpResponse.json({
      data: [
        { id: '1', code: 'INV-001', productName: 'Widget A', supplierId: '1', quantity: 100, unitPrice: 1500, unitTax: 150, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
        { id: '2', code: 'INV-002', productName: 'Widget B', supplierId: '2', quantity: 50, unitPrice: 2500, unitTax: 250, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      ],
      total: 2,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    });
  }),

  http.get('/api/inventory/:id', ({ params }) => {
    return HttpResponse.json({
      id: params['id'] as string,
      code: 'INV-001',
      productName: 'Widget A',
      supplierId: '1',
      quantity: 100,
      unitPrice: 1500,
      unitTax: 150,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    });
  }),

  http.post('/api/inventory', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: '3', ...body, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' }, { status: 201 });
  }),

  http.patch('/api/inventory/:id', async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      id: params['id'] as string,
      code: 'INV-001',
      productName: 'Widget A',
      supplierId: '1',
      quantity: 100,
      unitPrice: 1500,
      unitTax: 150,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      ...body,
    });
  }),

  http.delete('/api/inventory/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Suppliers
  http.get('/api/suppliers', () => {
    return HttpResponse.json({
      data: [
        { id: '1', registration: 'REG-001', companyName: 'Supplier Co', companyAddress: '123 Main St', companyTelephone: '555-0100', cashFlow: 50000, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
        { id: '2', registration: 'REG-002', companyName: 'Parts Inc', companyAddress: '456 Oak Ave', companyTelephone: '555-0200', cashFlow: 75000, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      ],
      total: 2,
      page: 1,
      pageSize: 20,
      totalPages: 1,
    });
  }),

  http.get('/api/suppliers/:id', ({ params }) => {
    return HttpResponse.json({
      id: params['id'] as string,
      registration: 'REG-001',
      companyName: 'Supplier Co',
      companyAddress: '123 Main St',
      companyTelephone: '555-0100',
      cashFlow: 50000,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    });
  }),

  http.post('/api/suppliers', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: '3', ...body, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' }, { status: 201 });
  }),

  http.patch('/api/suppliers/:id', async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      id: params['id'] as string,
      registration: 'REG-001',
      companyName: 'Supplier Co',
      companyAddress: '123 Main St',
      companyTelephone: '555-0100',
      cashFlow: 50000,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      ...body,
    });
  }),

  http.delete('/api/suppliers/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),

  // Company
  http.get('/api/company', () => {
    return HttpResponse.json({
      id: '1',
      companyName: 'Acme Corp',
      companyRegistration: 'ACM-001',
      companyAddress: '789 Business Blvd',
      companyTelephone: '555-0300',
      taxRate: 6,
      currency: 'USD',
    });
  }),

  http.put('/api/company', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: '1', ...body });
  }),

  http.post('/api/company', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: '1', ...body });
  }),

  // Users
  http.get('/api/users', () => {
    return HttpResponse.json([
      { id: 1, username: 'admin', role: 'admin', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
      { id: 2, username: 'editor1', role: 'editor', isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' },
    ]);
  }),

  http.get('/api/users/:id', ({ params }) => {
    return HttpResponse.json({
      id: Number(params['id']),
      username: 'admin',
      role: 'admin',
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
    });
  }),

  http.post('/api/users', async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({ id: 3, ...body, isActive: true, createdAt: '2024-01-01T00:00:00Z', updatedAt: '2024-01-01T00:00:00Z' }, { status: 201 });
  }),

  http.patch('/api/users/:id', async ({ params, request }) => {
    const body = (await request.json()) as Record<string, unknown>;
    return HttpResponse.json({
      id: Number(params['id']),
      username: 'admin',
      role: 'admin',
      isActive: true,
      createdAt: '2024-01-01T00:00:00Z',
      updatedAt: '2024-01-01T00:00:00Z',
      ...body,
    });
  }),

  http.delete('/api/users/:id', () => {
    return new HttpResponse(null, { status: 204 });
  }),
];
