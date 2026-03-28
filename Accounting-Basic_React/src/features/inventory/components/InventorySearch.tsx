import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';

interface InventorySearchProps {
  searchTerm: string;
  filterBy: 'code' | 'name';
  onSearchChange: (value: string) => void;
  onFilterChange: (value: 'code' | 'name') => void;
}

const FILTER_OPTIONS = [
  { value: 'code', label: 'Code' },
  { value: 'name', label: 'Name' },
];

// RULE-8: Search by Partial Match
export function InventorySearch({
  searchTerm,
  filterBy,
  onSearchChange,
  onFilterChange,
}: InventorySearchProps) {
  return (
    <div style={{ display: 'flex', gap: 'var(--spacing-3)', alignItems: 'flex-end' }}>
      <Input
        label="Search"
        placeholder="Search inventory..."
        value={searchTerm}
        onChange={(e) => onSearchChange(e.target.value)}
      />
      <Select
        label="Filter by"
        options={FILTER_OPTIONS}
        value={filterBy}
        onChange={(e) => onFilterChange(e.target.value as 'code' | 'name')}
      />
    </div>
  );
}
