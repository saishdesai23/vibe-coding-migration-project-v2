import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

import { SupplierFormSchema } from '../types';
import { generateSupplierId } from '../utils';

import type { SupplierFormValues, Supplier } from '../types';

interface SupplierFormProps {
  defaultValues?: Supplier;
  onSubmit: (data: SupplierFormValues) => void;
  onCancel: () => void;
  isPending?: boolean;
}

export function SupplierForm({ defaultValues, onSubmit, onCancel, isPending = false }: SupplierFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<SupplierFormValues>({
    resolver: zodResolver(SupplierFormSchema),
    defaultValues: defaultValues
      ? {
          companyName: defaultValues.companyName,
          registration: defaultValues.registration,
          companyAddress: defaultValues.companyAddress,
          companyTelephone: defaultValues.companyTelephone,
          cashFlow: defaultValues.cashFlow,
        }
      : { companyName: '', registration: '', companyAddress: '', companyTelephone: '', cashFlow: 0 },
  });

  const companyName = useWatch({ control, name: 'companyName' });

  // RULE-1: Auto-generate supplier ID
  const generatedId = generateSupplierId(companyName);

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      {generatedId && (
        <Input label="Supplier ID (auto-generated)" value={generatedId} readOnly disabled />
      )}

      <Input label="Company Name" error={errors.companyName?.message} {...register('companyName')} />
      <Input label="Registration" error={errors.registration?.message} {...register('registration')} />
      <Input label="Company Address" error={errors.companyAddress?.message} {...register('companyAddress')} />
      <Input label="Telephone" error={errors.companyTelephone?.message} {...register('companyTelephone')} />
      <Input
        label="Cash Flow"
        type="number"
        step="0.01"
        error={errors.cashFlow?.message}
        {...register('cashFlow', { valueAsNumber: true })}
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
