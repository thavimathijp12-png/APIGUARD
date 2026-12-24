import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { ApiMethodBadge } from '../ApiMethodBadge';
import { EnvironmentBadge } from '../EnvironmentBadge';
import { ApiStatusBadge } from '../ApiStatusBadge';

describe('API Registry badges', () => {
  it('renders HTTP methods uppercased', () => {
    render(<ApiMethodBadge method="post" />);
    expect(screen.getByText('POST')).toBeInTheDocument();
  });

  it('renders environment badges', () => {
    render(<EnvironmentBadge environment="Production" />);
    expect(screen.getByText('Production')).toBeInTheDocument();
  });

  it('renders API health status badges', () => {
    render(<ApiStatusBadge status="Healthy" />);
    expect(screen.getByText('Healthy')).toBeInTheDocument();
  });
});
