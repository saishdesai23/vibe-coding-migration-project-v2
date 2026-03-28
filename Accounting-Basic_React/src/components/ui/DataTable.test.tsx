import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';

import { DataTable } from './DataTable';

interface TestItem {
  id: string;
  name: string;
  value: number;
}

const columns = [
  { key: 'name', header: 'Name', render: (item: TestItem) => item.name },
  { key: 'value', header: 'Value', render: (item: TestItem) => item.value },
];

const testData: TestItem[] = [
  { id: '1', name: 'Item A', value: 10 },
  { id: '2', name: 'Item B', value: 20 },
  { id: '3', name: 'Item C', value: 30 },
];

// DD Test: UT-21
describe('DataTable', () => {
  it('renders column headers', () => {
    render(
      <DataTable data={testData} columns={columns} keyExtractor={(item) => item.id} />,
    );
    expect(screen.getByText('Name')).toBeInTheDocument();
    expect(screen.getByText('Value')).toBeInTheDocument();
  });

  // DD Test: UT-22
  it('renders rows with data', () => {
    render(
      <DataTable data={testData} columns={columns} keyExtractor={(item) => item.id} />,
    );
    expect(screen.getByText('Item A')).toBeInTheDocument();
    expect(screen.getByText('Item B')).toBeInTheDocument();
    expect(screen.getByText('Item C')).toBeInTheDocument();
  });

  // DD Test: UT-23
  it('shows empty state when no data', () => {
    render(
      <DataTable data={[]} columns={columns} keyExtractor={(item: TestItem) => item.id} />,
    );
    expect(screen.getByText('No records found')).toBeInTheDocument();
  });

  it('shows custom empty message', () => {
    render(
      <DataTable
        data={[]}
        columns={columns}
        keyExtractor={(item: TestItem) => item.id}
        emptyMessage="No items available"
      />,
    );
    expect(screen.getByText('No items available')).toBeInTheDocument();
  });

  it('renders actions column when actions prop provided', () => {
    render(
      <DataTable
        data={testData}
        columns={columns}
        keyExtractor={(item) => item.id}
        actions={() => <button>Edit</button>}
      />,
    );
    expect(screen.getByText('Actions')).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /edit/i })).toHaveLength(3);
  });
});
