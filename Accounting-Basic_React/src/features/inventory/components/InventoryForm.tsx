import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { useSuppliers } from '@/features/suppliers/hooks/useSuppliers';
import { useSupplier } from '@/features/suppliers/hooks/useSuppliers';

import { InventoryFormSchema } from '../types';
import { generateItemId } from '../utils';

import type { InventoryFormValues, InventoryItem } from '../types';

interface InventoryFormProps {
  defaultValues?: InventoryItem;
  onSubmit: (data: InventoryFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function InventoryForm({ defaultValues, onSubmit, onCancel, isPending = false }: InventoryFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<InventoryFormValues>({
    resolver: zodResolver(InventoryFormSchema),
    defaultValues: defaultValues
      ? {
          code: defaultValues.code,
          productName: defaultValues.productName,
          supplierId: defaultValues.supplierId,
          quantity: defaultValues.quantity,
          unitPrice: defaultValues.unitPrice,
          unitTax: defaultValues.unitTax,
        }
      : { code: '', productName: '', supplierId: '', quantity: 0, unitPrice: 0, unitTax: 0 },
  });

  const { data: suppliersResponse } = useSuppliers({});
  const suppliers = suppliersResponse?.data ?? [];

  const productName = useWatch({ control, name: 'productName' });
  const supplierId = useWatch({ control, name: 'supplierId' });

  // RULE-2: Auto-generate item ID
  const selectedSupplier = suppliers.find((s) => s.id === supplierId);
  const generatedId = generateItemId(productName, selectedSupplier?.companyName ?? '');

  // RULE-4: Populate supplier details on selection
  const { data: supplierDetails } = useSupplier(supplierId);

  const supplierOptions = suppliers.map((s) => ({ value: s.id, label: s.companyName }));

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      {generatedId && (
        <Input label="Item ID (auto-generated)" value={generatedId} readOnly disabled />
      )}

      <Input label="Product Code" error={errors.code?.message} {...register('code')} />
      <Input label="Product Name" error={errors.productName?.message} {...register('productName')} />
      <Select
        label="Supplier"
        options={supplierOptions}
        placeholder="Select a supplier"
        error={errors.supplierId?.message}
        {...register('supplierId')}
      />

      {supplierDetails && (
        <div style={{ display: 'flex', gap: 'var(--spacing-4)' }}>
          <Input label="Supplier Address" value={supplierDetails.companyAddress} readOnly disabled />
          <Input label="Supplier Telephone" value={supplierDetails.companyTelephone} readOnly disabled />
        </div>
      )}

      <Input
        label="Quantity"
        type="number"
        error={errors.quantity?.message}
        {...register('quantity', { valueAsNumber: true })}
      />
      <Input
        label="Unit Price"
        type="number"
        step="0.01"
        error={errors.unitPrice?.message}
        {...register('unitPrice', { valueAsNumber: true })}
      />
      <Input
        label="Unit Tax"
        type="number"
        step="0.01"
        error={errors.unitTax?.message}
        {...register('unitTax', { valueAsNumber: true })}
      />

      <div style={{ display: 'flex', gap: 'var(--spacing-3)', justifyContent: 'flex-end' }}>
        <Button variant="secondary" type="button" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save'}
        </Button>
      </div>
    </form>
  );
}
