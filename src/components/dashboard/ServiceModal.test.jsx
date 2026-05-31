import '@testing-library/jest-dom';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import ServiceModal from './ServiceModal';

describe('ServiceModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('does not render when isOpen is false', () => {
    render(<ServiceModal isOpen={false} onClose={mockOnClose} onSave={mockOnSave} />);
    expect(screen.queryByRole('dialog')).toBeNull();
  });

  it('renders Add New Service title when service is not provided', () => {
    render(<ServiceModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);
    expect(screen.getByText('Add New Service')).toBeInTheDocument();
  });

  it('renders Edit Service title and pre-fills data when service is provided', () => {
    const service = { id: 1, serviceName: 'Wheel Alignment', price: 850 };
    render(<ServiceModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} service={service} />);
    
    expect(screen.getByText('Edit Service')).toBeInTheDocument();
    expect(screen.getByLabelText(/Service Name/i)).toHaveValue('Wheel Alignment');
    expect(screen.getByLabelText(/Price/i)).toHaveValue(850);
  });

  it('calls onClose when Cancel button is clicked', () => {
    render(<ServiceModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);
    
    const cancelBtn = screen.getByText('Cancel');
    fireEvent.click(cancelBtn);
    
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });

  it('calls onSave with correct arguments when form is submitted', async () => {
    mockOnSave.mockResolvedValueOnce(true); // Simulate successful save
    
    render(<ServiceModal isOpen={true} onClose={mockOnClose} onSave={mockOnSave} />);
    
    // Fill out the form
    fireEvent.change(screen.getByLabelText(/Service Name/i), { target: { value: 'Car Wash' } });
    fireEvent.change(screen.getByLabelText(/Price/i), { target: { value: '500' } });
    
    // Submit
    fireEvent.click(screen.getByText('Add Service'));
    
    await waitFor(() => {
      expect(mockOnSave).toHaveBeenCalledWith('Car Wash', 500, undefined);
    });
    
    // onClose should be called after successful save
    expect(mockOnClose).toHaveBeenCalledTimes(1);
  });
});
