import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { ConfirmDialog } from './ConfirmDialog';

// Polyfill dialog methods not supported by jsdom
beforeEach(() => {
  HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
    this.setAttribute('open', '');
  });
  HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
    this.removeAttribute('open');
  });
});

// DD Rule: RULE-7 — Confirm Before Delete
describe('ConfirmDialog', () => {
  const defaultProps = {
    isOpen: true,
    onClose: vi.fn(),
    onConfirm: vi.fn(),
    message: 'Do you want to delete this item?: Widget',
  };

  beforeEach(() => {
    vi.clearAllMocks();
    // Re-apply polyfill after clearAllMocks
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) {
      this.setAttribute('open', '');
    });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) {
      this.removeAttribute('open');
    });
  });

  // DD Test: UT-24
  it('shows confirmation message', () => {
    render(<ConfirmDialog {...defaultProps} />);
    expect(screen.getByText('Do you want to delete this item?: Widget')).toBeInTheDocument();
  });

  // DD Test: UT-25
  it('calls onConfirm when confirm button is clicked', async () => {
    const user = userEvent.setup();
    const onConfirm = vi.fn();
    render(<ConfirmDialog {...defaultProps} onConfirm={onConfirm} />);

    const dialog = screen.getByRole('dialog');
    const confirmBtn = within(dialog).getByRole('button', { name: /confirm/i });
    await user.click(confirmBtn);
    expect(onConfirm).toHaveBeenCalledOnce();
  });

  // DD Test: UT-26
  it('calls onClose when cancel button is clicked', async () => {
    const user = userEvent.setup();
    const onClose = vi.fn();
    render(<ConfirmDialog {...defaultProps} onClose={onClose} />);

    const dialog = screen.getByRole('dialog');
    const cancelBtn = within(dialog).getByRole('button', { name: /cancel/i });
    await user.click(cancelBtn);
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('shows custom title', () => {
    render(<ConfirmDialog {...defaultProps} title="Delete Confirmation" />);
    expect(screen.getByText('Delete Confirmation')).toBeInTheDocument();
  });

  it('disables buttons when isPending', () => {
    render(<ConfirmDialog {...defaultProps} isPending />);
    const dialog = screen.getByRole('dialog');
    const buttons = within(dialog).getAllByRole('button');
    // Filter to the action buttons (Cancel and Deleting...), exclude close button
    const actionButtons = buttons.filter(
      (btn) => btn.textContent === 'Cancel' || btn.textContent === 'Deleting...',
    );
    expect(actionButtons).toHaveLength(2);
    actionButtons.forEach((btn) => expect(btn).toBeDisabled());
  });

  it('does not show modal when isOpen is false', () => {
    render(<ConfirmDialog {...defaultProps} isOpen={false} />);
    const dialog = document.querySelector('dialog');
    expect(dialog).not.toHaveAttribute('open');
  });
});
