import { useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';

import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { CURRENCIES } from '@/types/common';

import { CompanyFormSchema, generateCompanyId } from '../types';

import type { CompanyFormValues, Company } from '../types';

interface CompanySetupFormProps {
  defaultValues?: Company;
  onSubmit: (data: CompanyFormValues) => void;
  isPending?: boolean;
}

const CURRENCY_OPTIONS = CURRENCIES.map((c) => ({ value: c, label: c }));

// RULE-5: First-Run Company Setup / OP-05: Save Company Settings
export function CompanySetupForm({ defaultValues, onSubmit, isPending = false }: CompanySetupFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<CompanyFormValues>({
    resolver: zodResolver(CompanyFormSchema),
    defaultValues: defaultValues
      ? {
          companyName: defaultValues.companyName,
          companyRegistration: defaultValues.companyRegistration,
          companyAddress: defaultValues.companyAddress,
          companyTelephone: defaultValues.companyTelephone,
          taxRate: defaultValues.taxRate,
          currency: defaultValues.currency,
        }
      : { companyName: '', companyRegistration: '', companyAddress: '', companyTelephone: '', taxRate: 0, currency: 'USD' },
  });

  const companyName = useWatch({ control, name: 'companyName' });

  // RULE-3: Auto-generate company ID
  const generatedId = generateCompanyId(companyName);

  return (
    <form onSubmit={handleSubmit(onSubmit)} style={{ display: 'flex', flexDirection: 'column', gap: 'var(--spacing-4)' }}>
      {generatedId && (
        <Input label="Company DB Name (auto-generated)" value={generatedId} readOnly disabled />
      )}

      <Input label="Company Name" error={errors.companyName?.message} {...register('companyName')} />
      <Input label="Registration" error={errors.companyRegistration?.message} {...register('companyRegistration')} />
      <Input label="Company Address" error={errors.companyAddress?.message} {...register('companyAddress')} />
      <Input label="Telephone" error={errors.companyTelephone?.message} {...register('companyTelephone')} />
      <Input
        label="Tax Rate (%)"
        type="number"
        step="0.01"
        error={errors.taxRate?.message}
        {...register('taxRate', { valueAsNumber: true })}
      />
      <Select
        label="Currency"
        options={CURRENCY_OPTIONS}
        error={errors.currency?.message}
        {...register('currency')}
      />

      <div style={{ display: 'flex', gap: 'var(--spacing-3)', justifyContent: 'flex-end' }}>
        <Button type="submit" disabled={isPending}>
          {isPending ? 'Saving...' : 'Save Company Settings'}
        </Button>
      </div>
    </form>
  );
}
