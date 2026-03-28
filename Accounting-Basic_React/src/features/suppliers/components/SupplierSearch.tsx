import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

interface SupplierSearchProps {
  searchTerm: string;
  filterBy: string;
  onSearchChange: (value: string) => void;
  onFilterChange: (value: string) => void;
}

const FILTER_OPTIONS = [
  { value: 'companyName', label: 'Company Name' },
  { value: 'contactPerson', label: 'Contact Person' },
];

// RULE-8: Search by Partial Match
export function SupplierSearch({
  searchTerm,
  filterBy,
  onSearchChange,
  onFilterChange,
}: SupplierSearchProps) {
  return (
    <div style={{ display: 'flex', gap: 'var(--spacing-3)', alignItems: 'flex-end' }}>
      <Input
        label="Search"
        placeholder="Search suppliers..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <Select
        label="Filter by"
        options={FILTER_OPTIONS}
        value={filterBy}
        onChange={(e) => onFilterChange(e.target.value)}
      />
    </div>
  );
}
