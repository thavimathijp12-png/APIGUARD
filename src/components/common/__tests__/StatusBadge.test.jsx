import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from '../Button';
import { StatusBadge } from '../StatusBadge';

describe('Shared common components', () => {
  it('renders StatusBadge with label override and default status', () => {
    const { rerender } = render(<StatusBadge status="healthy" />);
    expect(screen.getByText('healthy')).toBeInTheDocument();

    rerender(<StatusBadge status="healthy" label="Operational" />);
    expect(screen.getByText('Operational')).toBeInTheDocument();
  });

  it('fires Button onClick and respects disabled/loading state', async () => {
    const user = userEvent.setup();
    const handleClick = vi.fn();

    const { rerender } = render(<Button onClick={handleClick}>Save</Button>);
    await user.click(screen.getByRole('button', { name: 'Save' }));
    expect(handleClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button isLoading onClick={handleClick}>
        Saving
      </Button>
    );
    expect(screen.getByRole('button', { name: 'Saving' })).toBeDisabled();
  });
});
